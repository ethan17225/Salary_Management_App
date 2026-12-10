"""Async integration tests for ChequeMate FastAPI backend."""

import asyncio
import io
import json
import os
import sys
from collections.abc import AsyncIterator
from datetime import UTC, date, datetime
from pathlib import Path
from types import SimpleNamespace

import openpyxl
import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy import func, select, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.pool import NullPool, StaticPool

sys.path.insert(0, str(Path(__file__).resolve().parent))

import src.allocations  # noqa: F401
from scripts.migrate_sqlite_to_postgres import _read_sqlite_snapshot, migrate_sqlite_to_postgres
from src.admin.models import AuditLog
from src.allocations import AllocationRule, allocate_cents_largest_remainder, rules_for_source
from src.auth.constants import UserRole
from src.auth.models import User
from src.auth.utils import create_access_token
from src.config import AppConfig, normalize_database_url, settings
from src.database import (
    _resolve_pg_engine_args,
    build_async_engine,
    ensure_schema_migrations,
    get_db,
    seed_database,
)
from src.main import app
from src.models import Base
from src.paycheques import extractors
from src.paycheques.constants import MAX_UPLOAD_BYTES
from src.paycheques.models import Paycheque, PaychequeSplit
from src.paycheques.parsers import detect_mime
from src.paycheques.service import compute_contractor_tax_reserve_cents
from src.paycheques.utils import parse_cents
from src.sources.models import Source, SourceAlias

TEST_DATABASE_URL = normalize_database_url(
    os.environ.get("TEST_DATABASE_URL", "sqlite+aiosqlite:///:memory:")
)
_IS_PG_TEST = TEST_DATABASE_URL.startswith("postgresql")
_PG_SCHEMA_INITIALIZED = False


@pytest.fixture
async def db_session_factory() -> AsyncIterator[async_sessionmaker[AsyncSession]]:
    global _PG_SCHEMA_INITIALIZED
    if _IS_PG_TEST:
        test_engine = create_async_engine(TEST_DATABASE_URL, poolclass=NullPool)
        session_factory = async_sessionmaker(test_engine, expire_on_commit=False)
        async with test_engine.begin() as conn:
            if not _PG_SCHEMA_INITIALIZED:
                await conn.execute(text("DROP SCHEMA IF EXISTS public CASCADE"))
                await conn.execute(text("CREATE SCHEMA public"))
                await conn.run_sync(Base.metadata.create_all)
                _PG_SCHEMA_INITIALIZED = True
            else:
                await conn.execute(
                    text(
                        "TRUNCATE TABLE paycheque_splits, audit_logs, app_settings, "
                        "import_pipeline_logs, benchmark_runs, paycheques, source_aliases, "
                        "sources, allocation_rules, settings, user_identities, users "
                        "RESTART IDENTITY CASCADE"
                    )
                )
    else:
        test_engine = create_async_engine(
            TEST_DATABASE_URL,
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        session_factory = async_sessionmaker(test_engine, expire_on_commit=False)
        async with test_engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)

    async with session_factory() as session:
        await seed_database(session)
        await seed_database(session)  # second run must be idempotent

    async def _override_get_db() -> AsyncIterator[AsyncSession]:
        async with session_factory() as session:
            yield session

    app.dependency_overrides[get_db] = _override_get_db
    try:
        yield session_factory
    finally:
        app.dependency_overrides.clear()
        await test_engine.dispose()


@pytest.fixture
async def client(
    db_session_factory: async_sessionmaker[AsyncSession],
) -> AsyncIterator[AsyncClient]:
    async with db_session_factory() as session:
        user = await session.get(User, 1)
        assert user is not None
        token = create_access_token(user.id, user.email, user.password_hash)

    transport = ASGITransport(app=app)
    async with AsyncClient(
        transport=transport,
        base_url="http://test",
        headers={"Authorization": f"Bearer {token}"},
    ) as ac:
        yield ac


@pytest.fixture
async def dev_client(
    db_session_factory: async_sessionmaker[AsyncSession],
) -> AsyncIterator[AsyncClient]:
    async with db_session_factory() as session:
        user = await session.get(User, 1)
        assert user is not None
        user.role = UserRole.DEVELOPER.value
        await session.commit()
        token = create_access_token(
            user.id,
            user.email,
            user.password_hash,
            token_version=user.token_version,
            role=user.role,
        )

    transport = ASGITransport(app=app)
    async with AsyncClient(
        transport=transport,
        base_url="http://test",
        headers={"Authorization": f"Bearer {token}"},
    ) as ac:
        yield ac


def test_parse_cents() -> None:
    assert parse_cents("12.345", "x") == 1235
    assert parse_cents("$1,533.69", "x") == 153369
    assert parse_cents(0.1, "x") == 10
    assert parse_cents("", "x", required=False) is None
    assert parse_cents(None, "x", required=False) is None
    assert parse_cents("0.001", "x", allow_zero=True) == 0

    for bad in ("0", "0.001", "9999999.999", "-1", "abc", "nan", "inf", ""):
        with pytest.raises(ValueError):
            parse_cents(bad, "x")


@pytest.mark.asyncio
async def test_seed_totals_and_state(client: AsyncClient) -> None:
    resp = await client.get("/api/state")
    assert resp.status_code == 200
    assert resp.headers.get("cache-control") == "no-store"

    data = resp.json()
    sources_by_id = {s["id"]: s for s in data["sources"]}
    paycheques = data["paycheques"]
    assert len(paycheques) == 63

    def total_for(
        source_name: str | None = None,
        year_prefix: str | None = None,
        kind: str | None = None,
    ) -> int:
        total = 0
        for p in paycheques:
            src = sources_by_id[p["source_id"]]
            if source_name and src["name"] != source_name:
                continue
            if year_prefix and not p["paid_on"].startswith(year_prefix):
                continue
            if kind and src["kind"] != kind:
                continue
            total += p["amount_cents"]
        return total

    assert total_for(source_name="Kung Fu Tea", year_prefix="2025") == 1080975
    assert total_for(source_name="Kung Fu Tea", year_prefix="2026") == 1204466
    assert total_for(source_name="Softchoice", year_prefix="2025") == 1125962
    assert total_for(source_name="Softchoice", year_prefix="2026") == 1205166
    assert total_for(kind="government") == 397355


@pytest.mark.asyncio
async def test_paycheques_crud_and_validation(client: AsyncClient) -> None:
    resp = await client.post(
        "/api/paycheques",
        json={"source_id": 1, "paid_on": "2026-11-20", "amount": "500.10", "hours": ""},
    )
    assert resp.status_code == 201
    created_id = resp.json()["id"]

    state = (await client.get("/api/state")).json()
    created = next(p for p in state["paycheques"] if p["id"] == created_id)
    assert created["amount_cents"] == 50010
    assert created["hours"] is None

    for bad in (
        {"source_id": 1, "paid_on": "2026-13-01", "amount": 1},
        {"source_id": 1, "paid_on": "2026-11-01", "amount": -5},
        {"source_id": 1, "paid_on": "2026-11-01", "amount": 5, "hours": "nan"},
        {"source_id": "x", "paid_on": "2026-11-01", "amount": 5},
    ):
        bad_resp = await client.post("/api/paycheques", json=bad)
        assert bad_resp.status_code == 400
        assert "error" in bad_resp.json()

    missing_src = await client.post(
        "/api/paycheques",
        json={"source_id": 999, "paid_on": "2026-11-20", "amount": "100.00"},
    )
    assert missing_src.status_code == 409
    assert missing_src.json()["error"] == "That source does not exist."

    upd = await client.put(
        f"/api/paycheques/{created_id}",
        json={
            "source_id": 1,
            "paid_on": "2026-11-21",
            "amount": "600.00",
            "hours": 8,
            "note": "Updated",
        },
    )
    assert upd.status_code == 200
    assert upd.json() == {"ok": True, "splits_stale": False}

    del_resp = await client.delete(f"/api/paycheques/{created_id}")
    assert del_resp.status_code == 200
    assert del_resp.json() == {"ok": True}


@pytest.mark.asyncio
async def test_sources_Settings_and_export(client: AsyncClient) -> None:
    # Cannot delete a source that has paycheques
    del_seeded = await client.delete("/api/sources/1")
    assert del_seeded.status_code == 409
    assert del_seeded.json()["error"] == "This source has paycheques. Archive it instead."

    # Duplicate source name rejected (case-insensitive)
    dup = await client.post(
        "/api/sources",
        json={"name": "kung fu tea", "kind": "job", "color": "#0d7480"},
    )
    assert dup.status_code == 409
    assert dup.json()["error"] == "A source with that name already exists."

    # Create, update, list, and delete a fresh source
    new_src = await client.post(
        "/api/sources",
        json={"name": "Freelance", "kind": "other", "color": "#123456"},
    )
    assert new_src.status_code == 201
    new_id = new_src.json()["id"]

    upd_src = await client.put(
        f"/api/sources/{new_id}",
        json={"name": "Freelance Pro", "kind": "other", "color": "#123456", "archived": 1},
    )
    assert upd_src.status_code == 200
    sources_list = await client.get("/api/sources")
    assert sources_list.status_code == 200
    assert any(s["name"] == "Freelance Pro" and s["archived"] == 1 for s in sources_list.json())

    del_new = await client.delete(f"/api/sources/{new_id}")
    assert del_new.status_code == 200

    # 404 Not Found checks
    for missing_url in ("/api/sources/99999", "/api/paycheques/99999", "/api/allocations/99999"):
        assert (await client.delete(missing_url)).status_code == 404
    assert (await client.get("/api/does-not-exist")).status_code == 404
    assert (await client.get("/api/health")).json() == {"ok": True}
    assert len((await client.get("/api/paycheques")).json()) == 63

    # Goal settings update and clear
    set_goal = await client.put("/api/settings", json={"goal": "50,000"})
    assert set_goal.status_code == 200
    state = (await client.get("/api/state")).json()
    assert state["settings"]["goal_cents"] == "5000000"

    clear_goal = await client.put("/api/settings", json={"goal": ""})
    assert clear_goal.status_code == 200
    state = (await client.get("/api/state")).json()
    assert "goal_cents" not in state["settings"]

    # CSV export
    csv_resp = await client.get("/api/export.csv")
    assert csv_resp.status_code == 200
    assert "text/csv" in csv_resp.headers["content-type"]
    assert "attachment; filename=" in csv_resp.headers["content-disposition"]
    assert "chequemate-paycheques-" in csv_resp.headers["content-disposition"]
    assert len(csv_resp.text.strip().splitlines()) == 64


def test_idempotent_schema_migration() -> None:
    import sqlite3

    conn = sqlite3.connect(":memory:")
    conn.execute("PRAGMA foreign_keys = ON")
    conn.execute(
        "CREATE TABLE sources ("
        "id INTEGER PRIMARY KEY, name TEXT UNIQUE COLLATE NOCASE, "
        "kind TEXT, color TEXT, archived INTEGER)"
    )
    conn.execute(
        "CREATE TABLE paycheques ("
        "id INTEGER PRIMARY KEY, source_id INTEGER REFERENCES sources(id) ON DELETE RESTRICT, "
        "paid_on TEXT, amount_cents INTEGER, hours REAL, note TEXT)"
    )
    conn.execute("CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)")
    conn.execute(
        "CREATE TABLE allocation_rules ("
        "id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL COLLATE NOCASE UNIQUE, "
        "category TEXT NOT NULL, weight_bps INTEGER NOT NULL, color TEXT NOT NULL, "
        "sort_order INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1)"
    )
    conn.execute(
        "CREATE TABLE source_aliases ("
        "id INTEGER PRIMARY KEY AUTOINCREMENT, raw_name TEXT NOT NULL COLLATE NOCASE UNIQUE, "
        "source_id INTEGER NOT NULL REFERENCES sources(id) ON DELETE CASCADE)"
    )
    conn.execute("INSERT INTO sources VALUES (1, 'Softchoice', 'job', '#0d7480', 0)")
    conn.execute(
        "INSERT INTO paycheques VALUES (1, 1, '2026-01-15', 150000, 80, 'Co-op')"
    )
    conn.execute("INSERT INTO settings VALUES ('goal_cents', '5000000')")
    conn.execute(
        "INSERT INTO allocation_rules (name, category, weight_bps, color) "
        "VALUES ('Essentials', 'essentials', 5000, '#2563eb')"
    )
    conn.execute("INSERT INTO source_aliases (raw_name, source_id) VALUES ('SOFTCHOICE INC', 1)")
    conn.commit()

    ensure_schema_migrations(conn)
    ensure_schema_migrations(conn)

    user_cols = {r[1] for r in conn.execute("PRAGMA table_info(users)").fetchall()}
    src_cols = {r[1] for r in conn.execute("PRAGMA table_info(sources)").fetchall()}
    pay_cols = {r[1] for r in conn.execute("PRAGMA table_info(paycheques)").fetchall()}
    alias_cols = {r[1] for r in conn.execute("PRAGMA table_info(source_aliases)").fetchall()}
    alloc_cols = {r[1] for r in conn.execute("PRAGMA table_info(allocation_rules)").fetchall()}
    setting_cols = {r[1] for r in conn.execute("PRAGMA table_info(settings)").fetchall()}
    assert {"id", "email", "name", "password_hash", "created_at"} <= user_cols
    assert {"user_id", "is_tax_withheld", "tax_reserve_bps", "pay_schedule"} <= src_cols
    assert {"user_id", "gross_cents", "tax_cents", "deductions_cents", "import_hash"} <= pay_cols
    assert {"id", "user_id", "raw_name", "source_id"} <= alias_cols
    assert {"id", "user_id", "name"} <= alloc_cols
    assert {"user_id", "key", "value"} <= setting_cols
    assert conn.execute("PRAGMA foreign_key_check").fetchall() == []

    # Second user can insert colliding names/keys after migration
    conn.execute(
        "INSERT INTO users (id, email, name, password_hash, created_at) "
        "VALUES (2, 'second@example.com', 'Second', 'hash', '2026-11-30T00:00:00')"
    )
    conn.execute("INSERT INTO sources (id, user_id, name) VALUES (2, 2, 'Softchoice')")
    conn.execute("INSERT INTO settings (user_id, key, value) VALUES (2, 'goal_cents', '6000000')")
    conn.execute(
        "INSERT INTO allocation_rules (user_id, name, category, weight_bps, color) "
        "VALUES (2, 'Essentials', 'essentials', 4000, '#2563eb')"
    )
    conn.execute(
        "INSERT INTO source_aliases (user_id, raw_name, source_id) VALUES (2, 'SOFTCHOICE INC', 2)"
    )
    conn.commit()

    # Migration with pre-existing user having id != 1 assigns legacy rows to that owner_id
    conn2 = sqlite3.connect(":memory:")
    conn2.execute("PRAGMA foreign_keys = ON")
    conn2.execute(
        "CREATE TABLE users ("
        "id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL COLLATE NOCASE UNIQUE, "
        "name TEXT NOT NULL, password_hash TEXT NOT NULL, created_at TEXT NOT NULL)"
    )
    conn2.execute(
        "INSERT INTO users (id, email, name, password_hash, created_at) "
        "VALUES (42, 'owner42@example.com', 'Owner 42', 'hash', '2026-11-30T00:00:00')"
    )
    conn2.execute(
        "CREATE TABLE sources ("
        "id INTEGER PRIMARY KEY, name TEXT UNIQUE COLLATE NOCASE, "
        "kind TEXT, color TEXT, archived INTEGER)"
    )
    conn2.execute(
        "CREATE TABLE paycheques ("
        "id INTEGER PRIMARY KEY, source_id INTEGER REFERENCES sources(id) ON DELETE RESTRICT, "
        "paid_on TEXT, amount_cents INTEGER, hours REAL, note TEXT)"
    )
    conn2.execute("INSERT INTO sources VALUES (1, 'Legacy Job', 'job', '#0d7480', 0)")
    conn2.execute("INSERT INTO paycheques VALUES (1, 1, '2026-01-15', 100000, NULL, '')")
    conn2.commit()
    ensure_schema_migrations(conn2)
    assert conn2.execute("SELECT user_id FROM sources WHERE id = 1").fetchone() == (42,)
    assert conn2.execute("SELECT user_id FROM paycheques WHERE id = 1").fetchone() == (42,)
    assert conn2.execute("PRAGMA foreign_key_check").fetchall() == []


@pytest.mark.asyncio
async def test_create_paycheque_with_paystub_breakdown(client: AsyncClient) -> None:
    resp = await client.post(
        "/api/paycheques",
        json={
            "source_id": 1,
            "paid_on": "2026-03-15",
            "amount": "1500.00",
            "gross": "2000.00",
            "tax": "350.00",
            "deductions": "150.00",
            "hours": 80,
        },
    )
    assert resp.status_code in (200, 201)
    cid = resp.json()["id"]

    state = (await client.get("/api/state")).json()
    p = next(x for x in state["paycheques"] if x["id"] == cid)
    assert p["amount_cents"] == 150000
    assert p["gross_cents"] == 200000
    assert p["tax_cents"] == 35000
    assert p["deductions_cents"] == 15000

    # Auto-derive gross_cents when only tax and deductions are supplied
    auto_resp = await client.post(
        "/api/paycheques",
        json={
            "source_id": 1,
            "paid_on": "2026-03-20",
            "amount": "1000.00",
            "tax": "200.00",
            "deductions": "50.00",
            "note": "=SUM(A1:A2)",
        },
    )
    assert auto_resp.status_code == 201
    auto_id = auto_resp.json()["id"]
    state2 = (await client.get("/api/state")).json()
    p2 = next(x for x in state2["paycheques"] if x["id"] == auto_id)
    assert p2["gross_cents"] == 125000

    # Verify CSV formula injection protection prefixes leading '=' with "'"
    csv_text = (await client.get("/api/export.csv")).text
    assert "'=SUM(A1:A2)" in csv_text


@pytest.mark.asyncio
async def test_reject_invalid_gross_to_net_invariants(client: AsyncClient) -> None:
    r1 = await client.post(
        "/api/paycheques",
        json={
            "source_id": 1,
            "paid_on": "2026-03-15",
            "amount": "1500.00",
            "gross": "1200.00",
        },
    )
    assert r1.status_code == 400

    r2 = await client.post(
        "/api/paycheques",
        json={
            "source_id": 1,
            "paid_on": "2026-03-15",
            "amount": "1500.00",
            "gross": "2000.00",
            "tax": "400.00",
            "deductions": "200.00",
        },
    )
    assert r2.status_code == 400


@pytest.mark.asyncio
async def test_untaxed_source_and_csv_export(client: AsyncClient) -> None:
    src_resp = await client.post(
        "/api/sources",
        json={
            "name": "Freelance Design",
            "kind": "other",
            "color": "#8b5cf6",
            "is_tax_withheld": 0,
            "tax_reserve_bps": 2500,
        },
    )
    assert src_resp.status_code == 201
    sid = src_resp.json()["id"]

    pay_resp = await client.post(
        "/api/paycheques",
        json={"source_id": sid, "paid_on": "2026-04-01", "amount": "1000.00"},
    )
    assert pay_resp.status_code == 201

    csv_resp = await client.get("/api/export.csv")
    assert csv_resp.status_code == 200
    lines = csv_resp.text.strip().splitlines()
    assert lines[0] == (
        "date,source,amount,gross,tax,deductions,reimbursement,tax_reserve,hours,note,currency"
    )
    row = next(line for line in lines if "Freelance Design" in line)
    assert "250.00" in row.split(",")


@pytest.mark.asyncio
async def test_allocation_crud_and_100_percent_cap(client: AsyncClient) -> None:
    r1 = await client.post(
        "/api/allocations",
        json={
            "name": "Essentials",
            "category": "essentials",
            "weight_bps": 6000,
            "color": "#3b82f6",
        },
    )
    assert r1.status_code in (200, 201)
    id1 = r1.json()["id"]

    r2 = await client.post(
        "/api/allocations",
        json={
            "name": "Investments",
            "category": "investments",
            "weight_bps": 5000,
            "color": "#10b981",
        },
    )
    assert r2.status_code == 400
    assert "100%" in r2.json()["error"]

    r3 = await client.post(
        "/api/allocations",
        json={
            "name": "Paused Bucket",
            "category": "lifestyle",
            "percentage": "50",
            "color": "#0e7490",
            "active": 0,
        },
    )
    assert r3.status_code in (200, 201)
    id3 = r3.json()["id"]

    # Duplicate bucket name returns 409
    dup_alloc = await client.post(
        "/api/allocations",
        json={
            "name": "essentials",
            "category": "essentials",
            "percentage": 10,
            "color": "#2563eb",
        },
    )
    assert dup_alloc.status_code == 409

    upd = await client.put(
        f"/api/allocations/{id1}",
        json={
            "name": "Essentials Updated",
            "category": "essentials",
            "weight_bps": 5500,
            "color": "#3b82f6",
            "active": 1,
        },
    )
    assert upd.status_code == 200

    del_resp = await client.delete(f"/api/allocations/{id3}")
    assert del_resp.status_code == 200


@pytest.mark.asyncio
async def test_allocation_presets_endpoint(client: AsyncClient) -> None:
    resp = await client.post("/api/allocations/presets", json={"preset": "student-coop"})
    assert resp.status_code == 200
    assert resp.json()["count"] == 4

    list_resp = await client.get("/api/allocations")
    assert list_resp.status_code == 200
    payload = list_resp.json()
    assert len(payload["allocations"]) == 4
    assert sum(r["weight_bps"] for r in payload["allocations"]) == 10000
    assert payload["total_active_bps"] == 10000
    assert payload["unallocated_bps"] == 0


@pytest.mark.asyncio
async def test_state_endpoint_includes_allocations(client: AsyncClient) -> None:
    await client.post("/api/allocations/presets", json={"preset": "50-30-20"})
    resp = await client.get("/api/state")
    assert resp.status_code == 200
    data = resp.json()
    assert "allocations" in data
    assert isinstance(data["allocations"], list)
    assert len(data["allocations"]) == 3


@pytest.mark.asyncio
async def test_source_pay_schedule_persistence_and_validation(client: AsyncClient) -> None:
    bad = await client.post(
        "/api/sources",
        json={"name": "Bad Sched", "kind": "job", "pay_schedule": "daily"},
    )
    assert bad.status_code == 400

    created = await client.post(
        "/api/sources",
        json={"name": "Biweekly Co", "kind": "job", "pay_schedule": "biweekly"},
    )
    assert created.status_code == 201
    sid = created.json()["id"]

    sources = (await client.get("/api/sources")).json()
    match = next(s for s in sources if s["id"] == sid)
    assert match["pay_schedule"] == "biweekly"

    upd = await client.put(
        f"/api/sources/{sid}",
        json={"name": "Biweekly Co", "kind": "job", "pay_schedule": "irregular"},
    )
    assert upd.status_code == 200
    sources_after = (await client.get("/api/sources")).json()
    assert next(s for s in sources_after if s["id"] == sid)["pay_schedule"] == "irregular"


@pytest.mark.asyncio
async def test_filtered_csv_export(client: AsyncClient) -> None:
    bad_year = await client.get("/api/export.csv?year=abc")
    assert bad_year.status_code == 400

    bad_month = await client.get("/api/export.csv?month=13")
    assert bad_month.status_code == 400

    await client.post(
        "/api/paycheques",
        json={
            "source_id": 1,
            "paid_on": "2025-12-30",
            "amount": "123.45",
            "note": '=HYPERLINK("http://evil")',
        },
    )

    resp = await client.get("/api/export.csv?year=2025&month=12&source_id=1&q=HYPERLINK")
    assert resp.status_code == 200
    assert "paycheques-2025-12-" in resp.headers["content-disposition"]
    lines = resp.text.strip().splitlines()
    assert len(lines) == 2
    assert "'=HYPERLINK" in lines[1]

    empty_month = await client.get("/api/export.csv?year=2025&month=11&source_id=1&q=HYPERLINK")
    assert empty_month.status_code == 200
    assert len(empty_month.text.strip().splitlines()) == 1


@pytest.mark.asyncio
async def test_idempotent_csv_import(client: AsyncClient) -> None:
    # Re-importing the exported database skips 100% of existing seeded paycheques
    exported = (await client.get("/api/export.csv")).text
    reimport = await client.post(
        "/api/paycheques/import",
        json={"csv_text": exported, "auto_create_sources": True},
    )
    assert reimport.status_code == 200
    reimport_data = reimport.json()
    assert reimport_data["imported_count"] == 0
    assert reimport_data["skipped_duplicates"] == 63

    # Importing new rows with auto_create_sources=True creates source + imports rows
    new_csv = (
        "date,source,amount,gross,tax,deductions,hours,note\n"
        "2026-10-01,Acme Consulting,1200.00,1500.00,250.00,50.00,30,Sprint 1\n"
        "2026-10-15,Kung Fu Tea,500.00,,,,20,Shift\n"
        "bad-date,Kung Fu Tea,100.00,,,,,\n"
    )
    first = await client.post(
        "/api/paycheques/import",
        json={"csv_text": new_csv, "auto_create_sources": True},
    )
    assert first.status_code == 200
    d1 = first.json()
    assert d1["imported_count"] == 2
    assert d1["created_sources"] == 1
    assert d1["error_count"] == 1

    # Re-submitting valid rows skips duplicates idempotently
    second = await client.post(
        "/api/paycheques/import",
        json={"csv_text": new_csv, "auto_create_sources": False},
    )
    assert second.status_code == 200
    d2 = second.json()
    assert d2["imported_count"] == 0
    assert d2["skipped_duplicates"] == 2
    assert d2["error_count"] == 1


async def _upload(client: AsyncClient, name: str, content: bytes):
    return await client.post("/api/paycheques/parse", files={"file": (name, content)})


@pytest.mark.asyncio
async def test_parse_upload_guards_and_fuzzy_spreadsheets(client: AsyncClient) -> None:
    # Magic bytes beat extensions; binaries can't pose as CSV
    assert detect_mime(b"%PDF-1.7", "stub.csv") == "application/pdf"
    assert detect_mime(b"\x89PNG\r\n\x1a\n", "photo.jpg") == "image/png"
    assert (await _upload(client, "evil.pdf", b"MZ\x90\x00")).status_code == 415
    assert (await _upload(client, "evil.csv", b"MZ\x00\x00")).status_code == 415
    old_xls = await _upload(client, "legacy.xls", b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1")
    assert old_xls.status_code == 415
    assert (
        old_xls.json()["error"]
        == "Old .xls files aren't supported. Save as .xlsx or .csv and try again."
    )
    assert (await _upload(client, "empty.csv", b"")).status_code == 400
    assert (await _upload(client, "big.csv", b"a" * (MAX_UPLOAD_BYTES + 1))).status_code == 413

    csv_text = (
        "Pay Date,Take-Home,Gross Pay,Income Tax,Employer,Bonus\n"
        '2026-11-14,"$1,842.50",2500,400,Acme,x\n'
        "11/28/2026,900,800,,Acme,\n"
    )
    data = (await _upload(client, "bank.csv", csv_text.encode())).json()
    assert data["parser_used"] == "tabular" and data["unmapped_columns"] == ["Bonus"]
    first, second = data["rows"]
    assert (first["paid_on"], first["amount"]) == ("2026-11-14", "1842.50")
    assert first["warnings"] == ["Gross minus tax and deductions doesn't equal take-home"]
    assert second["paid_on"] == "2026-11-28"
    assert second["warnings"] == ["Gross pay must be greater than or equal to net pay."]

    wb = openpyxl.Workbook()
    wb.active.append(["Payment Date", "Net Pay", "Gross", "Taxes", "Deductions"])
    wb.active.append([date(2026, 12, 1), 1500, 2000.004, 350, 150])
    buf = io.BytesIO()
    wb.save(buf)
    [row] = (await _upload(client, "stubs.xlsx", buf.getvalue())).json()["rows"]
    assert (row["paid_on"], row["amount"], row["gross"]) == ("2026-12-01", "1500.00", "2000.00")
    assert row["warnings"] == [] and row["confidence"] == 1.0

    # Stage 2: reviewed rows commit through the unchanged import endpoint
    imp = await client.post(
        "/api/paycheques/import",
        json={"rows": [{**row, "source_name": "Acme Parse Co"}], "auto_create_sources": True},
    )
    assert imp.json()["imported_count"] == 1 and imp.json()["created_sources"] == 1


@pytest.mark.asyncio
async def test_parse_pdf_ocr_escalation_and_llm_fallback(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    stub = (
        "ACME CORP\nPay Date: Nov 14, 2026\nGross Pay 2,500.00 30,000.00\n"
        "Total Taxes 400.00\nTotal Deductions 257.50\nNet Pay $1,842.50 22,110.00"
    )
    monkeypatch.setattr(extractors, "pdf_extract", lambda _c: (stub, []))
    data = (await _upload(client, "stub.pdf", b"%PDF-1.7 fake")).json()
    [row] = data["rows"]
    assert data["parser_used"] == "pdf_text" and not data["used_llm_fallback"]
    assert (row["paid_on"], row["amount"], row["gross"], row["tax"], row["deductions"]) == (
        "2026-11-14",
        "1842.50",
        "2500.00",
        "400.00",
        "257.50",
    )  # Current column, not YTD
    assert row["warnings"] == []

    # No text layer -> OCR tier; regex misses the date -> local LLM fallback wins
    monkeypatch.setattr(extractors, "pdf_extract", lambda _c: ("", []))
    monkeypatch.setattr(extractors, "ocr_text", lambda _c, _m, **_kw: ("Net Pay 1,842.50", 0.93))
    monkeypatch.setattr(extractors, "llm_available", lambda: True)
    monkeypatch.setattr(
        extractors,
        "llm_extract",
        lambda _t, **_kw: {"paid_on": "2026-11-14", "amount": 1842.5, "source_name": "Acme"},
    )
    data = (await _upload(client, "scan.pdf", b"%PDF-1.7 fake")).json()
    [row] = data["rows"]
    assert data["parser_used"] == "ocr" and data["used_llm_fallback"]
    assert (row["paid_on"], row["amount"], row["source_name"]) == ("2026-11-14", "1842.50", "Acme")
    assert row["confidence"] == 0.75 and row["warnings"] == []

    # OCR boxes regroup into visual lines, left-to-right
    box = lambda x, y: [[x, y], [x + 80, y], [x + 80, y + 20], [x, y + 20]]  # noqa: E731
    boxes = [box(300, 10), box(10, 12), box(10, 60)]
    lines = extractors._visual_lines(boxes, ["1,842.50", "Net Pay", "Gross"])
    assert lines == ["Net Pay  1,842.50", "Gross"]


@pytest.mark.asyncio
async def test_peoplesoft_paystub_tables_known_sources_and_llm_guard(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    sheridan_ocr = (
        "Sheridan College   Pay Group: NFT\n"
        "Pay Begin Date: 08/23/2026\n"
        "Pay End Date: 09/05/2026\n"
        "Advice Date: 09/18/2026\n"
        "TOTAL GROSS CIT TAXABLE GROSS TOTAL TAXES TOTAL DEDUCTIONS NET PAY\n"
        "Current: 142.78 139.03 2.82 3.75 136.21\n"
        "YTD: 142.78 139.03 2.82 3.75 136.21\n"
    )
    monkeypatch.setattr(extractors, "pdf_extract", lambda _c: (sheridan_ocr, []))
    res = (await _upload(client, "sheridan.pdf", b"%PDF-1.7 fake")).json()
    [row] = res["rows"]
    assert res["parser_used"] == "pdf_text" and not res["used_llm_fallback"]
    assert (
        row["source_name"],
        row["paid_on"],
        row["gross"],
        row["tax"],
        row["deductions"],
        row["amount"],
    ) == ("Sheridan College", "2026-09-18", "142.78", "2.82", "3.75", "136.21")
    assert row["warnings"] == []

    # Ruled pdfplumber table with packed Current/YTD cells + known DB source match
    tables = [
        [
            ["", "TOTAL GROSS", "CIT TAXABLE GROSS", "TOTAL TAXES", "TOTAL DEDUCTIONS", "NET PAY"],
            [
                "Current:\nYTD:",
                "142.78\n142.78",
                "139.03\n139.03",
                "2.82\n2.82",
                "3.75\n3.75",
                "136.21\n136.21",
            ],
        ]
    ]
    monkeypatch.setattr(
        extractors,
        "pdf_extract",
        lambda _c: ("PAY ADVICE\nKung Fu Tea\nAdvice Date: 09/18/2026\n", tables),
    )
    res2 = (await _upload(client, "ruled.pdf", b"%PDF-1.7 fake")).json()
    [row2] = res2["rows"]
    assert not res2["used_llm_fallback"] and row2["warnings"] == []
    assert (row2["source_name"], row2["paid_on"], row2["amount"], row2["gross"]) == (
        "Kung Fu Tea",
        "2026-09-18",
        "136.21",
        "142.78",
    )

    # LLM math-collapse guard clears copied net pay out of tax/deductions
    monkeypatch.setattr(extractors, "pdf_extract", lambda _c: ("Unlabeled stub text 2026", []))
    monkeypatch.setattr(extractors, "llm_available", lambda: True)
    monkeypatch.setattr(
        extractors,
        "llm_extract",
        lambda _t, **_kw: {
            "source_name": "Sheridan College",
            "paid_on": "2026-09-18",
            "gross": "142.78",
            "tax": "136.21",
            "deductions": "136.21",
            "amount": "136.21",
        },
    )
    res3 = (await _upload(client, "weird.pdf", b"%PDF-1.7 fake")).json()
    [row3] = res3["rows"]
    assert res3["used_llm_fallback"] and row3["warnings"] == []
    assert (row3["gross"], row3["amount"], row3["tax"], row3["deductions"]) == (
        "142.78",
        "136.21",
        None,
        None,
    )


def test_cheque_preprocessing_dates_written_amount_and_sanity_guards() -> None:
    from PIL import Image

    from src.paycheques.parsers import check_row, clean_date, parse_written_amount
    from src.paycheques.schemas import ParsedPaychequeRow

    # Dark countertop background auto-crops; clean white scan stays uncropped
    dark = Image.new("RGB", (400, 300), (30, 30, 30))
    dark.paste(Image.new("RGB", (260, 170), (245, 245, 240)), (70, 65))
    cropped = extractors.preprocess_document_image(dark)
    assert cropped.mode == "RGB" and cropped.size[0] < 340 and cropped.size[1] < 240

    white = Image.new("RGB", (400, 300), (255, 255, 255))
    assert extractors.preprocess_document_image(white).size == (400, 300)

    assert clean_date("Nov 20 / 26") == "2026-11-20"
    assert clean_date("Nov 20/26") == "2026-11-20"
    assert parse_written_amount("Six hundred eleven 86/100 DOLLARS") == "611.86"
    assert parse_written_amount("One thousand two hundred fifty and 00/100") == "1250.00"

    # Guard 1: reject numbered-corp ID & zero out gross/tax/deductions/hours in cheque mode
    corp_row = check_row(
        ParsedPaychequeRow(
            source_name="Kung Fu Tea",
            paid_on="2026-11-20",
            amount="5024721.00",
            gross="5024721.00",
            tax="10.00",
            deductions="5.00",
            hours=40.0,
            document_type="cheque",
        ),
        raw_text="5024721 ONTARIO LIMITED\nKUNG FU TEA\nPAY TO THE ORDER OF",
    )
    assert corp_row.amount is None and corp_row.gross is None and corp_row.tax is None
    assert corp_row.deductions is None and corp_row.hours is None and corp_row.confidence <= 0.3
    assert "Ignored company registration number; enter cheque amount manually" in corp_row.warnings

    # Guard 2: reject cheque number collision
    chq_row = check_row(
        ParsedPaychequeRow(
            source_name="Acme", paid_on="2026-11-20", amount="730.00", document_type="cheque"
        ),
        cheque_number="0730",
    )
    assert chq_row.amount is None
    assert "Ignored cheque number; enter cheque amount manually" in chq_row.warnings

    # Guard 3: outlier threshold > $25,000
    big_row = check_row(
        ParsedPaychequeRow(source_name="Acme", paid_on="2026-11-20", amount="26000.00")
    )
    assert big_row.amount == "26000.00" and big_row.confidence <= 0.35
    assert "Unusually large amount — verify against source document" in big_row.warnings


@pytest.mark.asyncio
async def test_vision_ocr_cheque_cross_check_and_rapidocr_fallback(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    import httpx
    from PIL import Image

    buf = io.BytesIO()
    Image.new("RGB", (200, 100), "white").save(buf, format="PNG")
    png_bytes = buf.getvalue()

    monkeypatch.setattr(extractors, "vision_available", lambda: True)

    async def _vision_match(_images: list, **_kw: object) -> dict:
        return {
            "document_type": "cheque",
            "source_name": "Kung Fu Tea",
            "paid_on": "2026-11-20",
            "numeric_amount": "611.86",
            "written_amount": "Six hundred eleven 86/100",
            "cheque_number": "0730",
        }

    monkeypatch.setattr(extractors, "vision_extract", _vision_match)
    res1 = (await _upload(client, "cheque.png", png_bytes)).json()
    [r1] = res1["rows"]
    assert res1["parser_used"] == "vision" and r1["document_type"] == "cheque"
    assert (r1["source_name"], r1["paid_on"], r1["amount"], r1["confidence"]) == (
        "Kung Fu Tea",
        "2026-11-20",
        "611.86",
        0.95,
    )
    assert r1["warnings"] == []

    async def _vision_bank_as_payer(_images: list, **_kw: object) -> dict:
        return {**(await _vision_match(_images)), "source_name": "TD Canada Trust"}

    monkeypatch.setattr(extractors, "vision_extract", _vision_bank_as_payer)
    [r_bank] = (await _upload(client, "cheque.png", png_bytes)).json()["rows"]
    assert r_bank["source_name"] is None and r_bank["amount"] == "611.86"
    assert r_bank["warnings"] == ["Payer not found. Pick the source."]

    async def _vision_date_in_period_end(_images: list, **_kw: object) -> dict:
        return {**(await _vision_match(_images)), "paid_on": None, "period_end": "2026-11-20"}

    monkeypatch.setattr(extractors, "vision_extract", _vision_date_in_period_end)
    [r_date] = (await _upload(client, "cheque.png", png_bytes)).json()["rows"]
    assert r_date["paid_on"] == "2026-11-20" and r_date["warnings"] == []

    async def _vision_mismatch(_images: list, **_kw: object) -> dict:
        return {
            "document_type": "cheque",
            "source_name": "Kung Fu Tea",
            "paid_on": "2026-11-20",
            "numeric_amount": "611.86",
            "written_amount": "618.86",
        }

    monkeypatch.setattr(extractors, "vision_extract", _vision_mismatch)
    [r2] = (await _upload(client, "cheque.png", png_bytes)).json()["rows"]
    assert r2["confidence"] == 0.4 and "disagree" in r2["warnings"][0]

    async def _vision_offline(_images: list, **_kw: object) -> dict:
        raise httpx.ConnectError("vision server offline")

    monkeypatch.setattr(extractors, "vision_extract", _vision_offline)
    cheque_ocr = (
        "5024721 ONTARIO LIMITED\nKUNG FU TEA\n"
        "PAY TO THE ORDER OF   DATE Nov 20 / 26\n"
        "Six hundred eleven 86/100 DOLLARS\n"
    )
    monkeypatch.setattr(extractors, "ocr_text", lambda _c, _m, **_kw: (cheque_ocr, 0.91))
    res3 = (await _upload(client, "cheque.png", png_bytes)).json()
    [r3] = res3["rows"]
    assert res3["parser_used"] == "ocr" and r3["document_type"] == "cheque"
    assert (r3["source_name"], r3["paid_on"], r3["amount"]) == (
        "Kung Fu Tea",
        "2026-11-20",
        "611.86",
    )
    assert r3["warnings"] == []


def test_ocr_runtime_switch() -> None:
    from src.config import AppConfig

    assert (
        AppConfig(
            OCR_RUNTIME="docker", VISION_API_BASE_URL="http://host.docker.internal:11434/v1"
        ).effective_vision_base_url
        is None
    )
    assert (
        AppConfig(OCR_RUNTIME="LOCAL").effective_vision_base_url
        == "http://host.docker.internal:11434/v1"
    )
    assert (
        AppConfig(
            OCR_RUNTIME="local", VISION_API_BASE_URL="http://localhost:1234/v1"
        ).effective_vision_base_url
        == "http://localhost:1234/v1"
    )


@pytest.mark.asyncio
async def test_corrupted_adp_pdf_escalates_to_vision_and_reconciles_withholdings(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    from PIL import Image

    from src.paycheques.parsers import _reconcile_vision_withholdings

    corrupted_adp = (
        "(cid:0)(cid:0)(cid:0) Earnings Statement\n"
        "Period Beginning: 08/16/2026\nPeriod Ending: 08/31/2026\nPay Date: 08/31/2026\n"
        "Gross Pay $1 718 09\nNet Pay $1 405 71\n"
    )
    monkeypatch.setattr(extractors, "pdf_extract", lambda _c: (corrupted_adp, []))

    # Case 1 (local Vision): broken pdf_text escalates to Vision & reconciles statutory lines
    monkeypatch.setattr(extractors, "vision_available", lambda: True)
    monkeypatch.setattr(
        extractors, "prepare_images", lambda _c, _m: [Image.new("RGB", (50, 50), "white")]
    )

    async def _adp_vision(_images: list, **_kw: object) -> dict:
        return {
            "document_type": "paystub",
            "source_name": "Softchoice",
            "paid_on": "2026-08-31",
            "numeric_amount": "1405.71",
            "gross": "1718.09",
            "tax": "190.83",
            "deductions": "405.71",
            "withholdings": [
                {"label": "Federal Tax", "amount": "190.83"},
                {"label": "EI", "amount": "28.00"},
                {"label": "CPP", "amount": "93.55"},
            ],
            "hours": 78.67,
        }

    monkeypatch.setattr(extractors, "vision_extract", _adp_vision)
    res1 = (await _upload(client, "adp.pdf", b"%PDF-1.7 fake")).json()
    [r1] = res1["rows"]
    assert res1["parser_used"] == "vision" and not res1["used_llm_fallback"]
    assert (
        r1["source_name"],
        r1["paid_on"],
        r1["amount"],
        r1["gross"],
        r1["tax"],
        r1["deductions"],
        r1["hours"],
    ) == ("Softchoice", "2026-08-31", "1405.71", "1718.09", "312.38", "0.00", 78.67)
    assert r1["warnings"] == []

    # Case 2 (Docker mode): CID-corrupted pdf_text escalates to RapidOCR
    monkeypatch.setattr(extractors, "vision_available", lambda: False)
    clean_ocr = "Softchoice\nPay Date: 08/31/2026\nGross Pay $1,718.09\nNet Pay $1,405.71\n"
    monkeypatch.setattr(extractors, "ocr_text", lambda _c, _m, **_kw: (clean_ocr, 0.98))
    res2 = (await _upload(client, "adp.pdf", b"%PDF-1.7 fake")).json()
    [r2] = res2["rows"]
    assert res2["parser_used"] == "ocr"
    assert (r2["source_name"], r2["paid_on"], r2["amount"], r2["gross"]) == (
        "Softchoice",
        "2026-08-31",
        "1405.71",
        "1718.09",
    )
    assert r2["warnings"] == []

    # Case 3: Preserve already-reconciled totals & clear impossible deductions without withholdings
    assert _reconcile_vision_withholdings({}, "142.78", "136.21", "2.82", "3.75") == (
        "2.82",
        "3.75",
    )
    assert _reconcile_vision_withholdings({}, "1718.09", "1405.71", "190.83", "405.71") == (
        "190.83",
        None,
    )

    # Case 4: tax matches its own lines but deductions are the YTD total -> derive, and warn
    notes: list[str] = []
    sheridan_tax_lines = {
        "withholdings": [
            {"label": "CPP", "amount": "19.17"},
            {"label": "EI", "amount": "7.45"},
            {"label": "CIT", "amount": "0.00"},
        ]
    }
    assert _reconcile_vision_withholdings(
        sheridan_tax_lines, "456.90", "421.58", "26.62", "31.01", notes
    ) == ("26.62", "8.70")
    assert len(notes) == 1 and "calculated" in notes[0]

    # Case 5: employer-paid workplace insurance isn't withheld, so items reconcile exactly
    notes = []
    wsib_items = {
        "withholdings": [
            {"label": "CIT", "amount": "87.31"},
            {"label": "CPP", "amount": "56.44"},
            {"label": "EI", "amount": "17.65"},
            {"label": "Union Dues PT Support", "amount": "17.06"},
            {"label": "Union Dues PT Support", "amount": "1.50"},
            {"label": "Workplace Safety & Insur Board", "amount": "3.57"},
        ]
    }
    assert _reconcile_vision_withholdings(
        wsib_items, "1083.18", "903.22", "161.40", "22.31", notes
    ) == ("161.40", "18.56")
    assert notes == []


@pytest.mark.asyncio
async def test_import_pipeline_logs_capture_parse_steps_errors_and_linked_imports(
    dev_client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    client = dev_client
    import sqlite3

    from PIL import Image

    corrupted_adp = (
        "(cid:0)(cid:0) Earnings Statement\n"
        "Period Beginning: 08/16/2026\nPeriod Ending: 08/31/2026\nPay Date: 08/31/2026\n"
        "Gross Pay $1 718 09\nNet Pay $1 405 71\n"
    )
    monkeypatch.setattr(extractors, "pdf_extract", lambda _c: (corrupted_adp, []))
    monkeypatch.setattr(extractors, "vision_available", lambda: True)
    monkeypatch.setattr(
        extractors, "prepare_images", lambda _c, _m: [Image.new("RGB", (80, 100), "white")]
    )
    raw_vision_payload = {
        "document_type": "paystub",
        "source_name": "Softchoice",
        "paid_on": "2026-08-31",
        "numeric_amount": "1405.71",
        "gross": "1718.09",
        "tax": "190.83",
        "deductions": "405.71",
        "withholdings": [
            {"label": "Federal Tax", "amount": "190.83"},
            {"label": "EI", "amount": "28.00"},
            {"label": "CPP", "amount": "93.55"},
        ],
        "hours": 78.67,
    }

    async def _mock_vision(_images: list, **_kw: object) -> dict:
        return raw_vision_payload

    monkeypatch.setattr(extractors, "vision_extract", _mock_vision)
    parse_res = (await _upload(client, "softchoice_adp.pdf", b"%PDF-1.7 fake adp")).json()
    parse_log_id = parse_res["parse_log_id"]
    assert isinstance(parse_log_id, int) and parse_log_id > 0

    logs = (await client.get("/api/paycheques/import-logs")).json()
    assert any(item["id"] == parse_log_id for item in logs)

    detail = (await client.get(f"/api/paycheques/import-logs/{parse_log_id}")).json()
    assert detail["stage"] == "parse" and detail["status"] == "ok"
    assert detail["parser_used"] == "vision" and detail["warning_count"] == 0
    assert detail["step_names"] == [
        "detect_mime",
        "pdf_extract",
        "deterministic_text",
        "prepare_images",
        "vision_extract",
        "reconcile_withholdings",
        "vision_row",
    ]
    steps_by_name = {s["step"]: s for s in detail["steps"]}
    assert steps_by_name["prepare_images"]["output"]["sizes"] == [[80, 100]]
    assert steps_by_name["vision_extract"]["output"]["raw_output"] == raw_vision_payload
    assert steps_by_name["reconcile_withholdings"]["output"]["after"] == {
        "tax": "312.38",
        "deductions": "0.00",
    }
    assert detail["response"]["rows"][0]["amount"] == "1405.71"

    # Stage 2: submit reviewed row linked to Stage 1 parse_log_id
    imp = await client.post(
        "/api/paycheques/import",
        json={
            "parse_log_id": parse_log_id,
            "auto_create_sources": True,
            "rows": [
                {
                    "source_name": "Softchoice",
                    "paid_on": "2026-09-15",
                    "amount": "1405.71",
                    "gross": "1718.09",
                    "tax": "312.38",
                    "deductions": "0.00",
                    "hours": 78.67,
                    "note": "Verified from ADP",
                }
            ],
        },
    )
    assert imp.status_code == 200 and imp.json()["imported_count"] == 1

    import_logs = (await client.get("/api/paycheques/import-logs?stage=import")).json()
    assert len(import_logs) == 1
    import_log_id = import_logs[0]["id"]
    assert import_logs[0]["parse_log_id"] == parse_log_id

    import_detail = (await client.get(f"/api/paycheques/import-logs/{import_log_id}")).json()
    assert import_detail["steps"][0]["output"]["submitted_rows"]["rows"][0]["note"] == (
        "Verified from ADP"
    )
    refreshed_parse = (await client.get(f"/api/paycheques/import-logs/{parse_log_id}")).json()
    assert import_log_id in refreshed_parse["linked_import_ids"]

    # Warning filter: upload CSV with warning row + unsupported 415 error
    bad_csv = b"date,source,amount,gross\n2026-11-28,Acme,900,800\n"
    warn_res = (await _upload(client, "warn.csv", bad_csv)).json()
    warn_logs = (await client.get("/api/paycheques/import-logs?has_warnings=true")).json()
    assert any(item["id"] == warn_res["parse_log_id"] for item in warn_logs)

    bad_upload = await _upload(client, "bad.exe", b"MZ\x90\x00")
    assert bad_upload.status_code == 415
    err_logs = (await client.get("/api/paycheques/import-logs?status=error")).json()
    assert len(err_logs) == 1 and err_logs[0]["filename"] == "bad.exe"

    assert (await client.get("/api/paycheques/import-logs/999999")).status_code == 404

    # ensure_schema_migrations creates import_pipeline_logs on older SQLite schemas idempotently
    conn = sqlite3.connect(":memory:")
    conn.execute(
        "CREATE TABLE sources ("
        "id INTEGER PRIMARY KEY, name TEXT, kind TEXT, color TEXT, archived INTEGER)"
    )
    conn.execute(
        "CREATE TABLE paycheques ("
        "id INTEGER PRIMARY KEY, source_id INTEGER, paid_on TEXT, "
        "amount_cents INTEGER, hours REAL, note TEXT)"
    )
    ensure_schema_migrations(conn)
    ensure_schema_migrations(conn)
    log_cols = {r[1] for r in conn.execute("PRAGMA table_info(import_pipeline_logs)").fetchall()}
    assert {
        "id",
        "created_at",
        "stage",
        "status",
        "parse_log_id",
        "steps_json",
        "response_json",
    } <= log_cols


@pytest.mark.asyncio
async def test_multi_row_summary_and_multipage_pdfs(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    from PIL import Image

    # 1. Ruled tabular summary PDF (multi-row)
    summary_tables = [
        [
            ["Pay Date", "Source", "Gross", "Taxes", "Deductions", "Net Pay"],
            ["2026-11-01", "Softchoice", "2000.00", "350.00", "150.00", "1500.00"],
            ["2026-11-15", "Softchoice", "2100.00", "370.00", "160.00", "1570.00"],
        ]
    ]
    monkeypatch.setattr(
        extractors, "pdf_extract", lambda _c: ("Annual Payroll Summary", summary_tables)
    )
    res_tbl = (await _upload(client, "summary_table.pdf", b"%PDF-1.7 fake")).json()
    assert res_tbl["parser_used"] == "pdf_text" and len(res_tbl["rows"]) == 2
    assert (res_tbl["rows"][0]["paid_on"], res_tbl["rows"][0]["amount"]) == (
        "2026-11-01",
        "1500.00",
    )
    assert (res_tbl["rows"][1]["paid_on"], res_tbl["rows"][1]["amount"]) == (
        "2026-11-15",
        "1570.00",
    )

    # 2. Text-aligned summary PDF (Salary.pdf style with section headers)
    salary_pdf_text = (
        "Annual Income Summary\n"
        "Kung Fu Tea\n"
        "2026-10-15 554.36 Biweekly shift\n"
        "2026-10-28 619.82 Biweekly shift\n"
        "Softchoice\n"
        "2026-11-15 1405.71 Co-op term\n"
    )
    monkeypatch.setattr(extractors, "pdf_extract", lambda _c: (salary_pdf_text, []))
    res_list = (await _upload(client, "Salary.pdf", b"%PDF-1.7 fake")).json()
    assert res_list["parser_used"] == "pdf_text" and len(res_list["rows"]) == 3
    assert (
        res_list["rows"][0]["source_name"],
        res_list["rows"][0]["paid_on"],
        res_list["rows"][0]["amount"],
        res_list["rows"][0]["note"],
    ) == ("Kung Fu Tea", "2026-10-15", "554.36", "Biweekly shift")
    assert (
        res_list["rows"][2]["source_name"],
        res_list["rows"][2]["paid_on"],
        res_list["rows"][2]["amount"],
        res_list["rows"][2]["note"],
    ) == ("Softchoice", "2026-11-15", "1405.71", "Co-op term")

    # 3. Multi-page paystub PDF in Tier 2 (pdf_text)
    two_page_stubs = (
        "Softchoice\nAdvice Date: 2026-08-15\nGross Pay $1,700.00\nTotal Taxes $250.00\n"
        "Total Deductions $50.00\nNet Pay $1,400.00\n"
        "\f\n"
        "Softchoice\nAdvice Date: 2026-08-31\nGross Pay $1,800.00\nTotal Taxes $270.00\n"
        "Total Deductions $60.00\nNet Pay $1,470.00\n"
    )
    monkeypatch.setattr(extractors, "pdf_extract", lambda _c: (two_page_stubs, []))
    res_pages = (await _upload(client, "stubs_bundle.pdf", b"%PDF-1.7 fake")).json()
    assert res_pages["parser_used"] == "pdf_text" and len(res_pages["rows"]) == 2
    assert [r["paid_on"] for r in res_pages["rows"]] == ["2026-08-15", "2026-08-31"]
    assert [r["amount"] for r in res_pages["rows"]] == ["1400.00", "1470.00"]

    # 4. Tier 3 Vision entries[] and multi-page PDF Vision extraction
    monkeypatch.setattr(extractors, "vision_available", lambda: True)
    monkeypatch.setattr(extractors, "pdf_extract", lambda _c: ("", []))
    monkeypatch.setattr(
        extractors,
        "prepare_images",
        lambda _c, _m: [Image.new("RGB", (60, 60), "white"), Image.new("RGB", (60, 60), "white")],
    )
    page_payloads = iter(
        [
            {
                "document_type": "paystub",
                "source_name": "Softchoice",
                "entries": [
                    {
                        "paid_on": "2026-09-15",
                        "numeric_amount": "1405.71",
                        "gross": "1718.09",
                        "tax": "312.38",
                    }
                ],
            },
            {
                "document_type": "deposit",
                "source_name": "CRA / Government",
                "paid_on": "2026-10-05",
                "numeric_amount": "245.50",
            },
        ]
    )

    async def _multi_page_vision(_images: list, **_kw: object) -> dict:
        return next(page_payloads)

    monkeypatch.setattr(extractors, "vision_extract", _multi_page_vision)
    res_vis = (await _upload(client, "scanned_bundle.pdf", b"%PDF-1.7 fake")).json()
    assert res_vis["parser_used"] == "vision" and len(res_vis["rows"]) == 2
    assert (res_vis["rows"][0]["source_name"], res_vis["rows"][0]["amount"]) == (
        "Softchoice",
        "1405.71",
    )
    assert (
        res_vis["rows"][1]["document_type"],
        res_vis["rows"][1]["source_name"],
        res_vis["rows"][1]["amount"],
    ) == ("deposit", "CRA / Government", "245.50")


@pytest.mark.asyncio
async def test_source_aliases_persist_on_commit_and_resolve_on_reparse(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    from PIL import Image

    buf = io.BytesIO()
    Image.new("RGB", (120, 80), "white").save(buf, format="PNG")
    png_bytes = buf.getvalue()

    monkeypatch.setattr(extractors, "vision_available", lambda: True)

    async def _corp_cheque(_images: list, **_kw: object) -> dict:
        return {
            "document_type": "cheque",
            "source_name": "5024721 ONTARIO LIMITED",
            "paid_on": "2026-11-22",
            "numeric_amount": "611.86",
            "written_amount": "Six hundred eleven 86/100",
        }

    monkeypatch.setattr(extractors, "vision_extract", _corp_cheque)

    # First parse sees raw corporate name
    p1 = (await _upload(client, "cheque1.png", png_bytes)).json()
    assert p1["rows"][0]["source_name"] == "5024721 ONTARIO LIMITED"
    assert p1["rows"][0]["raw_source_name"] == "5024721 ONTARIO LIMITED"

    # User renames source_name -> "Kung Fu Tea" during import review and commits
    imp = await client.post(
        "/api/paycheques/import",
        json={
            "parse_log_id": p1["parse_log_id"],
            "auto_create_sources": True,
            "rows": [
                {
                    **p1["rows"][0],
                    "source_name": "Kung Fu Tea",
                }
            ],
        },
    )
    assert imp.status_code == 200 and imp.json()["imported_count"] == 1
    assert imp.json()["created_sources"] == 0

    # Subsequent parse of the same numbered corp automatically resolves to "Kung Fu Tea"
    p2 = (await _upload(client, "cheque2.png", png_bytes)).json()
    assert p2["rows"][0]["source_name"] == "Kung Fu Tea"
    assert p2["rows"][0]["raw_source_name"] == "5024721 ONTARIO LIMITED"

    # Even direct /import with raw alias resolves to existing Kung Fu Tea without creating a source
    imp2 = await client.post(
        "/api/paycheques/import",
        json={
            "auto_create_sources": True,
            "rows": [
                {
                    "source_name": "5024721 ONTARIO LIMITED",
                    "paid_on": "2026-11-29",
                    "amount": "520.00",
                }
            ],
        },
    )
    assert imp2.status_code == 200 and imp2.json()["imported_count"] == 1
    assert imp2.json()["created_sources"] == 0


@pytest.mark.asyncio
async def test_deposit_mode_etransfer_cra_and_vision(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    from PIL import Image

    buf = io.BytesIO()
    Image.new("RGB", (120, 80), "white").save(buf, format="PNG")
    png_bytes = buf.getvalue()

    # 1. Interac e-Transfer screenshot via OCR text
    monkeypatch.setattr(extractors, "vision_available", lambda: False)
    etransfer_ocr = (
        "Interac e-Transfer\n"
        "Money Received\n"
        "Sent From: Acme Client\n"
        "Date: Nov 20, 2026\n"
        "Amount: $425.00\n"
    )
    monkeypatch.setattr(extractors, "ocr_text", lambda _c, _m, **_kw: (etransfer_ocr, 0.94))
    res_et = (await _upload(client, "etransfer.png", png_bytes)).json()
    [r_et] = res_et["rows"]
    assert r_et["document_type"] == "deposit"
    assert (r_et["source_name"], r_et["paid_on"], r_et["amount"]) == (
        "Acme Client",
        "2026-11-20",
        "425.00",
    )
    assert r_et["gross"] is None and r_et["tax"] is None and r_et["deductions"] is None
    assert r_et["hours"] is None and r_et["warnings"] == []

    # 2. CRA benefit notice via PDF text
    cra_text = (
        "Canada Revenue Agency\n"
        "GST/HST credit notice\n"
        "Issued: 2026-10-05\n"
        "Benefit Amount: $245.50\n"
    )
    monkeypatch.setattr(extractors, "pdf_extract", lambda _c: (cra_text, []))
    res_cra = (await _upload(client, "cra_notice.pdf", b"%PDF-1.7 fake")).json()
    [r_cra] = res_cra["rows"]
    assert res_cra["parser_used"] == "pdf_text" and r_cra["document_type"] == "deposit"
    assert (r_cra["source_name"], r_cra["paid_on"], r_cra["amount"]) == (
        "CRA / Government",
        "2026-10-05",
        "245.50",
    )
    assert r_cra["warnings"] == []

    # 3. Vision AI deposit mode forces net-only even if spurious fields returned
    monkeypatch.setattr(extractors, "vision_available", lambda: True)

    async def _deposit_vision(_images: list, **_kw: object) -> dict:
        return {
            "document_type": "deposit",
            "source_name": "Acme Client",
            "paid_on": "2026-11-21",
            "numeric_amount": "310.00",
            "gross": "999.00",
            "tax": "100.00",
            "hours": 10,
        }

    monkeypatch.setattr(extractors, "vision_extract", _deposit_vision)
    res_vis = (await _upload(client, "bank_deposit.png", png_bytes)).json()
    [r_vis] = res_vis["rows"]
    assert r_vis["document_type"] == "deposit" and r_vis["amount"] == "310.00"
    assert r_vis["gross"] is None and r_vis["tax"] is None and r_vis["hours"] is None


@pytest.mark.asyncio
async def test_excel_multisheet_banners_totals_multicolumn_and_serial_dates(
    client: AsyncClient,
) -> None:
    # 1. Multi-sheet .xlsx: banner row, multi-column tax/deductions, Total footer,
    #    zero gross cell, worksheet-tab fallback, and Excel serial dates
    wb = openpyxl.Workbook()
    ws1 = wb.active
    ws1.title = "Overview"
    ws1.append(["2026 Pay Tracker"])
    ws1.append([])
    ws1.append(
        [
            "Pay Date *",
            "Employer",
            "Gross (CAD)",
            "Federal Tax",
            "Provincial Tax",
            "CPP",
            "EI",
            "Net Pay ($)",
            "Memo",
        ]
    )
    ws1.append(["2026-11-01", "Softchoice", 2000, 220, 130, 100, 50, 1500, "Regular"])
    ws1.append(["2026-11-15", "Softchoice", 0, 0, 0, 0, 0, 500, "Bonus"])
    ws1.append(["Total", "", 2000, 220, 130, 100, 50, 2000, ""])

    ws2 = wb.create_sheet("Kung Fu Tea")
    ws2.append(["Date", "Take-Home", "Notes"])
    ws2.append([46340, 611.86, "Shift"])  # 46340 -> 2026-11-14 in Excel 1900 date system

    ws3 = wb.create_sheet("Notes")
    ws3.append(["Just personal notes"])

    buf = io.BytesIO()
    wb.save(buf)
    xlsx_res = (await _upload(client, "pay_tracker.xlsx", buf.getvalue())).json()
    assert xlsx_res["parser_used"] == "tabular"
    assert len(xlsx_res["rows"]) == 3
    r1, r2, r3 = xlsx_res["rows"]
    assert (
        r1["source_name"],
        r1["paid_on"],
        r1["gross"],
        r1["tax"],
        r1["deductions"],
        r1["amount"],
    ) == (
        "Softchoice",
        "2026-11-01",
        "2000.00",
        "350.00",
        "150.00",
        "1500.00",
    )
    assert r1["warnings"] == []
    assert (r2["source_name"], r2["amount"], r2["gross"], r2["warnings"]) == (
        "Softchoice",
        "500.00",
        None,
        [],
    )
    assert (r3["source_name"], r3["paid_on"], r3["amount"], r3["note"], r3["warnings"]) == (
        "Kung Fu Tea",
        "2026-11-14",
        "611.86",
        "Shift",
        [],
    )

    # 2. Headerless Excel sheet + mid-sheet section banner
    wb2 = openpyxl.Workbook()
    ws_hl = wb2.active
    ws_hl.title = "Data"
    ws_hl.append(["2026-10-01", 450.25, "Kung Fu Tea", "First shift"])
    ws_hl.append(["2026-10-15", 480.00, "Kung Fu Tea", "Second shift"])
    buf2 = io.BytesIO()
    wb2.save(buf2)
    hl_res = (await _upload(client, "headerless.xlsx", buf2.getvalue())).json()
    assert len(hl_res["rows"]) == 2
    assert (
        hl_res["rows"][0]["paid_on"],
        hl_res["rows"][0]["amount"],
        hl_res["rows"][0]["source_name"],
    ) == (
        "2026-10-01",
        "450.25",
        "Kung Fu Tea",
    )

    # 3. Semicolon CSV, UTF-16 BOM Excel CSV, and HTML-table .xls bank export
    semi_csv = "Pay Date;Net Pay;Source\n2026-11-05;700.00;Kung Fu Tea\n"
    semi_res = (await _upload(client, "semi.csv", semi_csv.encode("utf-8"))).json()
    assert semi_res["rows"][0]["amount"] == "700.00"

    utf16_tsv = "Date\tAmount\tEmployer\n2026-11-06\t800.00\tSoftchoice\n".encode("utf-16")
    u16_res = (await _upload(client, "excel_unicode.csv", utf16_tsv)).json()
    assert (u16_res["rows"][0]["paid_on"], u16_res["rows"][0]["source_name"]) == (
        "2026-11-06",
        "Softchoice",
    )

    html_xls = (
        "<html><body><table>"
        "<tr><th>Posting Date</th><th>Credit</th><th>Description</th></tr>"
        "<tr><td>2026-11-07</td><td>$925.50</td><td>Direct deposit</td></tr>"
        "</table></body></html>"
    )
    xls_res = (await _upload(client, "bank_export.xls", html_xls.encode("utf-8"))).json()
    assert (
        xls_res["rows"][0]["paid_on"],
        xls_res["rows"][0]["amount"],
        xls_res["rows"][0]["note"],
    ) == (
        "2026-11-07",
        "925.50",
        "Direct deposit",
    )


@pytest.mark.asyncio
async def test_user_salary_split_month_date_forward_fill_and_sections(
    client: AsyncClient,
) -> None:
    from src.paycheques.utils import parse_cents

    salary_csv = "\n".join(
        [
            "Kung Fu Tea Salary 2025,,,",
            "Month,Date,Salary,Monthly Total",
            "4,11,545.25,995.44",
            ",25,450.19,",
            "5,09,425.39,1061.54",
            ",23,636.15,",
            "6,06,570.04,1394.1",
            ",20,712.06,",
            ",30,112,",
            "7,04,508.05,1206.79",
            ",18,698.74,",
            "8,01,691.63,1773.8600000000001",
            ",15,586.57,",
            ",29,495.66,",
            "9,12,724.34,1112.54",
            ",26,388.2,",
            "10,10,458.47,957.01",
            ",24,498.54,",
            "11,07,504.17,1095.74",
            ",21,591.57,",
            "12,05,578.88,1212.73",
            ",19,633.85,",
            "Total,,,10809.75",
            "Kung Fu Tea Salary 2026,,,",
            "Month,Date,Salary,Monthly Total",
            "1,02,464.75,1402.73",
            ",16,608.55,",
            ",30,329.43,",
            "2,13,481.67,1167.97",
            ",15,230,",
            ",27,456.3,",
            "3,13,692.76,1153.29",
            ",27,460.53,",
            "4,10,443.62,781.5",
            ",24,337.88,",
            "5,13,667.75,1124.05",
            ",24,456.3,",
            "6,07,621.23,1077.53",
            ",19,456.3,",
            "7,02,604.32,1329.1",
            ",17,724.78,",
            "8,4,700.04,1410.98",
            ",17,710.94,",
            "9,2,604.32,1009.8700000000001",
            ",14,405.55,",
            "10,15,554.36,1174.18",
            ",28,619.82,",
            "11,9,413.46,413.46",
            ",,,",
            ",,,0",
            ",,,",
            "Total,,,12044.66",
            "Softchoice Winter 2025 Co-op Term,,,",
            "Month,Date,Salary,Monthly Total",
            "9,15,1402.99,2936.6800000000003",
            ",29,1533.69,",
            "10,15,1533.69,3067.38",
            ",31,1533.69,",
            "11,14,1533.69,3067.38",
            ",28,1533.69,",
            "12,15,1533.69,2188.1800000000003",
            ",31,654.49,",
            "Total,,,11259.620000000003",
            "Softchoice Winter 2025 Co-op Term,,,",
            "Month,Date,Salary,Monthly Total",
            "5,15,1427.43,2963.8500000000004",
            ",29,1536.42,",
            "6,13,1536.42,3072.84",
            ",30,1536.42,",
            "7,15,1536.42,3072.84",
            ",30,1536.42,",
            "8,15,1536.42,2942.13",
            ",31,1405.71,",
            "Total,,,12051.66",
            "Tax Turn 2025,,,,",
            "Month,Date,Type,Amount,Sum",
            "4,8,Income Tax,1262.09,1262.09",
            "5,8,Ontario trillium benefit,920.71,920.71",
            "6,5,GST/HST credit,944.75,1790.75",
            ",10,Ontario trillium benefit,846,",
            "Total,,,,3973.55",
        ]
    )

    res = (await _upload(client, "salary.csv", salary_csv.encode("utf-8"))).json()
    assert res["parser_used"] == "tabular"
    rows = res["rows"]
    assert len(rows) == 63
    assert all(r["warnings"] == [] for r in rows)
    assert len(res["sheets"]) == 5
    assert res["sheets"][0]["inferred_mapping"]["month"] == 0
    assert res["sheets"][0]["inferred_mapping"]["day"] == 1
    assert res["sheets"][0]["inferred_mapping"]["amount"] == 2
    assert res["sheets"][4]["default_source"] == "CRA / Government"

    def sum_cents(source: str, year: str) -> int:
        return sum(
            parse_cents(r["amount"], "Amount")
            for r in rows
            if r["source_name"] == source and r["paid_on"].startswith(year)
        )

    assert sum_cents("Kung Fu Tea", "2025") == 1080975
    assert sum_cents("Kung Fu Tea", "2026") == 1204466
    assert sum_cents("Softchoice", "2025") == 1125962
    assert sum_cents("Softchoice", "2026") == 1205166
    assert sum_cents("CRA / Government", "2025") == 397355


@pytest.mark.asyncio
async def test_auth_register_login_me_profile_and_logout(
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as anon:
        # Unauthenticated requests to protected routes return 401
        for method, url in (
            ("GET", "/api/auth/me"),
            ("GET", "/api/state"),
            ("GET", "/api/sources"),
            ("GET", "/api/paycheques"),
            ("GET", "/api/allocations"),
            ("GET", "/api/export.csv"),
        ):
            r = await anon.request(method, url)
            assert r.status_code == 401
            assert r.json()["error"] == "Authentication required."

        # Register a new user
        reg = await anon.post(
            "/api/auth/register",
            json={
                "name": "Alice Smith",
                "email": "Alice@Example.com",
                "password": "securepassword123",
            },
        )
        assert reg.status_code == 201
        reg_body = reg.json()
        assert reg_body["user"]["email"] == "alice@example.com"
        assert reg_body["user"]["name"] == "Alice Smith"
        assert reg_body["token"]
        assert "payday_session" in anon.cookies

        # Duplicate email rejected (case-insensitive)
        dup = await anon.post(
            "/api/auth/register",
            json={
                "name": "Alice 2",
                "email": "alice@example.com",
                "password": "securepassword123",
            },
        )
        assert dup.status_code == 409

        # Wrong password rejected
        bad_login = await anon.post(
            "/api/auth/login",
            json={"email": "alice@example.com", "password": "wrongpassword"},
        )
        assert bad_login.status_code == 401

        # Authenticated /me via cookie
        me = await anon.get("/api/auth/me")
        assert me.status_code == 200
        assert me.json()["email"] == "alice@example.com"
        old_token = reg_body["token"]

        # Wrong current password rejected
        bad_upd = await anon.put(
            "/api/auth/profile",
            json={
                "name": "Alice Updated",
                "current_password": "wrongpassword",
                "new_password": "newpassword456",
            },
        )
        assert bad_upd.status_code == 400

        # Update profile name + password rotates token and invalidates prior sessions
        upd = await anon.put(
            "/api/auth/profile",
            json={
                "name": "Alice Updated",
                "current_password": "securepassword123",
                "new_password": "newpassword456",
            },
        )
        assert upd.status_code == 200
        upd_body = upd.json()
        assert upd_body["user"]["name"] == "Alice Updated"
        assert upd_body["token"] != old_token

        async with AsyncClient(
            transport=transport,
            base_url="http://test",
            headers={"Authorization": f"Bearer {old_token}"},
        ) as stale_client:
            assert (await stale_client.get("/api/auth/me")).status_code == 401

        # Logout clears cookie
        out = await anon.post("/api/auth/logout")
        assert out.status_code == 200
        assert (await anon.get("/api/auth/me")).status_code == 401

        # New password works for login
        relogin = await anon.post(
            "/api/auth/login",
            json={"email": "alice@example.com", "password": "newpassword456"},
        )
        assert relogin.status_code == 200
        assert relogin.json()["user"]["name"] == "Alice Updated"


@pytest.mark.asyncio
async def test_auth_security_guards(
    db_session_factory: async_sessionmaker[AsyncSession],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    async with db_session_factory() as session:
        user = await session.get(User, 1)
        assert user is not None

    expired_token = create_access_token(user.id, user.email, user.password_hash, ttl_seconds=-1)
    valid_token = create_access_token(user.id, user.email, user.password_hash)
    tampered_token = valid_token[:-2] + ("A" if valid_token[-2] != "A" else "B") + valid_token[-1]
    missing_user_token = create_access_token(999999, "ghost@example.com", user.password_hash)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        for bad_token in (expired_token, tampered_token, "not-a-jwt", missing_user_token):
            resp = await client.get(
                "/api/auth/me",
                headers={"Authorization": f"Bearer {bad_token}"},
            )
            assert resp.status_code == 401

        # Untrusted Origin does not receive Access-Control-Allow-Origin
        cors_resp = await client.get("/api/health", headers={"Origin": "https://evil.example"})
        assert cors_resp.status_code == 200
        assert cors_resp.headers.get("access-control-allow-origin") != "https://evil.example"

        # Demo login disabled by default
        assert (await client.post("/api/auth/demo")).status_code == 404

        monkeypatch.setattr(settings, "ENABLE_DEMO_LOGIN", True)
        monkeypatch.setattr(settings, "ENVIRONMENT", "local")
        demo_ok = await client.post("/api/auth/demo")
        assert demo_ok.status_code == 200
        assert demo_ok.json()["user"]["email"] == user.email
        assert demo_ok.json()["user"]["is_demo"] is True

        demo_token = demo_ok.json()["token"]
        demo_headers = {"Authorization": f"Bearer {demo_token}"}
        demo_upd = await client.put(
            "/api/auth/profile",
            json={"name": "Hijacked"},
            headers=demo_headers,
        )
        assert demo_upd.status_code == 403
        assert demo_upd.json()["error"] == "The demo account can't be changed."

        demo_logout_all = await client.post("/api/auth/logout-all", headers=demo_headers)
        assert demo_logout_all.status_code == 403
        assert demo_logout_all.json()["error"] == "The demo account can't be changed."

        monkeypatch.setattr(settings, "ENVIRONMENT", "production")
        assert (await client.post("/api/auth/demo")).status_code == 404

    with pytest.raises(RuntimeError):
        AppConfig(ENVIRONMENT="production").validate_security_config()
    with pytest.raises(RuntimeError):
        AppConfig(ENVIRONMENT="production", AUTH_SECRET_KEY="x" * 32).validate_security_config()
    AppConfig(
        ENVIRONMENT="production",
        AUTH_SECRET_KEY="x" * 32,
        DATABASE_URL="postgresql+asyncpg://u:p@db:5432/payday",
    ).validate_security_config()


@pytest.mark.asyncio
async def test_multi_user_tenant_isolation(
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    transport = ASGITransport(app=app)
    async with (
        AsyncClient(transport=transport, base_url="http://test") as client_a,
        AsyncClient(transport=transport, base_url="http://test") as client_b,
    ):
        reg_a = await client_a.post(
            "/api/auth/register",
            json={"name": "User A", "email": "usera@example.com", "password": "password123"},
        )
        reg_b = await client_b.post(
            "/api/auth/register",
            json={"name": "User B", "email": "userb@example.com", "password": "password123"},
        )
        assert reg_a.status_code == 201
        assert reg_b.status_code == 201

        # Both users start completely empty (not seeing Demo User's 63 paycheques)
        state_a = (await client_a.get("/api/state")).json()
        assert state_a["sources"] == []
        assert state_a["paycheques"] == []
        assert state_a["settings"] == {}
        assert state_a["allocations"] == []

        # Both users can create a source with the exact same name ("Softchoice")
        src_a = await client_a.post(
            "/api/sources",
            json={"name": "Softchoice", "kind": "job", "color": "#0d7480"},
        )
        src_b = await client_b.post(
            "/api/sources",
            json={"name": "Softchoice", "kind": "job", "color": "#2563eb"},
        )
        assert src_a.status_code == 201
        assert src_b.status_code == 201
        src_a_id = src_a.json()["id"]
        src_b_id = src_b.json()["id"]

        # User A creates a paycheque, goal, allocation preset, and CSV import + alias
        pay_a = await client_a.post(
            "/api/paycheques",
            json={"source_id": src_a_id, "paid_on": "2026-05-01", "amount": "2000.00"},
        )
        assert pay_a.status_code == 201
        pay_a_id = pay_a.json()["id"]

        await client_a.put("/api/settings", json={"goal": "90000"})
        await client_a.post("/api/allocations/presets", json={"preset": "50-30-20"})
        imp_a = await client_a.post(
            "/api/paycheques/import",
            json={
                "rows": [
                    {
                        "source_name": "Softchoice",
                        "raw_source_name": "SOFTCHOICE CORP",
                        "paid_on": "2026-05-15",
                        "amount": "2100.00",
                    }
                ],
                "auto_create_sources": False,
            },
        )
        assert imp_a.status_code == 200
        assert imp_a.json()["imported_count"] == 1
        # Regular USER accounts are forbidden from viewing telemetry logs
        assert (await client_a.get("/api/paycheques/import-logs")).status_code == 403

        # User B creates their own paycheque, goal, and preset — neither overwrites nor sees User A
        pay_b = await client_b.post(
            "/api/paycheques",
            json={"source_id": src_b_id, "paid_on": "2026-06-01", "amount": "3500.00"},
        )
        assert pay_b.status_code == 201
        await client_b.put("/api/settings", json={"goal": "120000"})
        await client_b.post("/api/allocations/presets", json={"preset": "student-coop"})

        state_a_after = (await client_a.get("/api/state")).json()
        state_b_after = (await client_b.get("/api/state")).json()
        assert len(state_a_after["paycheques"]) == 2
        assert len(state_b_after["paycheques"]) == 1
        assert state_a_after["settings"]["goal_cents"] == "9000000"
        assert state_b_after["settings"]["goal_cents"] == "12000000"
        assert len(state_a_after["allocations"]) == 3
        assert len(state_b_after["allocations"]) == 4

        # CSV export is scoped per user and regular USERs cannot inspect import logs
        assert "3500.00" not in (await client_a.get("/api/export.csv")).text
        assert "2000.00" not in (await client_b.get("/api/export.csv")).text
        assert (await client_b.get("/api/paycheques/import-logs")).status_code == 403

        # Cross-tenant access by ID is blocked with 404 / 409
        assert (
            await client_b.put(
                f"/api/sources/{src_a_id}",
                json={"name": "Hijack", "kind": "job", "color": "#0d7480"},
            )
        ).status_code == 404
        assert (await client_b.delete(f"/api/sources/{src_a_id}")).status_code == 404
        assert (await client_b.delete(f"/api/paycheques/{pay_a_id}")).status_code == 404
        assert (
            await client_b.post(
                "/api/paycheques",
                json={"source_id": src_a_id, "paid_on": "2026-06-15", "amount": "500.00"},
            )
        ).status_code == 409
        alloc_a_id = state_a_after["allocations"][0]["id"]
        assert (await client_b.delete(f"/api/allocations/{alloc_a_id}")).status_code == 404


@pytest.mark.asyncio
async def test_postgres_constraints_case_insensitivity_and_bigint(
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    transport = ASGITransport(app=app)
    async with (
        AsyncClient(transport=transport, base_url="http://test") as client_a,
        AsyncClient(transport=transport, base_url="http://test") as client_b,
    ):
        reg1 = await client_a.post(
            "/api/auth/register",
            json={"name": "Case User", "email": "CaseTest@Example.com", "password": "password123"},
        )
        assert reg1.status_code == 201
        user_a_id = reg1.json()["user"]["id"]

        # Case-insensitive email uniqueness
        reg_dup = await client_a.post(
            "/api/auth/register",
            json={"name": "Dup User", "email": "casetest@example.com", "password": "password123"},
        )
        assert reg_dup.status_code == 409

        reg2 = await client_b.post(
            "/api/auth/register",
            json={
                "name": "Other User",
                "email": "othercase@example.com",
                "password": "password123",
            },
        )
        assert reg2.status_code == 201
        user_b_id = reg2.json()["user"]["id"]

        # Case-insensitive source name uniqueness per user, allowed across users
        s1 = await client_a.post(
            "/api/sources",
            json={"name": "Acme Payroll", "kind": "job", "color": "#0d7480"},
        )
        assert s1.status_code == 201
        source_a_id = s1.json()["id"]

        s1_dup = await client_a.post(
            "/api/sources",
            json={"name": "ACME PAYROLL", "kind": "job", "color": "#0d7480"},
        )
        assert s1_dup.status_code == 409

        s2 = await client_b.post(
            "/api/sources",
            json={"name": "acme payroll", "kind": "job", "color": "#2563eb"},
        )
        assert s2.status_code == 201
        source_b_id = s2.json()["id"]

        # Case-insensitive allocation bucket uniqueness per user
        a1 = await client_a.post(
            "/api/allocations",
            json={
                "name": "Emergency Fund",
                "category": "savings",
                "percentage": 20,
                "color": "#0d7480",
            },
        )
        assert a1.status_code == 201
        a1_dup = await client_a.post(
            "/api/allocations",
            json={
                "name": "emergency fund",
                "category": "savings",
                "percentage": 10,
                "color": "#0d7480",
            },
        )
        assert a1_dup.status_code == 409

        # BIGINT money storage above 32-bit INT4 max (2_147_483_647)
        async with db_session_factory() as session:
            big_paycheque = Paycheque(
                user_id=user_a_id,
                source_id=source_a_id,
                paid_on="2026-11-15",
                amount_cents=2_500_000_000,
                gross_cents=3_000_000_000,
                note="Bigint test",
            )
            session.add(big_paycheque)
            await session.commit()

        listed = (await client_a.get("/api/paycheques")).json()
        assert any(
            row["amount_cents"] == 2_500_000_000 and row["gross_cents"] == 3_000_000_000
            for row in listed
        )

    # DB-level partial unique index, alias lower() uniqueness, and CHECK constraints
    async with db_session_factory() as session:
        session.add(SourceAlias(user_id=user_a_id, raw_name="ACME CORP", source_id=source_a_id))
        session.add(SourceAlias(user_id=user_b_id, raw_name="acme corp", source_id=source_b_id))
        await session.commit()

        session.add(SourceAlias(user_id=user_a_id, raw_name="acme corp", source_id=source_a_id))
        with pytest.raises(IntegrityError):
            await session.commit()
        await session.rollback()

        # Multiple NULL import_hash rows succeed
        session.add_all(
            [
                Paycheque(
                    user_id=user_a_id,
                    source_id=source_a_id,
                    paid_on="2026-11-01",
                    amount_cents=10000,
                    import_hash=None,
                ),
                Paycheque(
                    user_id=user_a_id,
                    source_id=source_a_id,
                    paid_on="2026-11-02",
                    amount_cents=10000,
                    import_hash=None,
                ),
            ]
        )
        await session.commit()

        # Duplicate non-NULL import_hash rejected by partial unique index
        dup_hash = "a" * 64
        session.add(
            Paycheque(
                user_id=user_a_id,
                source_id=source_a_id,
                paid_on="2026-11-03",
                amount_cents=10000,
                import_hash=dup_hash,
            )
        )
        await session.commit()
        session.add(
            Paycheque(
                user_id=user_a_id,
                source_id=source_a_id,
                paid_on="2026-11-04",
                amount_cents=10000,
                import_hash=dup_hash,
            )
        )
        with pytest.raises(IntegrityError):
            await session.commit()
        await session.rollback()

        # CHECK constraints reject bad paid_on (PostgreSQL regex) and bad hex color
        if _IS_PG_TEST:
            session.add(
                Paycheque(
                    user_id=user_a_id,
                    source_id=source_a_id,
                    paid_on="not-a-date",
                    amount_cents=10000,
                )
            )
            with pytest.raises(IntegrityError):
                await session.commit()
            await session.rollback()

        session.add(
            AllocationRule(
                user_id=user_a_id,
                name="Bad Color",
                category="savings",
                weight_bps=500,
                color="blue",
                sort_order=1,
                active=1,
            )
        )
        with pytest.raises(IntegrityError):
            await session.commit()
        await session.rollback()


@pytest.mark.asyncio
async def test_concurrent_allocation_cap(
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    if not _IS_PG_TEST:
        pytest.skip("Concurrent FOR UPDATE row-lock serialization is PostgreSQL-specific")
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as anon:
        reg = await anon.post(
            "/api/auth/register",
            json={"name": "Race User", "email": "race@example.com", "password": "password123"},
        )
        assert reg.status_code == 201
        token = reg.json()["token"]

    async with (
        AsyncClient(
            transport=transport,
            base_url="http://test",
            headers={"Authorization": f"Bearer {token}"},
        ) as c1,
        AsyncClient(
            transport=transport,
            base_url="http://test",
            headers={"Authorization": f"Bearer {token}"},
        ) as c2,
    ):
        r1, r2 = await asyncio.gather(
            c1.post(
                "/api/allocations",
                json={
                    "name": "Bucket One",
                    "category": "savings",
                    "weight_bps": 6000,
                    "color": "#0d7480",
                },
            ),
            c2.post(
                "/api/allocations",
                json={
                    "name": "Bucket Two",
                    "category": "investments",
                    "weight_bps": 6000,
                    "color": "#2563eb",
                },
            ),
        )
        assert sorted([r1.status_code, r2.status_code]) == [201, 400]
        allocs = (await c1.get("/api/allocations")).json()
        assert allocs["total_active_bps"] == 6000


@pytest.mark.asyncio
async def test_migrate_sqlite_to_postgres_and_sequence_sync(
    tmp_path: Path,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    import sqlite3

    sqlite_file = tmp_path / "source.db"
    conn = sqlite3.connect(sqlite_file)
    conn.executescript(
        """
        CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT NOT NULL,
            name TEXT NOT NULL,
            password_hash TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE TABLE sources (
            id INTEGER PRIMARY KEY,
            user_id INTEGER NOT NULL,
            name TEXT NOT NULL,
            kind TEXT NOT NULL,
            color TEXT NOT NULL,
            archived INTEGER NOT NULL,
            is_tax_withheld INTEGER NOT NULL,
            tax_reserve_bps INTEGER NOT NULL,
            pay_schedule TEXT NOT NULL
        );
        CREATE TABLE source_aliases (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            raw_name TEXT NOT NULL,
            source_id INTEGER NOT NULL
        );
        CREATE TABLE paycheques (
            id INTEGER PRIMARY KEY,
            user_id INTEGER NOT NULL,
            source_id INTEGER NOT NULL,
            paid_on TEXT NOT NULL,
            amount_cents INTEGER NOT NULL,
            gross_cents INTEGER,
            reimbursement_cents INTEGER,
            tax_cents INTEGER,
            deductions_cents INTEGER,
            hours REAL,
            note TEXT NOT NULL,
            import_hash TEXT,
            import_log_id INTEGER
        );
        CREATE TABLE settings (
            user_id INTEGER NOT NULL,
            key TEXT NOT NULL,
            value TEXT NOT NULL,
            PRIMARY KEY (user_id, key)
        );
        CREATE TABLE allocation_rules (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            weight_bps INTEGER,
            fixed_cents INTEGER,
            source_id INTEGER,
            color TEXT NOT NULL,
            sort_order INTEGER NOT NULL,
            active INTEGER NOT NULL
        );
        CREATE TABLE paycheque_splits (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            paycheque_id INTEGER NOT NULL,
            kind TEXT NOT NULL,
            rule_id INTEGER,
            label TEXT NOT NULL,
            category TEXT,
            color TEXT NOT NULL,
            weight_bps INTEGER,
            amount_cents INTEGER NOT NULL,
            sort_order INTEGER NOT NULL,
            completed_at TEXT
        );
        CREATE TABLE password_reset_tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            token_hash TEXT NOT NULL,
            expires_at TEXT NOT NULL,
            used_at TEXT,
            created_at TEXT NOT NULL
        );
        CREATE TABLE import_pipeline_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            created_at TEXT NOT NULL,
            stage TEXT NOT NULL,
            status TEXT NOT NULL,
            parse_log_id INTEGER,
            filename TEXT,
            file_size_bytes INTEGER,
            file_sha256 TEXT,
            detected_mime TEXT,
            ocr_runtime TEXT,
            vision_model TEXT,
            parser_used TEXT,
            used_llm_fallback INTEGER NOT NULL,
            duration_ms INTEGER NOT NULL,
            row_count INTEGER NOT NULL,
            warning_count INTEGER NOT NULL,
            error_message TEXT,
            steps_json TEXT NOT NULL,
            response_json TEXT
        );
        """
    )
    conn.execute(
        "INSERT INTO users (id, email, name, password_hash, created_at) "
        "VALUES (10, '  Migrated@Example.com ', 'Migrated User', 'scrypt$abc', "
        "'2026-12-01T00:00:00')"
    )
    conn.execute(
        "INSERT INTO sources VALUES (5, 10, 'Employer X', 'job', '#0d7480', 0, 1, 0, 'biweekly')"
    )
    conn.execute("INSERT INTO source_aliases VALUES (3, 10, 'EMPLOYER X INC', 5)")
    conn.execute(
        "INSERT INTO paycheques VALUES "
        "(20, 10, 5, '2026-11-15', 165000, 200000, 15000, 35000, 15000, 80.0, 'Stub', 'hash123', 1)"
    )
    conn.execute("INSERT INTO settings VALUES (10, 'goal_cents', '8000000')")
    conn.execute(
        "INSERT INTO allocation_rules VALUES "
        "(7, 10, 'Core', 'essentials', 5000, NULL, NULL, '#2563eb', 1, 1)"
    )
    conn.execute(
        "INSERT INTO allocation_rules VALUES "
        "(8, 10, 'Rent', 'essentials', NULL, 50000, 5, '#0d9488', 2, 1)"
    )
    conn.execute(
        "INSERT INTO paycheque_splits VALUES "
        "(11, 10, 20, 'bucket', 7, 'Core', 'essentials', '#2563eb', 5000, 82500, 1, NULL)"
    )
    conn.execute(
        "INSERT INTO password_reset_tokens VALUES "
        "(4, 10, 'tokhash', '2026-12-11T00:00:00+00:00', NULL, '2026-12-10T23:30:00+00:00')"
    )
    # Out-of-order self-FK: row id=1 references parse_log_id=2
    conn.execute(
        "INSERT INTO import_pipeline_logs VALUES "
        "(1, 10, '2026-12-01T00:01:00', 'import', 'ok', 2, NULL, NULL, NULL, NULL, NULL, NULL, "
        "NULL, 0, 12, 1, 0, NULL, '[]', NULL)"
    )
    conn.execute(
        "INSERT INTO import_pipeline_logs VALUES "
        "(2, 10, '2026-12-01T00:00:30', 'parse', 'ok', NULL, 'stub.pdf', 1024, 'sha', "
        "'application/pdf', 'docker', NULL, 'pdf_text', 0, 50, 1, 0, NULL, '[]', '{}')"
    )
    conn.commit()
    conn.close()

    snap = _read_sqlite_snapshot(sqlite_file)
    assert snap["counts"]["paycheques"] == 1
    assert snap["paycheques_agg"] == (165000, 200000, 35000, 15000, 1)
    assert snap["reimbursement_sum"] == 15000
    assert snap["allocation_fixed_sum"] == 50000
    assert snap["splits_amount_sum"] == 82500
    assert snap["parse_log_id_count"] == 1

    with pytest.raises(ValueError):
        await migrate_sqlite_to_postgres(sqlite_file, "sqlite+aiosqlite:///:memory:")

    if not _IS_PG_TEST:
        return

    summary = await migrate_sqlite_to_postgres(
        sqlite_file, TEST_DATABASE_URL, truncate_target=True
    )
    assert summary["counts"] == {
        "users": 1,
        "user_identities": 0,
        "sources": 1,
        "source_aliases": 1,
        "benchmark_runs": 0,
        "import_pipeline_logs": 2,
        "paycheques": 1,
        "settings": 1,
        "allocation_rules": 2,
        "paycheque_splits": 1,
        "app_settings": 0,
        "audit_logs": 0,
        "password_reset_tokens": 1,
    }
    assert summary["paycheques_agg"] == (165000, 200000, 35000, 15000, 1)
    assert summary["reimbursement_sum"] == 15000
    assert summary["allocation_weight_sum"] == 5000
    assert summary["allocation_fixed_sum"] == 50000
    assert summary["splits_amount_sum"] == 82500
    assert summary["parse_log_id_count"] == 1

    # Re-running without --truncate-target must refuse to overwrite
    with pytest.raises(RuntimeError, match="not empty"):
        await migrate_sqlite_to_postgres(sqlite_file, TEST_DATABASE_URL)

    # Next registration must advance sequence past id=10 without 23505 collision
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as anon:
        reg = await anon.post(
            "/api/auth/register",
            json={
                "name": "Post Migration",
                "email": "post@example.com",
                "password": "password123",
            },
        )
        assert reg.status_code == 201
        assert reg.json()["user"]["id"] > 10


@pytest.mark.asyncio
async def test_database_url_ssl_and_seed_guard(monkeypatch: pytest.MonkeyPatch) -> None:
    assert (
        normalize_database_url("postgres://u:p@h:5432/db?sslmode=require")
        == "postgresql+asyncpg://u:p@h:5432/db?sslmode=require"
    )
    assert (
        normalize_database_url("postgresql://u:p@h:5432/db")
        == "postgresql+asyncpg://u:p@h:5432/db"
    )

    monkeypatch.setattr(settings, "DB_SSL_MODE", None)
    monkeypatch.setattr(settings, "DB_STATEMENT_CACHE_SIZE", 0)
    clean_url, connect_args = _resolve_pg_engine_args(
        "postgres://u:p@h:5432/db?sslmode=require"
    )
    assert "sslmode" not in clean_url.query
    assert clean_url.drivername == "postgresql+asyncpg"
    assert connect_args["ssl"] == "require"
    assert connect_args["statement_cache_size"] == 0

    monkeypatch.setattr(settings, "DB_SSL_MODE", "verify-full")
    _, verify_args = _resolve_pg_engine_args("postgresql://u:p@h:5432/db?sslmode=disable")
    assert verify_args["ssl"] is True

    monkeypatch.setattr(settings, "DB_SSL_MODE", "disable")
    _, disable_args = _resolve_pg_engine_args("postgresql://u:p@h:5432/db")
    assert disable_args["ssl"] is False

    # build_async_engine accepts ?sslmode=disable + NullPool without asyncpg TypeError
    eng = build_async_engine("sqlite+aiosqlite:///:memory:", poolclass=NullPool)
    await eng.dispose()

    if _IS_PG_TEST:
        pg_eng = build_async_engine(f"{TEST_DATABASE_URL}?sslmode=disable", poolclass=NullPool)
        try:
            async with pg_eng.connect() as conn:
                assert (await conn.execute(text("SELECT 1"))).scalar_one() == 1
        finally:
            await pg_eng.dispose()

    # seed_database must never inject demo data into an existing user with 0 sources
    mem_engine = create_async_engine(
        "sqlite+aiosqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    mem_factory = async_sessionmaker(mem_engine, expire_on_commit=False)
    try:
        async with mem_engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        async with mem_factory() as session:
            session.add(
                User(
                    email="real@example.com",
                    name="Real User",
                    password_hash="scrypt$abc",
                    created_at="2026-12-01T00:00:00",
                )
            )
            await session.commit()
            await seed_database(session)
            src_count = (await session.execute(select(func.count()).select_from(Source))).scalar()
            assert src_count == 0
    finally:
        await mem_engine.dispose()


@pytest.mark.asyncio
async def test_benchmark_batch_scores_files_and_lists_logs_with_their_batch(
    dev_client: AsyncClient,
    db_session_factory: async_sessionmaker[AsyncSession],
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    client = dev_client
    import json

    from PIL import Image
    from pydantic import ValidationError

    from src.benchmarks.schemas import BenchmarkSample
    from src.benchmarks.service import run_benchmark, score_row
    from src.paycheques.schemas import ParsedPaychequeRow

    # Scoring: exact cents, empty == 0.00, source ignores case, unlisted fields aren't scored
    row = ParsedPaychequeRow(source_name="kung fu tea", amount="611.86", tax="12.5", hours=7.0)
    assert score_row(
        row, {"source_name": "Kung Fu Tea", "amount": "611.860", "deductions": "0.00"}
    ) == {}
    assert score_row(row, {"tax": "12.05", "paid_on": "2026-11-20"}) == {
        "tax": {"expected": "12.05", "actual": "12.5"},
        "paid_on": {"expected": "2026-11-20", "actual": None},
    }
    with pytest.raises(ValidationError):
        BenchmarkSample.model_validate({"file": "../secret.pdf", "expected": {}})

    buf = io.BytesIO()
    Image.new("RGB", (200, 100), "white").save(buf, format="PNG")
    (tmp_path / "cheque.png").write_bytes(buf.getvalue())
    (tmp_path / "notes.txt").write_text("not a paystub", encoding="utf-8")
    (tmp_path / "labels.json").write_text(
        json.dumps(
            {
                "samples": [
                    {
                        "file": "cheque.png",
                        "expected": {
                            "source_name": "Kung Fu Tea",
                            "paid_on": "2026-11-20",
                            "amount": "611.86",
                            "gross": None,
                        },
                    },
                    {"file": "notes.txt", "expected": {"amount": "1.00"}},
                ]
            }
        ),
        encoding="utf-8",
    )
    monkeypatch.setattr(extractors, "vision_available", lambda: True)

    async def _vision(_images: list, **_kw: object) -> dict:
        return {
            "document_type": "cheque",
            "source_name": "Kung Fu Tea",
            "paid_on": "2026-11-20",
            "numeric_amount": "611.86",
            "written_amount": "Six hundred eleven 86/100",
        }

    monkeypatch.setattr(extractors, "vision_extract", _vision)

    # The unsupported .txt fails inside the batch (session rollback) without stopping it
    async with db_session_factory() as session:
        run = await run_benchmark(session, 1, tmp_path, label="unit")
    assert (run.status, run.sample_count, run.docs_clean) == ("ok", 2, 1)
    assert (run.field_correct, run.field_total, run.label) == (4, 5, "unit")

    assert [r["id"] for r in (await client.get("/api/benchmarks")).json()] == [run.id]
    detail = (await client.get(f"/api/benchmarks/{run.id}")).json()
    good, bad = detail["results"]
    assert (good["file"], good["parser_used"], good["misses"], good["error"]) == (
        "cheque.png",
        "vision",
        {},
        None,
    )
    assert bad["error"] and bad["misses"] == {"amount": {"expected": "1.00", "actual": None}}

    # Every file's pipeline log is saved, viewable, and listed with its batch id
    log = (await client.get(f"/api/paycheques/import-logs/{good['log_id']}")).json()
    assert (log["filename"], log["parser_used"], log["benchmark_run_id"]) == (
        "cheque.png",
        "vision",
        run.id,
    )
    err_log = (await client.get(f"/api/paycheques/import-logs/{bad['log_id']}")).json()
    assert err_log["status"] == "error"
    listed = {
        e["id"]: e["benchmark_run_id"]
        for e in (await client.get("/api/paycheques/import-logs")).json()
    }
    assert listed[good["log_id"]] == listed[bad["log_id"]] == run.id
    assert (await client.get("/api/benchmarks/999999")).status_code == 404


@pytest.mark.asyncio
async def test_yearly_goals_settings(
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    transport = ASGITransport(app=app)
    cur_year = datetime.now(UTC).year
    async with (
        AsyncClient(transport=transport, base_url="http://test") as client_a,
        AsyncClient(transport=transport, base_url="http://test") as client_b,
    ):
        assert (
            await client_a.post(
                "/api/auth/register",
                json={"name": "Goal A", "email": "goala@example.com", "password": "password123"},
            )
        ).status_code == 201
        assert (
            await client_b.post(
                "/api/auth/register",
                json={"name": "Goal B", "email": "goalb@example.com", "password": "password123"},
            )
        ).status_code == 201

        # Legacy un-yeared goal is retired when batch goals are saved
        assert (await client_a.put("/api/settings", json={"goal": "35000"})).status_code == 200
        assert (await client_a.get("/api/state")).json()["settings"]["goal_cents"] == "3500000"

        batch = await client_a.put(
            "/api/settings",
            json={"goals": {"2025": "40,000", "2026": "60000"}},
        )
        assert batch.status_code == 200
        settings_a = (await client_a.get("/api/state")).json()["settings"]
        assert settings_a["goal_cents:2025"] == "4000000"
        assert settings_a["goal_cents:2026"] == "6000000"
        assert "goal_cents" not in settings_a

        # Single-year update modifies only that year
        upd = await client_a.put("/api/settings", json={"year": 2025, "goal": "45000"})
        assert upd.status_code == 200
        settings_a = (await client_a.get("/api/state")).json()["settings"]
        assert settings_a["goal_cents:2025"] == "4500000"
        assert settings_a["goal_cents:2026"] == "6000000"

        # Single-year clear removes only that year
        clr = await client_a.put("/api/settings", json={"year": 2025, "goal": ""})
        assert clr.status_code == 200
        settings_a = (await client_a.get("/api/state")).json()["settings"]
        assert "goal_cents:2025" not in settings_a
        assert settings_a["goal_cents:2026"] == "6000000"

        # Clearing current year via year+goal also clears legacy goal_cents
        assert (await client_a.put("/api/settings", json={"goal": "35000"})).status_code == 200
        assert (
            await client_a.put("/api/settings", json={"year": cur_year, "goal": ""})
        ).status_code == 200
        settings_a = (await client_a.get("/api/state")).json()["settings"]
        assert f"goal_cents:{cur_year}" not in settings_a
        assert "goal_cents" not in settings_a

        # Validation errors return 400
        bad_payloads = [
            {"year": 1800, "goal": "50000"},
            {"year": 2200, "goal": "50000"},
            {"year": "abc", "goal": "50000"},
            {"year": True, "goal": "50000"},
            {"goals": {"2026": "-100"}},
            {"goals": {"2026": "abc"}},
            {"goals": {"2026": "10000000"}},
            {"goal": "50000", "goals": {"2026": "50000"}},
        ]
        for payload in bad_payloads:
            res = await client_a.put("/api/settings", json=payload)
            assert res.status_code == 400, f"Expected 400 for {payload}, got {res.status_code}"

        # Multi-user isolation: User B's goals stay separate from User A
        assert (
            await client_a.put("/api/settings", json={"year": 2026, "goal": "60000"})
        ).status_code == 200
        assert (
            await client_b.put("/api/settings", json={"goals": {"2026": "80000"}})
        ).status_code == 200
        assert (await client_a.get("/api/state")).json()["settings"]["goal_cents:2026"] == "6000000"
        assert (await client_b.get("/api/state")).json()["settings"]["goal_cents:2026"] == "8000000"


@pytest.mark.asyncio
async def test_seed_demo_user_script(
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    from scripts.seed_demo_user import DEFAULT_EMAIL, seed_demo_user
    from src.auth.constants import DEMO_USER_EMAIL

    showcase_pw = "showcase-test-pass-123"
    async with db_session_factory() as db:
        primary_before = (
            await db.execute(
                select(func.count()).select_from(Paycheque).where(Paycheque.user_id == 1)
            )
        ).scalar_one()

        with pytest.raises(ValueError, match=DEMO_USER_EMAIL):
            await seed_demo_user(db, email=DEMO_USER_EMAIL, password=showcase_pw)

        user, counts = await seed_demo_user(db, password=showcase_pw)
        assert user.id != 1
        assert user.email == DEFAULT_EMAIL
        assert counts["sources"] == 8
        assert counts["aliases"] == 4
        assert counts["allocations"] == 5
        assert counts["benchmark_runs"] == 2
        assert counts["import_logs"] == 14
        assert counts["paycheques"] > 180

        # Idempotent without --reset
        same_user, skipped = await seed_demo_user(db, password=showcase_pw)
        assert same_user.id == user.id
        assert skipped == {"skipped": 1}

        # Clean reset recreates without FK/constraint violations and leaves user 1 untouched
        reset_user, reset_counts = await seed_demo_user(db, password=showcase_pw, reset=True)
        assert reset_user.email == DEFAULT_EMAIL
        assert reset_counts == counts
        primary_after = (
            await db.execute(
                select(func.count()).select_from(Paycheque).where(Paycheque.user_id == 1)
            )
        ).scalar_one()
        assert primary_after == primary_before

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        login = await ac.post(
            "/api/auth/login",
            json={"email": DEFAULT_EMAIL, "password": showcase_pw},
        )
        assert login.status_code == 200
        state = (await ac.get("/api/state")).json()
        assert len(state["sources"]) == 8
        assert sum(1 for s in state["sources"] if s["archived"] == 1) == 3
        assert len(state["paycheques"]) == counts["paycheques"]
        years = {p["paid_on"][:4] for p in state["paycheques"]}
        assert {"2022", "2023", "2024", "2025", "2026"}.issubset(years)
        assert state["settings"]["goal_cents:2022"] == "2200000"
        assert state["settings"]["goal_cents:2023"] == "2600000"
        assert state["settings"]["goal_cents:2026"] == "9200000"
        assert sum(r["weight_bps"] for r in state["allocations"] if r["active"] == 1) == 9500

        assert (await ac.get("/api/allocations")).status_code == 200
        assert (await ac.get("/api/paycheques/import-logs")).status_code == 403
        assert (await ac.get("/api/benchmarks")).status_code == 403

        # Promote user #1 to DEVELOPER to verify system filter inspection
        async with db_session_factory() as session:
            dev_user = await session.get(User, 1)
            assert dev_user is not None
            assert dev_user.role == UserRole.USER.value
            dev_user.role = UserRole.DEVELOPER.value
            await session.commit()
            dev_token = create_access_token(
                dev_user.id,
                dev_user.email,
                dev_user.password_hash,
                token_version=dev_user.token_version,
                role=dev_user.role,
            )
        async with AsyncClient(
            transport=transport,
            base_url="http://test",
            headers={"Authorization": f"Bearer {dev_token}"},
        ) as dev_ac:
            logs = (await dev_ac.get(f"/api/paycheques/import-logs?user_id={user.id}")).json()
            assert len(logs) == 14
            runs = (await dev_ac.get(f"/api/benchmarks?user_id={user.id}")).json()
            assert len(runs) == 2


def _make_rsa_jwk_and_signer(kid: str = "test-kid-1"):
    import base64
    import json

    from cryptography.hazmat.primitives import hashes
    from cryptography.hazmat.primitives.asymmetric import padding, rsa

    private_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    numbers = private_key.public_key().public_numbers()

    def _b64_int(val: int) -> str:
        raw = val.to_bytes((val.bit_length() + 7) // 8, "big")
        return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")

    jwk = {
        "kty": "RSA",
        "kid": kid,
        "alg": "RS256",
        "use": "sig",
        "n": _b64_int(numbers.n),
        "e": _b64_int(numbers.e),
    }

    def _sign_id_token(claims: dict[str, object]) -> str:
        def _b64(data: bytes) -> str:
            return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")

        header_b64 = _b64(
            json.dumps({"alg": "RS256", "kid": kid, "typ": "JWT"}, separators=(",", ":")).encode()
        )
        payload_b64 = _b64(json.dumps(claims, separators=(",", ":")).encode())
        signing_input = f"{header_b64}.{payload_b64}".encode("ascii")
        sig = private_key.sign(signing_input, padding.PKCS1v15(), hashes.SHA256())
        return f"{header_b64}.{payload_b64}.{_b64(sig)}"

    return jwk, _sign_id_token


@pytest.mark.asyncio
async def test_oauth_google_flow(
    db_session_factory: async_sessionmaker[AsyncSession],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    import time
    from types import SimpleNamespace
    from urllib.parse import parse_qs, urlparse

    import httpx as real_httpx

    from src.auth import oauth

    oauth._jwks_cache.clear()
    jwk, sign_id_token = _make_rsa_jwk_and_signer("test-rsa-1")

    # 1. Unconfigured provider
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", None)
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_SECRET", None)
    monkeypatch.setattr(settings, "PUBLIC_APP_URL", "http://localhost:8080")

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        prov = await ac.get("/api/auth/providers")
        assert prov.status_code == 200
        assert prov.json()["google"] is False

        unconf = await ac.get("/api/auth/oauth/google/start", follow_redirects=False)
        assert unconf.status_code == 302
        assert unconf.headers["location"] == "http://localhost:8080/login?oauth_error=not_configured"

        # Unknown provider rejected with 400 validation error
        unknown = await ac.get("/api/auth/oauth/other/start", follow_redirects=False)
        assert unknown.status_code == 400

    # 2. Configure Google OAuth
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", "google-client-123")
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_SECRET", "google-secret-xyz")

    next_claims: dict[str, object] = {}

    class _FakeResp:
        def __init__(self, status_code: int, body: dict[str, object]) -> None:
            self.status_code = status_code
            self._body = body

        def raise_for_status(self) -> None:
            if self.status_code >= 400:
                raise real_httpx.HTTPError("fake http error")

        def json(self) -> dict[str, object]:
            return self._body

    class _FakeAsyncClient:
        def __init__(self, **_kwargs: object) -> None:
            pass

        async def __aenter__(self) -> "_FakeAsyncClient":
            return self

        async def __aexit__(self, *_args: object) -> None:
            return None

        async def get(self, url: str) -> _FakeResp:
            assert url == oauth.GOOGLE_JWKS_URL
            return _FakeResp(200, {"keys": [jwk]})

        async def post(self, url: str, data: dict[str, str] | None = None) -> _FakeResp:
            assert url == oauth.GOOGLE_TOKEN_URL
            assert data is not None and data.get("code")
            return _FakeResp(200, {"id_token": sign_id_token(dict(next_claims))})

    monkeypatch.setattr(
        oauth,
        "httpx",
        SimpleNamespace(AsyncClient=_FakeAsyncClient, HTTPError=real_httpx.HTTPError),
    )

    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        prov = await ac.get("/api/auth/providers")
        assert prov.json()["google"] is True

        # 3. Google start + new OAuth user callback
        g_start = await ac.get("/api/auth/oauth/google/start", follow_redirects=False)
        assert g_start.status_code == 302
        g_loc = urlparse(g_start.headers["location"])
        assert g_loc.netloc == "accounts.google.com"
        g_qs = parse_qs(g_loc.query)
        assert g_qs["code_challenge_method"] == ["S256"]
        g_state = g_qs["state"][0]
        g_nonce = g_qs["nonce"][0]
        assert oauth.OAUTH_STATE_COOKIE_NAME in g_start.cookies

        # Tampered state or missing cookie rejected (isolated client preserves ac cookie)
        async with AsyncClient(
            transport=transport,
            base_url="http://test",
            cookies=ac.cookies,
        ) as bad_state_ac:
            bad_state = await bad_state_ac.get(
                "/api/auth/oauth/google/callback",
                params={"code": "auth-code-1", "state": f"{g_state}tamper"},
                follow_redirects=False,
            )
            assert bad_state.status_code == 303
            assert bad_state.headers["location"] == "http://localhost:8080/login?oauth_error=failed"

        no_cookie_ac = AsyncClient(transport=transport, base_url="http://test")
        async with no_cookie_ac:
            missing_cookie = await no_cookie_ac.get(
                "/api/auth/oauth/google/callback",
                params={"code": "auth-code-1", "state": g_state},
                follow_redirects=False,
            )
            assert missing_cookie.status_code == 303
            assert (
                missing_cookie.headers["location"]
                == "http://localhost:8080/login?oauth_error=failed"
            )

        now = int(time.time())
        next_claims.clear()
        next_claims.update(
            {
                "iss": "https://accounts.google.com",
                "aud": "google-client-123",
                "sub": "google-sub-001",
                "email": "oauth.user@example.com",
                "email_verified": True,
                "name": "OAuth User",
                "nonce": g_nonce,
                "exp": now + 300,
            }
        )
        g_cb = await ac.get(
            "/api/auth/oauth/google/callback",
            params={"code": "auth-code-1", "state": g_state},
            follow_redirects=False,
        )
        assert g_cb.status_code == 303
        assert g_cb.headers["location"] == "http://localhost:8080/"
        first_token = g_cb.cookies.get(settings.AUTH_COOKIE_NAME)
        assert first_token

        me_res = await ac.get("/api/auth/me")
        assert me_res.status_code == 200
        me = me_res.json()
        assert me["email"] == "oauth.user@example.com"
        assert me["name"] == "OAuth User"
        assert me["has_password"] is False
        assert me["auth_providers"] == ["google"]
        oauth_user_id = me["id"]

        # 4. OAuth-only user cannot log in with password; can set password without current
        pw_fail = await ac.post(
            "/api/auth/login",
            json={"email": "oauth.user@example.com", "password": "anything123"},
        )
        assert pw_fail.status_code == 401

        set_pw = await ac.put(
            "/api/auth/profile",
            json={"name": "OAuth User Updated", "new_password": "newsecretpassword"},
        )
        assert set_pw.status_code == 200
        assert set_pw.json()["user"]["has_password"] is True

        # Prior token invalidated after setting password
        stale_me = await ac.get(
            "/api/auth/me",
            headers={"Authorization": f"Bearer {first_token}"},
        )
        assert stale_me.status_code == 401

        # New password works
        pw_ok = await ac.post(
            "/api/auth/login",
            json={"email": "oauth.user@example.com", "password": "newsecretpassword"},
        )
        assert pw_ok.status_code == 200

        # 5. Re-login via Google hits same user ID
        g_start_2 = await ac.get("/api/auth/oauth/google/start", follow_redirects=False)
        g_qs_2 = parse_qs(urlparse(g_start_2.headers["location"]).query)
        next_claims["nonce"] = g_qs_2["nonce"][0]
        g_cb_2 = await ac.get(
            "/api/auth/oauth/google/callback",
            params={"code": "auth-code-2", "state": g_qs_2["state"][0]},
            follow_redirects=False,
        )
        assert g_cb_2.status_code == 303
        assert (await ac.get("/api/auth/me")).json()["id"] == oauth_user_id

        # 6. Refuse silent OAuth linking to an existing password-protected user;
        # reject unverified email (both existing and brand-new); allow linking passwordless user
        reg = await ac.post(
            "/api/auth/register",
            json={
                "name": "Existing User",
                "email": "existing@example.com",
                "password": "password123",
            },
        )
        assert reg.status_code == 201
        existing_id = reg.json()["user"]["id"]

        g_start_unverified = await ac.get("/api/auth/oauth/google/start", follow_redirects=False)
        g_qs_u = parse_qs(urlparse(g_start_unverified.headers["location"]).query)
        next_claims.clear()
        next_claims.update(
            {
                "iss": "https://accounts.google.com",
                "aud": "google-client-123",
                "sub": "google-sub-unverified",
                "email": "brandnew.unverified@example.com",
                "email_verified": False,
                "nonce": g_qs_u["nonce"][0],
                "exp": now + 300,
            }
        )
        unverified_cb = await ac.get(
            "/api/auth/oauth/google/callback",
            params={"code": "auth-code-u", "state": g_qs_u["state"][0]},
            follow_redirects=False,
        )
        assert unverified_cb.status_code == 303
        assert (
            unverified_cb.headers["location"] == "http://localhost:8080/login?oauth_error=failed"
        )

        # Verified Google login for password-protected existing@example.com is blocked
        g_start_verified = await ac.get("/api/auth/oauth/google/start", follow_redirects=False)
        g_qs_v = parse_qs(urlparse(g_start_verified.headers["location"]).query)
        next_claims.clear()
        next_claims.update(
            {
                "iss": "https://accounts.google.com",
                "aud": "google-client-123",
                "sub": "google-sub-existing",
                "email": "existing@example.com",
                "email_verified": True,
                "nonce": g_qs_v["nonce"][0],
                "exp": now + 300,
            }
        )
        g_cb_blocked = await ac.get(
            "/api/auth/oauth/google/callback",
            params={"code": "auth-code-v", "state": g_qs_v["state"][0]},
            follow_redirects=False,
        )
        assert g_cb_blocked.status_code == 303
        assert (
            g_cb_blocked.headers["location"]
            == "http://localhost:8080/login?oauth_error=account_exists"
        )

        # Passwordless account with verified Google email can still link
        async with db_session_factory() as session:
            u = await session.get(User, existing_id)
            assert u is not None
            u.password_hash = ""
            await session.commit()

        g_start_pwless = await ac.get("/api/auth/oauth/google/start", follow_redirects=False)
        g_qs_pl = parse_qs(urlparse(g_start_pwless.headers["location"]).query)
        next_claims["nonce"] = g_qs_pl["nonce"][0]
        g_cb_linked = await ac.get(
            "/api/auth/oauth/google/callback",
            params={"code": "auth-code-pl", "state": g_qs_pl["state"][0]},
            follow_redirects=False,
        )
        assert g_cb_linked.status_code == 303
        assert g_cb_linked.headers["location"] == "http://localhost:8080/"
        linked_me = (await ac.get("/api/auth/me")).json()
        assert linked_me["id"] == existing_id
        assert linked_me["auth_providers"] == ["google"]

        # Non-ASCII OAuth state returns 303 failed redirect, never 500
        non_ascii_cb = await ac.get(
            "/api/auth/oauth/google/callback",
            params={"code": "x", "state": "é.sig"},
            follow_redirects=False,
        )
        assert non_ascii_cb.status_code == 303
        assert non_ascii_cb.headers["location"] == "http://localhost:8080/login?oauth_error=failed"

        # 7. Google cancellation redirects to /login?oauth_error=cancelled
        g_cancel = await ac.get(
            "/api/auth/oauth/google/callback",
            params={"error": "access_denied"},
            follow_redirects=False,
        )
        assert g_cancel.status_code == 303
        assert g_cancel.headers["location"] == "http://localhost:8080/login?oauth_error=cancelled"


@pytest.mark.asyncio
async def test_rbac_system_impersonation_and_admin_controls(
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    from src.auth.constants import UserRole
    from src.auth.utils import hash_password

    async with db_session_factory() as db:
        dev = await db.get(User, 1)
        assert dev is not None
        assert dev.role == UserRole.USER.value
        dev.role = UserRole.DEVELOPER.value
        await db.commit()

        admin = User(
            email="admin@example.com",
            name="Platform Admin",
            password_hash=hash_password("adminpass123"),
            role=UserRole.ADMIN.value,
            is_active=1,
            token_version=1,
            created_at="2026-12-03T00:00:00",
        )
        admin2 = User(
            email="admin2@example.com",
            name="Second Admin",
            password_hash=hash_password("adminpass123"),
            role=UserRole.ADMIN.value,
            is_active=1,
            token_version=1,
            created_at="2026-12-03T00:00:00",
        )
        db.add_all([admin, admin2])
        await db.commit()
        await db.refresh(admin)
        await db.refresh(admin2)

    transport = ASGITransport(app=app)
    async with (
        AsyncClient(transport=transport, base_url="http://test") as user_ac,
        AsyncClient(transport=transport, base_url="http://test") as dev_ac,
        AsyncClient(transport=transport, base_url="http://test") as admin_ac,
    ):
        # 1. Signup defaults to USER and blocks System/Admin endpoints
        reg = await user_ac.post(
            "/api/auth/register",
            json={"name": "Regular User", "email": "user1@example.com", "password": "password123"},
        )
        assert reg.status_code == 201
        user_obj = reg.json()["user"]
        assert user_obj["role"] == "USER"
        user_id = user_obj["id"]

        for method, path in (
            ("GET", "/api/paycheques/import-logs"),
            ("GET", "/api/benchmarks"),
            ("GET", "/api/system/users"),
            ("GET", "/api/admin/overview"),
            ("GET", "/api/admin/config"),
        ):
            assert (await user_ac.request(method, path)).status_code == 403

        # User creates a source + paycheque so we can test FK-safe delete & inspector later
        src_resp = await user_ac.post(
            "/api/sources",
            json={"name": "Acme Corp", "kind": "job", "color": "#0d7480"},
        )
        assert src_resp.status_code == 201
        src_id = src_resp.json()["id"]
        pay_resp = await user_ac.post(
            "/api/paycheques",
            json={"source_id": src_id, "paid_on": "2026-10-15", "amount": "1500.00"},
        )
        assert pay_resp.status_code == 201
        pay_id = pay_resp.json()["id"]

        # 2. Sign in Developer & Admin
        dev_login = await dev_ac.post(
            "/api/auth/login",
            json={"email": "demo@payday.local", "password": "payday123"},
        )
        assert dev_login.status_code == 200
        assert dev_login.json()["user"]["role"] == "DEVELOPER"

        admin_login = await admin_ac.post(
            "/api/auth/login",
            json={"email": "admin@example.com", "password": "adminpass123"},
        )
        assert admin_login.status_code == 200
        assert admin_login.json()["user"]["role"] == "ADMIN"

        # 3. Developer System CRUD (Import Logs, Batch Logs, Users except ADMIN)
        assert (await dev_ac.get("/api/admin/overview")).status_code == 403

        imp_create = await dev_ac.post(
            "/api/paycheques/import-logs",
            json={
                "user_id": user_id,
                "stage": "parse",
                "status": "error",
                "filename": "broken_stub.pdf",
                "parser_used": "vision",
                "duration_ms": 420,
                "row_count": 0,
                "warning_count": 1,
                "error_message": "Timeout during vision pass",
            },
        )
        assert imp_create.status_code == 201
        imp_log_id = imp_create.json()["id"]
        assert imp_create.json()["user_email"] == "user1@example.com"

        imp_upd = await dev_ac.put(
            f"/api/paycheques/import-logs/{imp_log_id}",
            json={"status": "ok", "warning_count": 0, "error_message": None},
        )
        assert imp_upd.status_code == 200
        assert imp_upd.json()["status"] == "ok"

        batch_create = await dev_ac.post(
            "/api/benchmarks",
            json={
                "user_id": user_id,
                "status": "ok",
                "label": "manual-eval",
                "sample_count": 5,
                "docs_clean": 4,
                "field_total": 20,
                "field_correct": 18,
                "duration_ms": 1200,
            },
        )
        assert batch_create.status_code == 201
        batch_id = batch_create.json()["id"]
        batch_upd = await dev_ac.put(
            f"/api/benchmarks/{batch_id}",
            json={"docs_clean": 5, "field_correct": 20},
        )
        assert batch_upd.status_code == 200
        assert batch_upd.json()["docs_clean"] == 5

        # Developer cannot create, modify, suspend, revoke, or delete an ADMIN
        assert (
            await dev_ac.post(
                "/api/system/users",
                json={
                    "name": "Evil Admin",
                    "email": "evil@example.com",
                    "password": "password123",
                    "role": "ADMIN",
                },
            )
        ).status_code == 403
        assert (
            await dev_ac.put(f"/api/system/users/{admin.id}", json={"name": "Hacked"})
        ).status_code == 403
        assert (
            await dev_ac.post(f"/api/system/users/{admin.id}/revoke-sessions")
        ).status_code == 403
        assert (await dev_ac.delete(f"/api/system/users/{admin.id}")).status_code == 403

        # Developer can create another DEVELOPER/USER, cannot mutate/impersonate peer DEVELOPER
        dev2_resp = await dev_ac.post(
            "/api/system/users",
            json={
                "name": "Dev Two",
                "email": "dev2@example.com",
                "password": "password123",
                "role": "DEVELOPER",
            },
        )
        assert dev2_resp.status_code == 201
        dev2_id = dev2_resp.json()["id"]
        assert (
            await dev_ac.put(f"/api/system/users/{dev2_id}", json={"new_password": "hacked123"})
        ).status_code == 403
        assert (
            await dev_ac.post(f"/api/system/users/{dev2_id}/revoke-sessions")
        ).status_code == 403
        assert (await dev_ac.delete(f"/api/system/users/{dev2_id}")).status_code == 403

        # 4. Impersonation matrix:
        # Developer can impersonate USER, cannot impersonate DEVELOPER or ADMIN
        assert (await dev_ac.post(f"/api/system/users/{dev2_id}/impersonate")).status_code == 403
        assert (await dev_ac.post(f"/api/system/users/{admin.id}/impersonate")).status_code == 403

        imp_user = await dev_ac.post(f"/api/system/users/{user_id}/impersonate")
        assert imp_user.status_code == 200
        imp_user_data = imp_user.json()["user"]
        assert imp_user_data["id"] == user_id
        assert imp_user_data["impersonated_by"]["email"] == "demo@payday.local"

        # Impersonating USER: sees USER's paycheques, blocks profile edit & nested impersonation
        imp_state = (await dev_ac.get("/api/state")).json()
        assert len(imp_state["paycheques"]) == 1
        assert (
            await dev_ac.put("/api/auth/profile", json={"name": "Nope"})
        ).status_code == 403
        assert (await dev_ac.post(f"/api/system/users/{dev2_id}/impersonate")).status_code == 403

        # Stop impersonation restores developer session
        stop_dev = await dev_ac.post("/api/auth/impersonation/stop")
        assert stop_dev.status_code == 200
        assert stop_dev.json()["user"]["role"] == "DEVELOPER"
        assert stop_dev.json()["user"]["impersonated_by"] is None

        # Admin can impersonate DEVELOPER & USER, never another ADMIN
        assert (
            await admin_ac.post(f"/api/system/users/{admin2.id}/impersonate")
        ).status_code == 403
        imp_dev = await admin_ac.post(f"/api/system/users/{dev2_id}/impersonate")
        assert imp_dev.status_code == 200
        assert imp_dev.json()["user"]["impersonated_by"]["role"] == "ADMIN"
        # Impersonating session cannot hit /api/admin/* or chain-impersonate
        assert (await admin_ac.get("/api/admin/overview")).status_code == 403
        assert (await admin_ac.post(f"/api/system/users/{user_id}/impersonate")).status_code == 400
        assert (await admin_ac.post("/api/auth/impersonation/stop")).status_code == 200

        # Revoking actor's sessions invalidates active impersonation token
        imp_token = (await dev_ac.post(f"/api/system/users/{user_id}/impersonate")).json()["token"]
        assert (await dev_ac.post("/api/auth/impersonation/stop")).status_code == 200
        assert (
            await admin_ac.post(f"/api/system/users/{dev.id}/revoke-sessions")
        ).status_code == 200
        async with AsyncClient(
            transport=transport,
            base_url="http://test",
            headers={"Authorization": f"Bearer {imp_token}"},
        ) as stale_imp:
            assert (await stale_imp.get("/api/auth/me")).status_code == 401

        # 5. Admin Overview, Runtime Config, Data Inspector, Audit Log, Session Revoke
        overview = await admin_ac.get("/api/admin/overview")
        assert overview.status_code == 200
        ov = overview.json()
        assert ov["users"]["total"] >= 5
        assert ov["finance"]["paycheques_total"] >= 1
        assert ov["pipeline"]["import_logs_total"] >= 1

        # Disable registration & enable maintenance mode
        cfg_upd = await admin_ac.put(
            "/api/admin/config",
            json={
                "allow_registration": False,
                "maintenance_mode": True,
                "maintenance_message": "Scheduled DB upgrade",
                "announcement_enabled": True,
                "announcement_text": "Maintenance window active",
                "announcement_status": "warning",
                "max_upload_mb": 2,
            },
        )
        assert cfg_upd.status_code == 200
        assert cfg_upd.json()["config"]["maintenance_mode"] is True

        # Non-admin blocked by maintenance mode (503), Admin still allowed (200)
        assert (await user_ac.get("/api/state")).status_code == 503
        assert (await admin_ac.get("/api/admin/overview")).status_code == 200

        async with AsyncClient(transport=transport, base_url="http://test") as anon_ac:
            assert (
                await anon_ac.post(
                    "/api/auth/register",
                    json={
                        "name": "Blocked",
                        "email": "blocked@example.com",
                        "password": "password123",
                    },
                )
            ).status_code == 503

        # Turn off maintenance mode, keep allow_registration=False
        await admin_ac.put("/api/admin/config", json={"maintenance_mode": False})
        async with AsyncClient(transport=transport, base_url="http://test") as anon_ac:
            assert (
                await anon_ac.post(
                    "/api/auth/register",
                    json={
                        "name": "Blocked",
                        "email": "blocked@example.com",
                        "password": "password123",
                    },
                )
            ).status_code == 403

        # Reset config restores defaults
        cfg_reset = await admin_ac.post("/api/admin/config/reset")
        assert cfg_reset.status_code == 200
        assert cfg_reset.json()["config"]["allow_registration"] is True

        # Data Inspector & support delete (including allocation-rule & clear-logs)
        rule_res = await user_ac.post(
            "/api/allocations",
            json={
                "name": "Tax Reserve",
                "category": "savings",
                "percentage": "10",
                "color": "#0d7480",
            },
        )
        assert rule_res.status_code == 201
        rule_id = rule_res.json()["id"]
        assert (
            await admin_ac.delete(f"/api/admin/users/{user_id}/allocation-rules/{rule_id}")
        ).status_code == 200
        clear_res = await admin_ac.post(f"/api/admin/users/{user_id}/clear-logs")
        assert clear_res.status_code == 200

        ws = await admin_ac.get(f"/api/admin/users/{user_id}/workspace")
        assert ws.status_code == 200
        assert len(ws.json()["sources"]) == 1
        assert len(ws.json()["paycheques"]) == 1
        # Source with paycheque returns 409; deleting paycheque then source succeeds
        assert (
            await admin_ac.delete(f"/api/admin/users/{user_id}/sources/{src_id}")
        ).status_code == 409
        assert (
            await admin_ac.delete(f"/api/admin/users/{user_id}/paycheques/{pay_id}")
        ).status_code == 200
        assert (
            await admin_ac.delete(f"/api/admin/users/{user_id}/sources/{src_id}")
        ).status_code == 200

        # Last active ADMIN guard (delete admin2, then admin cannot self-demote or suspend)
        assert (await admin_ac.delete(f"/api/system/users/{admin2.id}")).status_code == 200
        assert (
            await admin_ac.put(f"/api/system/users/{admin.id}", json={"role": "DEVELOPER"})
        ).status_code == 400
        assert (
            await admin_ac.put(f"/api/system/users/{admin.id}", json={"is_active": False})
        ).status_code == 400

        # Revoke all non-admin sessions invalidates user_ac but keeps admin_ac active
        rev_all = await admin_ac.post("/api/admin/sessions/revoke-all")
        assert rev_all.status_code == 200
        assert rev_all.json()["revoked_users_count"] >= 2
        assert (await user_ac.get("/api/auth/me")).status_code == 401
        assert (await admin_ac.get("/api/auth/me")).status_code == 200

        # Admin can change a user's password via PUT /api/system/users/{user_id}
        prev_ver = (await admin_ac.get(f"/api/admin/users/{user_id}/workspace")).json()["user"][
            "token_version"
        ]
        pw_res = await admin_ac.put(
            f"/api/system/users/{user_id}",
            json={"new_password": "adminsetpassword99"},
        )
        assert pw_res.status_code == 200
        assert pw_res.json()["has_password"] is True
        assert pw_res.json()["token_version"] == prev_ver + 1
        assert (
            await user_ac.post(
                "/api/auth/login",
                json={"email": "user1@example.com", "password": "password123"},
            )
        ).status_code == 401
        assert (
            await user_ac.post(
                "/api/auth/login",
                json={"email": "user1@example.com", "password": "adminsetpassword99"},
            )
        ).status_code == 200

        # FK-safe user deletion on user with remaining logs/sources/paycheques
        assert (await admin_ac.delete(f"/api/system/users/{user_id}")).status_code == 200

        # Prune logs & Audit log CSV export
        assert (
            await admin_ac.post(
                "/api/paycheques/import-logs/prune", json={"older_than_days": 0}
            )
        ).status_code == 200
        assert (
            await admin_ac.post("/api/benchmarks/prune", json={"older_than_days": 0})
        ).status_code == 200

        audit_list = await admin_ac.get("/api/admin/audit-logs")
        assert audit_list.status_code == 200
        assert any(a["action"] == "user.delete" for a in audit_list.json())
        audit_csv = await admin_ac.get("/api/admin/audit-logs/export.csv")
        assert audit_csv.status_code == 200
        assert "actor_email,actor_role,action" in audit_csv.text


def test_security_config_and_demo_seed_gates() -> None:
    cfg = AppConfig(ENVIRONMENT="local", ENABLE_DEMO_LOGIN=False, ENABLE_DEMO_SEED="")  # type: ignore[arg-type]
    assert cfg.ENABLE_DEMO_SEED is None
    assert cfg.should_seed_demo is False
    assert AppConfig(ENVIRONMENT="local", ENABLE_DEMO_LOGIN=True).should_seed_demo is True
    assert (
        AppConfig(ENVIRONMENT="production", ENABLE_DEMO_SEED=True).should_seed_demo is True
    )
    https_insecure = AppConfig(
        ENVIRONMENT="production",
        AUTH_SECRET_KEY="x" * 32,
        DATABASE_URL="postgresql+asyncpg://u:p@db:5432/app",
        PUBLIC_APP_URL="https://app.example.com",
        AUTH_COOKIE_SECURE=False,
    )
    with pytest.raises(RuntimeError, match="AUTH_COOKIE_SECURE"):
        https_insecure.validate_security_config()


@pytest.mark.asyncio
async def test_import_batch_atomicity_and_update_hash_reset(
    client: AsyncClient,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    # Invalid row with auto_create_sources=True must not leave orphaned Source or SourceAlias
    csv_bad = (
        "date,source,raw_source_name,amount\n"
        "not-a-date,OrphanCo,ORPHAN CO INC,500.00\n"
    )
    bad_res = await client.post(
        "/api/paycheques/import",
        json={"csv_text": csv_bad, "auto_create_sources": True},
    )
    assert bad_res.status_code == 200
    assert bad_res.json()["created_sources"] == 0
    assert bad_res.json()["error_count"] == 1
    sources = (await client.get("/api/sources")).json()
    assert all(s["name"] != "OrphanCo" for s in sources)

    # Updating a paycheque clears stale import_hash so old tuple can be re-imported
    src_id = (
        await client.post(
            "/api/sources", json={"name": "HashCo", "kind": "job", "color": "#0d7480"}
        )
    ).json()["id"]
    imp1 = await client.post(
        "/api/paycheques/import",
        json={"csv_text": "date,source,amount\n2026-06-01,HashCo,100.00\n"},
    )
    assert imp1.json()["imported_count"] == 1
    pay_id = next(
        p["id"]
        for p in (await client.get("/api/state")).json()["paycheques"]
        if p["source_id"] == src_id and p["paid_on"] == "2026-06-01"
    )
    upd = await client.put(
        f"/api/paycheques/{pay_id}",
        json={"source_id": src_id, "paid_on": "2026-06-01", "amount": "200.00"},
    )
    assert upd.status_code == 200
    imp2 = await client.post(
        "/api/paycheques/import",
        json={"csv_text": "date,source,amount\n2026-06-01,HashCo,100.00\n"},
    )
    assert imp2.json()["imported_count"] == 1


@pytest.mark.asyncio
async def test_parser_security_edge_cases_and_pii_redaction(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    import zipfile

    from PIL import Image

    from src.paycheques.import_logs import redact_pii, redact_tables
    from src.paycheques.parsers import _read_ods_sheets, clean_date, clean_money, parse_upload

    # clean_money negative rejection + tax/deduction opt-in
    assert clean_money("-$45.20") is None
    assert clean_money("(45.20)") is None
    assert clean_money("03-15-26") is None
    assert clean_money("-$45.20", allow_negative_abs=True) == "45.20"
    assert clean_money("($45.20)", allow_negative_abs=True) == "45.20"

    # clean_date time-only strings & datetime.time
    from datetime import time as dt_time

    assert clean_date("T12:34:56Z") is None
    assert clean_date(dt_time(14, 30)) is None
    assert clean_date(date(2026, 3, 15)) == "2026-03-15"

    # ODS parsing + zip bomb guard
    ods_xml = (
        '<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" '
        'xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" '
        'xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0">'
        "<office:body><office:spreadsheet><table:table table:name='Pay'>"
        "<table:table-row>"
        "<table:table-cell office:value-type='string'><text:p>date</text:p></table:table-cell>"
        "<table:table-cell office:value-type='string'><text:p>amount</text:p></table:table-cell>"
        "</table:table-row>"
        "<table:table-row>"
        "<table:table-cell office:value-type='date' office:date-value='2026-05-01'/>"
        "<table:table-cell office:value-type='float' office:value='1250.50'/>"
        "</table:table-row>"
        "</table:table></office:spreadsheet></office:body></office:document-content>"
    )
    ods_buf = io.BytesIO()
    with zipfile.ZipFile(ods_buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("content.xml", ods_xml)
    sheets = _read_ods_sheets(ods_buf.getvalue())
    assert sheets == [("Pay", [["date", "amount"], ["2026-05-01", "1250.50"]])]

    bomb_buf = io.BytesIO()
    with zipfile.ZipFile(bomb_buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("content.xml", b"0" * (2 * 1024 * 1024))
    with pytest.raises(Exception, match="compression ratio"):
        _read_ods_sheets(bomb_buf.getvalue())

    # Giant PDF MediaBox clamps render scale instead of allocating gigabytes
    import types

    seen_scales: list[float] = []

    class _FakeBitmap:
        def to_pil(self):
            return Image.new("RGB", (100, 100), "white")

        def close(self) -> None:
            pass

    class _FakePage:
        def get_width(self) -> float:
            return 20000.0

        def get_height(self) -> float:
            return 20000.0

        def render(self, *, scale: float) -> _FakeBitmap:
            seen_scales.append(scale)
            return _FakeBitmap()

        def close(self) -> None:
            pass

    class _FakePdf:
        def __init__(self, _content: bytes) -> None:
            pass

        def __len__(self) -> int:
            return 1

        def __getitem__(self, _idx: int) -> _FakePage:
            return _FakePage()

        def close(self) -> None:
            pass

    monkeypatch.setitem(sys.modules, "pypdfium2", types.SimpleNamespace(PdfDocument=_FakePdf))
    imgs = extractors.prepare_images(b"%PDF-1.7", "application/pdf", max_dim=1800)
    assert len(imgs) == 1 and seen_scales == [1800.0 / 20000.0]

    # Oversized raster image pixel guard
    giant = Image.new("RGB", (6000, 5000), "white")
    img_buf = io.BytesIO()
    giant.save(img_buf, format="PNG")
    with pytest.raises(ValueError, match="pixel budget"):
        extractors.prepare_images(img_buf.getvalue(), "image/png")

    # Multi-page PDF cover page + stub pairs Page 2 text with LLM fallback (and handles bad JSON)
    cover = "Welcome to Acme Payroll Portal — Please retain this statement for tax records."
    stub = "Acme Corp\nPay Date: 2026-09-01\nGross Pay $1,000.00\nNet Pay: missing\n"
    monkeypatch.setattr(extractors, "pdf_extract", lambda _c: (f"{cover}\n\f\n{stub}", []))
    monkeypatch.setattr(extractors, "vision_available", lambda: False)
    monkeypatch.setattr(extractors, "llm_available", lambda: True)
    seen_texts: list[str] = []

    def _fake_llm(text: str, **_kw: object) -> dict:
        seen_texts.append(text)
        return {"amount": "750.00"}

    monkeypatch.setattr(extractors, "llm_extract", _fake_llm)
    parsed = await parse_upload(b"%PDF-1.7 fake", "bundle.pdf")
    assert len(seen_texts) == 1 and "Acme Corp" in seen_texts[0] and "Portal" not in seen_texts[0]
    assert parsed.rows[0].amount == "750.00"

    # Malformed LLM JSON & RuntimeError do not crash parse_upload
    assert extractors._parse_json_object("{bad json") == {}
    monkeypatch.setattr(
        extractors, "llm_extract", lambda *_a, **_kw: (_ for _ in ()).throw(RuntimeError("boom"))
    )
    parsed_fallback = await parse_upload(b"%PDF-1.7 fake", "bundle.pdf")
    assert parsed_fallback.used_llm_fallback is False

    # PII redaction in previews
    assert redact_pii("SIN 123-456-789 Acct 9876543210") == "SIN [REDACTED-ID] Acct [REDACTED-ACCT]"
    assert redact_tables([[["123 456 789", "$500.00"]]]) == [[["[REDACTED-ID]", "$500.00"]]]


@pytest.mark.asyncio
async def test_oidc_negative_cases_and_score_row_non_numeric(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    import base64
    import time as time_mod

    from src.auth import oauth
    from src.benchmarks.service import score_row
    from src.paycheques.schemas import ParsedPaychequeRow

    # Non-numeric money output records a miss instead of raising ValueError
    misses = score_row(ParsedPaychequeRow(amount="N/A"), {"amount": "100.00"})
    assert misses == {"amount": {"expected": "100.00", "actual": "N/A"}}

    # Negative OIDC verification checks
    jwk, sign_jwt = _make_rsa_jwk_and_signer()
    monkeypatch.setattr(oauth, "fetch_jwks", lambda *_a, **_kw: asyncio.sleep(0, result=[jwk]))
    now = int(time_mod.time())
    base = {
        "iss": "https://accounts.google.com",
        "aud": "cid-1",
        "sub": "sub-1",
        "nonce": "nonce-1",
        "exp": now + 300,
    }
    hs256_hdr = (
        base64.urlsafe_b64encode(b'{"alg":"HS256","kid":"test-kid-1"}').rstrip(b"=").decode()
    )
    bad_cases = [
        f"{hs256_hdr}.{sign_jwt(base).split('.', 1)[1]}",
        sign_jwt({**base, "iss": "https://evil.example.com"}),
        sign_jwt({**base, "aud": "wrong-cid"}),
        sign_jwt({**base, "exp": now - 120}),
        sign_jwt({**base, "nonce": "wrong-nonce"}),
        sign_jwt(base)[:-4] + "AAAA",
    ]
    for tok in bad_cases:
        with pytest.raises(oauth.OAuthError):
            await oauth.verify_oidc_id_token(
                tok,
                jwks_url="https://example.com/jwks",
                issuers=oauth.GOOGLE_ISSUERS,
                audience="cid-1",
                expected_nonce="nonce-1",
            )


@pytest.mark.asyncio
async def test_remember_me_session_persistence_and_logout_all(
    db_session_factory: async_sessionmaker[AsyncSession],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    import base64
    import json
    import time as time_mod
    from types import SimpleNamespace
    from urllib.parse import parse_qs, urlparse

    import httpx as real_httpx

    from src.auth import oauth
    from src.auth.constants import UserRole
    from src.auth.utils import decode_access_token, hash_password

    def _session_set_cookie(resp: object) -> str:
        headers = resp.headers.get_list("set-cookie")  # type: ignore[attr-defined]
        for header in headers:
            if header.startswith(f"{settings.AUTH_COOKIE_NAME}="):
                return header
        raise AssertionError("Missing payday_session Set-Cookie header")

    def _jwt_iat(token: str) -> int:
        payload_b64 = token.split(".")[1]
        padding = "=" * (-len(payload_b64) % 4)
        return int(json.loads(base64.urlsafe_b64decode(payload_b64 + padding))["iat"])

    async with db_session_factory() as db:
        user = User(
            email="remember@example.com",
            name="Remember User",
            password_hash=hash_password("securepass123"),
            role=UserRole.USER.value,
            is_active=1,
            token_version=1,
            created_at="2026-12-09T00:00:00",
        )
        admin = User(
            email="admin-rem@example.com",
            name="Admin Rem",
            password_hash=hash_password("adminpass123"),
            role=UserRole.ADMIN.value,
            is_active=1,
            token_version=1,
            created_at="2026-12-09T00:00:00",
        )
        db.add_all([user, admin])
        await db.commit()
        await db.refresh(user)
        await db.refresh(admin)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        # 1. Registration never issues a 30-day remembered session
        reg = await ac.post(
            "/api/auth/register",
            json={
                "name": "Fresh User",
                "email": "fresh-rem@example.com",
                "password": "securepass123",
            },
        )
        assert reg.status_code == 201
        assert reg.json()["remember_me"] is False
        reg_cookie = _session_set_cookie(reg).lower()
        assert "httponly" in reg_cookie
        assert "samesite=lax" in reg_cookie
        assert "max-age=" not in reg_cookie
        assert "expires=" not in reg_cookie
        reg_claims = decode_access_token(reg.json()["token"])
        assert reg_claims["rem"] is False
        reg_ttl = reg_claims["exp"] - _jwt_iat(reg.json()["token"])
        assert reg_ttl == settings.AUTH_SESSION_TTL_SECONDS

        # 2. Local demo login never issues a 30-day remembered session
        monkeypatch.setattr(settings, "ENVIRONMENT", "local")
        monkeypatch.setattr(settings, "ENABLE_DEMO_LOGIN", True)
        demo_res = await ac.post("/api/auth/demo")
        assert demo_res.status_code == 200
        assert demo_res.json()["remember_me"] is False
        demo_cookie = _session_set_cookie(demo_res).lower()
        assert "max-age=" not in demo_cookie
        assert decode_access_token(demo_res.json()["token"])["rem"] is False

        # 3. Standard login (remember_me omitted / False): browser session cookie + 12h JWT
        std_login = await ac.post(
            "/api/auth/login",
            json={"email": "remember@example.com", "password": "securepass123"},
        )
        assert std_login.status_code == 200
        std_body = std_login.json()
        assert std_body["remember_me"] is False
        std_token = std_body["token"]
        std_cookie = _session_set_cookie(std_login).lower()
        assert "httponly" in std_cookie
        assert "samesite=lax" in std_cookie
        assert "max-age=" not in std_cookie
        assert "expires=" not in std_cookie
        std_claims = decode_access_token(std_token)
        assert std_claims["rem"] is False
        assert std_claims["exp"] - _jwt_iat(std_token) == settings.AUTH_SESSION_TTL_SECONDS

        # Profile update on standard session preserves rem=False and session cookie
        std_upd = await ac.put(
            "/api/auth/profile",
            headers={"Authorization": f"Bearer {std_token}"},
            json={"name": "Remember User Std"},
        )
        assert std_upd.status_code == 200
        assert std_upd.json()["remember_me"] is False
        assert "max-age=" not in _session_set_cookie(std_upd).lower()
        assert decode_access_token(std_upd.json()["token"])["rem"] is False

        # 4. Remembered login (remember_me=True): 30-day Max-Age cookie + 30d JWT
        rem_login = await ac.post(
            "/api/auth/login",
            json={
                "email": "remember@example.com",
                "password": "securepass123",
                "remember_me": True,
            },
        )
        assert rem_login.status_code == 200
        rem_body = rem_login.json()
        assert rem_body["remember_me"] is True
        rem_token = rem_body["token"]
        rem_cookie = _session_set_cookie(rem_login).lower()
        assert f"max-age={settings.AUTH_REMEMBER_TTL_SECONDS}" in rem_cookie
        rem_claims = decode_access_token(rem_token)
        assert rem_claims["rem"] is True
        assert rem_claims["exp"] - _jwt_iat(rem_token) == settings.AUTH_REMEMBER_TTL_SECONDS

        # Profile update on remembered session preserves rem=True and Max-Age
        rem_upd = await ac.put(
            "/api/auth/profile",
            headers={"Authorization": f"Bearer {rem_token}"},
            json={"name": "Remember User Updated"},
        )
        assert rem_upd.status_code == 200
        assert rem_upd.json()["remember_me"] is True
        rem_upd_cookie = _session_set_cookie(rem_upd).lower()
        assert f"max-age={settings.AUTH_REMEMBER_TTL_SECONDS}" in rem_upd_cookie
        rem_token_2 = rem_upd.json()["token"]
        assert decode_access_token(rem_token_2)["rem"] is True

    # 5. Google OAuth start/callback carries remember_me inside signed state cookie
    oauth._jwks_cache.clear()
    jwk, sign_id_token = _make_rsa_jwk_and_signer("test-rsa-rem")
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", "google-client-rem")
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_SECRET", "google-secret-rem")
    monkeypatch.setattr(settings, "PUBLIC_APP_URL", "http://localhost:8080")
    next_claims: dict[str, object] = {}

    class _FakeResp:
        def __init__(self, status_code: int, body: dict[str, object]) -> None:
            self.status_code = status_code
            self._body = body

        def raise_for_status(self) -> None:
            if self.status_code >= 400:
                raise real_httpx.HTTPError("fake http error")

        def json(self) -> dict[str, object]:
            return self._body

    class _FakeAsyncClient:
        def __init__(self, **_kwargs: object) -> None:
            pass

        async def __aenter__(self) -> "_FakeAsyncClient":
            return self

        async def __aexit__(self, *_args: object) -> None:
            return None

        async def get(self, _url: str) -> _FakeResp:
            return _FakeResp(200, {"keys": [jwk]})

        async def post(self, _url: str, data: dict[str, str] | None = None) -> _FakeResp:
            assert data is not None
            return _FakeResp(200, {"id_token": sign_id_token(dict(next_claims))})

    monkeypatch.setattr(
        oauth,
        "httpx",
        SimpleNamespace(AsyncClient=_FakeAsyncClient, HTTPError=real_httpx.HTTPError),
    )

    async with AsyncClient(transport=transport, base_url="http://test") as oauth_ac:
        start_rem = await oauth_ac.get(
            "/api/auth/oauth/google/start",
            params={"remember_me": "true"},
            follow_redirects=False,
        )
        assert start_rem.status_code == 302
        qs_rem = parse_qs(urlparse(start_rem.headers["location"]).query)
        next_claims.update(
            {
                "iss": "https://accounts.google.com",
                "aud": "google-client-rem",
                "sub": "google-sub-rem-1",
                "email": "oauth-rem@example.com",
                "email_verified": True,
                "name": "OAuth Rem",
                "nonce": qs_rem["nonce"][0],
                "exp": int(time_mod.time()) + 300,
            }
        )
        # Tampered oauth state cookie fails
        async with AsyncClient(
            transport=transport,
            base_url="http://test",
            cookies={oauth.OAUTH_STATE_COOKIE_NAME: "tampered.cookie"},
        ) as bad_cookie_ac:
            tampered_cb = await bad_cookie_ac.get(
                "/api/auth/oauth/google/callback",
                params={"code": "code-1", "state": qs_rem["state"][0]},
                follow_redirects=False,
            )
            assert tampered_cb.status_code == 303
            assert tampered_cb.headers["location"].endswith("/login?oauth_error=failed")

        cb_rem = await oauth_ac.get(
            "/api/auth/oauth/google/callback",
            params={"code": "code-1", "state": qs_rem["state"][0]},
            follow_redirects=False,
        )
        assert cb_rem.status_code == 303
        cb_rem_cookie = _session_set_cookie(cb_rem).lower()
        assert f"max-age={settings.AUTH_REMEMBER_TTL_SECONDS}" in cb_rem_cookie
        cb_rem_token = cb_rem.cookies.get(settings.AUTH_COOKIE_NAME)
        assert cb_rem_token
        assert decode_access_token(cb_rem_token)["rem"] is True

    async with AsyncClient(transport=transport, base_url="http://test") as oauth_std_ac:
        start_std = await oauth_std_ac.get(
            "/api/auth/oauth/google/start",
            follow_redirects=False,
        )
        assert start_std.status_code == 302
        qs_std = parse_qs(urlparse(start_std.headers["location"]).query)
        next_claims.update(
            {
                "iss": "https://accounts.google.com",
                "aud": "google-client-rem",
                "sub": "google-sub-rem-1",
                "email": "oauth-rem@example.com",
                "email_verified": True,
                "name": "OAuth Rem",
                "nonce": qs_std["nonce"][0],
                "exp": int(time_mod.time()) + 300,
            }
        )
        cb_std = await oauth_std_ac.get(
            "/api/auth/oauth/google/callback",
            params={"code": "code-2", "state": qs_std["state"][0]},
            follow_redirects=False,
        )
        assert cb_std.status_code == 303
        cb_std_cookie = _session_set_cookie(cb_std).lower()
        assert "max-age=" not in cb_std_cookie
        cb_std_token = cb_std.cookies.get(settings.AUTH_COOKIE_NAME)
        assert cb_std_token
        cb_std_claims = decode_access_token(cb_std_token)
        assert cb_std_claims["rem"] is False
        assert cb_std_claims["exp"] - _jwt_iat(cb_std_token) == settings.AUTH_SESSION_TTL_SECONDS

    # 6. Impersonation blocks /api/auth/logout-all with 403 and preserves user's tokens
    async with AsyncClient(transport=transport, base_url="http://test") as imp_ac:
        admin_login = await imp_ac.post(
            "/api/auth/login",
            json={"email": "admin-rem@example.com", "password": "adminpass123"},
        )
        assert admin_login.status_code == 200
        imp_res = await imp_ac.post(f"/api/system/users/{user.id}/impersonate")
        assert imp_res.status_code == 200
        assert (await imp_ac.post("/api/auth/logout-all")).status_code == 403

    # User's remembered token still works before logout-all
    async with AsyncClient(transport=transport, base_url="http://test") as user_ac:
        assert (
            await user_ac.get("/api/auth/me", headers={"Authorization": f"Bearer {rem_token_2}"})
        ).status_code == 200
        assert (
            await user_ac.get("/api/auth/me", headers={"Authorization": f"Bearer {std_token}"})
        ).status_code == 200

        # 7. logout-all bumps token_version, clears cookie, and revokes all prior tokens
        out_all = await user_ac.post(
            "/api/auth/logout-all",
            headers={"Authorization": f"Bearer {rem_token_2}"},
        )
        assert out_all.status_code == 200
        assert out_all.json() == {"ok": True}
        assert "max-age=0" in _session_set_cookie(out_all).lower()

        assert (
            await user_ac.get("/api/auth/me", headers={"Authorization": f"Bearer {rem_token_2}"})
        ).status_code == 401
        assert (
            await user_ac.get("/api/auth/me", headers={"Authorization": f"Bearer {std_token}"})
        ).status_code == 401

    async with db_session_factory() as db:
        refreshed = await db.get(User, user.id)
        assert refreshed is not None
        assert refreshed.token_version == 2


@pytest.mark.asyncio
async def test_pdf_page_cap_warning_for_ocr_and_text(
    client: AsyncClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(
        extractors,
        "pdf_extract",
        lambda _content: ("Acme Corp Pay Date: 2026-11-15 Net Pay: $1,250.00", []),
    )
    monkeypatch.setattr(extractors, "count_pdf_pages", lambda _content: 16)
    monkeypatch.setattr(extractors, "vision_available", lambda: False)

    text_res = await _upload(client, "long_text.pdf", b"%PDF-1.7 fake")
    assert text_res.status_code == 200
    text_body = text_res.json()
    assert text_body["parser_used"] == "pdf_text"
    assert text_body["warnings"] == [
        "Only the first 15 of 16 pages were read. Split the PDF to import the rest."
    ]

    monkeypatch.setattr(extractors, "pdf_extract", lambda _content: ("", []))
    monkeypatch.setattr(extractors, "count_pdf_pages", lambda _content: 6)
    monkeypatch.setattr(
        extractors,
        "ocr_text",
        lambda _content, _mime, images=None: (
            "Acme Corp\nPay Date: 2026-11-15\nNet Pay: $1,250.00",
            0.9,
        ),
    )

    ocr_res = await _upload(client, "long_scan.pdf", b"%PDF-1.7 fake")
    assert ocr_res.status_code == 200
    ocr_body = ocr_res.json()
    assert ocr_body["parser_used"] == "ocr"
    assert ocr_body["warnings"] == [
        "Only the first 5 of 6 pages were read. Split the PDF to import the rest."
    ]


@pytest.mark.asyncio
async def test_csv_export_import_roundtrip_unescapes_formula_prefixes_and_ignores_tax_reserve(
    client: AsyncClient,
) -> None:
    from src.paycheques.utils import unescape_csv_cell

    assert unescape_csv_cell("'=Acme") == "=Acme"
    assert unescape_csv_cell("'+100") == "+100"
    assert unescape_csv_cell("'-100") == "-100"
    assert unescape_csv_cell("'@mention") == "@mention"
    assert unescape_csv_cell("'O'Brien") == "'O'Brien"

    src_resp = await client.post(
        "/api/sources",
        json={
            "name": "=Acme",
            "kind": "other",
            "color": "#c2410c",
            "is_tax_withheld": 0,
            "tax_reserve_bps": 2500,
        },
    )
    assert src_resp.status_code == 201
    src_id = src_resp.json()["id"]

    pay_resp = await client.post(
        "/api/paycheques",
        json={
            "source_id": src_id,
            "paid_on": "2026-10-01",
            "amount": "1500.00",
            "gross": "2000.00",
            "tax": "450.00",
            "deductions": "50.00",
            "note": "=Bonus",
        },
    )
    assert pay_resp.status_code == 201

    export_resp = await client.get("/api/export.csv", params={"source_id": src_id})
    assert export_resp.status_code == 200
    csv_bytes = export_resp.content
    assert b"'=Acme" in csv_bytes
    assert b"'=Bonus" in csv_bytes

    parse_resp = await _upload(client, "roundtrip.csv", csv_bytes)
    assert parse_resp.status_code == 200
    parsed = parse_resp.json()
    assert parsed["unmapped_columns"] == []
    assert parsed["rows"][0]["source_name"] == "=Acme"
    assert parsed["rows"][0]["note"] == "=Bonus"

    import_resp = await client.post(
        "/api/paycheques/import",
        json={"csv_text": csv_bytes.decode("utf-8"), "auto_create_sources": True},
    )
    assert import_resp.status_code == 200
    imp = import_resp.json()
    assert imp["imported_count"] == 0
    assert imp["skipped_duplicates"] == 1
    assert imp["created_sources"] == 0


@pytest.mark.asyncio
async def test_export_csv_money_search_matches_formatted_amounts_and_breakdown(
    client: AsyncClient,
) -> None:
    src_resp = await client.post(
        "/api/sources",
        json={"name": "SearchCo", "kind": "job", "color": "#2563eb"},
    )
    assert src_resp.status_code == 201
    src_id = src_resp.json()["id"]

    await client.post(
        "/api/paycheques",
        json={
            "source_id": src_id,
            "paid_on": "2026-09-15",
            "amount": "1500.00",
            "gross": "2000.00",
            "tax": "450.00",
            "deductions": "50.00",
            "note": "Regular pay",
        },
    )

    for query in ("$1,500", "$2,000", "450", "50.00"):
        resp = await client.get("/api/export.csv", params={"q": query})
        assert resp.status_code == 200
        assert b"SearchCo" in resp.content

    miss = await client.get("/api/export.csv", params={"q": "$9,999"})
    assert miss.status_code == 200
    assert b"SearchCo" not in miss.content


@pytest.mark.asyncio
async def test_lrm_parity_vectors() -> None:
    vectors_path = Path(__file__).resolve().parent.parent / "shared" / "lrm-parity-vectors.json"
    vectors = json.loads(vectors_path.read_text(encoding="utf-8"))
    for vec in vectors:
        src = SimpleNamespace(
            is_tax_withheld=vec["is_tax_withheld"],
            tax_reserve_bps=vec["tax_reserve_bps"],
        )
        rules = rules_for_source(
            [SimpleNamespace(**r) for r in vec["rules"]], vec.get("source_id")
        )
        reserve_cents = compute_contractor_tax_reserve_cents(
            vec["amount_cents"], src, vec["tax_cents"]
        )
        assert reserve_cents == vec["expected"]["tax_reserve_cents"], vec["name"]
        result = allocate_cents_largest_remainder(
            vec["amount_cents"] - reserve_cents,
            rules,
            tax_reserve_cents=reserve_cents,
        )
        assert (
            result["distributable_cents"] == vec["expected"]["distributable_cents"]
        ), vec["name"]
        assert (
            result["allocated_total_cents"] == vec["expected"]["allocated_total_cents"]
        ), vec["name"]
        assert result["unallocated_cents"] == vec["expected"]["unallocated_cents"], vec["name"]
        assert [
            {"rule_id": b["rule_id"], "allocated_cents": b["allocated_cents"]}
            for b in result["buckets"]
        ] == vec["expected"]["buckets"], vec["name"]


@pytest.mark.asyncio
async def test_paycheque_split_snapshots_immutability_and_stale_recalc(
    client: AsyncClient, db_session_factory: async_sessionmaker[AsyncSession]
) -> None:
    preset_resp = await client.post("/api/allocations/presets", json={"preset": "50-30-20"})
    assert preset_resp.status_code == 200

    src_resp = await client.post(
        "/api/sources",
        json={
            "name": "Contractor Snapshots",
            "kind": "other",
            "color": "#7c3aed",
            "is_tax_withheld": 0,
            "tax_reserve_bps": 2500,
        },
    )
    assert src_resp.status_code == 201
    src_id = src_resp.json()["id"]

    # Create a paycheque -> snapshots reserve (25% of $1,000 = $250) + preset rules
    p1_resp = await client.post(
        "/api/paycheques",
        json={"source_id": src_id, "paid_on": "2026-10-01", "amount": "1000.00"},
    )
    assert p1_resp.status_code == 201
    p1_id = p1_resp.json()["id"]

    state_before = (await client.get("/api/state")).json()
    p1 = next(p for p in state_before["paycheques"] if p["id"] == p1_id)
    original_splits = p1["splits"]
    assert any(s["kind"] == "tax_reserve" and s["amount_cents"] == 25000 for s in original_splits)
    bucket_rules = [s for s in original_splits if s["kind"] == "bucket"]
    assert len(bucket_rules) == 3
    assert sum(s["amount_cents"] for s in bucket_rules) == 75000

    # Mutate source tax reserve (25% -> 40%) and delete one rule; existing snapshot must stay frozen
    assert (
        await client.put(
            f"/api/sources/{src_id}",
            json={
                "name": "Contractor Snapshots",
                "kind": "other",
                "color": "#7c3aed",
                "is_tax_withheld": 0,
                "tax_reserve_bps": 4000,
            },
        )
    ).status_code == 200
    first_rule_id = bucket_rules[0]["rule_id"]
    first_rule_label = bucket_rules[0]["label"]
    assert (await client.delete(f"/api/allocations/{first_rule_id}")).status_code == 200

    p1_after_list = (await client.get("/api/paycheques")).json()
    p1_after = next(p for p in p1_after_list if p["id"] == p1_id)
    deleted_bucket = next(s for s in p1_after["splits"] if s["label"] == first_rule_label)
    assert deleted_bucket["rule_id"] is None
    assert deleted_bucket["amount_cents"] == bucket_rules[0]["amount_cents"]
    reserve_row = next(s for s in p1_after["splits"] if s["kind"] == "tax_reserve")
    assert reserve_row["amount_cents"] == 25000

    # Export CSV uses snapshotted tax_reserve (250.00), not updated 40% (400.00)
    csv_resp = await client.get("/api/export.csv", params={"q": "Contractor Snapshots"})
    assert csv_resp.status_code == 200
    assert b"250.00" in csv_resp.content
    assert b"400.00" not in csv_resp.content

    # Uncompleted split regenerates automatically when amount changes
    upd_clean = await client.put(
        f"/api/paycheques/{p1_id}",
        json={"source_id": src_id, "paid_on": "2026-10-01", "amount": "2000.00", "note": "Double"},
    )
    assert upd_clean.status_code == 200
    assert upd_clean.json() == {"ok": True, "splits_stale": False}
    p1_regen = next(p for p in (await client.get("/api/paycheques")).json() if p["id"] == p1_id)
    p1_regen_reserve = next(s for s in p1_regen["splits"] if s["kind"] == "tax_reserve")
    assert p1_regen_reserve["amount_cents"] == 80000

    # Mark one split completed -> next amount edit preserves snapshot and flags splits_stale=True
    async with db_session_factory() as session:
        split_row = (
            await session.execute(
                select(PaychequeSplit).where(PaychequeSplit.paycheque_id == p1_id)
            )
        ).scalars().first()
        assert split_row is not None
        split_row.completed_at = "2026-10-02T12:00:00Z"
        await session.commit()

    upd_stale = await client.put(
        f"/api/paycheques/{p1_id}",
        json={"source_id": src_id, "paid_on": "2026-10-01", "amount": "500.00", "note": "Shrink"},
    )
    assert upd_stale.status_code == 200
    assert upd_stale.json() == {"ok": True, "splits_stale": True}
    p1_stale = next(p for p in (await client.get("/api/paycheques")).json() if p["id"] == p1_id)
    p1_stale_reserve = next(s for s in p1_stale["splits"] if s["kind"] == "tax_reserve")
    assert p1_stale_reserve["amount_cents"] == 80000

    recalc = await client.post(f"/api/paycheques/{p1_id}/splits/recalculate")
    assert recalc.status_code == 200
    recalc_splits = recalc.json()
    assert next(s for s in recalc_splits if s["kind"] == "tax_reserve")["amount_cents"] == 20000
    assert all(s["completed_at"] is None for s in recalc_splits)


@pytest.mark.asyncio
async def test_paycheque_splits_backfill_idempotency(
    client: AsyncClient, db_session_factory: async_sessionmaker[AsyncSession]
) -> None:
    preset_resp = await client.post("/api/allocations/presets", json={"preset": "50-30-20"})
    assert preset_resp.status_code == 200
    async with db_session_factory() as session:
        owner_id = (await session.execute(select(User.id).limit(1))).scalar_one()
        legacy = Paycheque(
            user_id=owner_id,
            source_id=1,
            paid_on="2025-05-01",
            amount_cents=100000,
            note="Legacy row",
        )
        session.add(legacy)
        await session.commit()
        legacy_id = legacy.id

    first = await client.post("/api/paycheques/splits/backfill")
    assert first.status_code == 200
    assert first.json()["backfilled_count"] >= 1

    paycheques = (await client.get("/api/paycheques")).json()
    legacy_after = next(p for p in paycheques if p["id"] == legacy_id)
    assert len(legacy_after["splits"]) > 0
    assert all(s["completed_at"] is None for s in legacy_after["splits"])

    second = await client.post("/api/paycheques/splits/backfill")
    assert second.status_code == 200
    assert second.json() == {"ok": True, "backfilled_count": 0}


@pytest.mark.asyncio
async def test_paycheque_split_completion_and_cross_user_isolation(
    client: AsyncClient, db_session_factory: async_sessionmaker[AsyncSession]
) -> None:
    preset = await client.post("/api/allocations/presets", json={"preset": "50-30-20"})
    assert preset.status_code == 200

    p_resp = await client.post(
        "/api/paycheques",
        json={"source_id": 1, "paid_on": "2026-12-01", "amount": "1000.00"},
    )
    assert p_resp.status_code == 201
    p_id = p_resp.json()["id"]

    paycheques = (await client.get("/api/paycheques")).json()
    p = next(item for item in paycheques if item["id"] == p_id)
    split_ids = [s["id"] for s in p["splits"]]
    assert len(split_ids) == 3

    # Single toggle on + off via PATCH
    toggled = await client.patch(
        f"/api/paycheques/{p_id}/splits/{split_ids[0]}",
        json={"completed": True},
    )
    assert toggled.status_code == 200
    assert toggled.json()["completed_at"] is not None

    untoggled = await client.patch(
        f"/api/paycheques/{p_id}/splits/{split_ids[0]}",
        json={"completed": False},
    )
    assert untoggled.status_code == 200
    assert untoggled.json()["completed_at"] is None

    # Bulk complete + all-or-nothing rollback when a missing ID is included
    bad_bulk = await client.post(
        "/api/paycheques/splits/complete",
        json={"split_ids": [split_ids[0], 99999999], "completed": True},
    )
    assert bad_bulk.status_code == 404
    paycheques_after = (await client.get("/api/paycheques")).json()
    after_bad = next(item for item in paycheques_after if item["id"] == p_id)
    assert all(s["completed_at"] is None for s in after_bad["splits"])

    bulk = await client.post(
        "/api/paycheques/splits/complete",
        json={"split_ids": split_ids, "completed": True},
    )
    assert bulk.status_code == 200
    assert bulk.json()["updated_count"] == 3
    assert all(s["completed_at"] is not None for s in bulk.json()["splits"])

    # Create a second user and ensure cross-user access is rejected with 404
    async with db_session_factory() as session:
        other = User(
            email="other-split-user@example.com",
            name="Other User",
            password_hash="scrypt$test",
            created_at=datetime.now(UTC).isoformat(),
            role=UserRole.USER.value,
        )
        session.add(other)
        await session.commit()
        other_token = create_access_token(
            other.id,
            other.email,
            other.password_hash,
            token_version=other.token_version,
            role=other.role,
        )

    other_headers = {"Authorization": f"Bearer {other_token}"}
    assert (
        await client.patch(
            f"/api/paycheques/{p_id}/splits/{split_ids[0]}",
            json={"completed": False},
            headers=other_headers,
        )
    ).status_code == 404
    assert (
        await client.post(
            "/api/paycheques/splits/complete",
            json={"split_ids": split_ids, "completed": False},
            headers=other_headers,
        )
    ).status_code == 404


@pytest.mark.asyncio
async def test_allocations_batch_rebalance_reorder_and_restore(client: AsyncClient) -> None:
    preset = await client.post("/api/allocations/presets", json={"preset": "50-30-20"})
    assert preset.status_code == 200
    initial = (await client.get("/api/allocations")).json()
    rules = initial["allocations"]
    assert initial["total_active_bps"] == 10000
    assert len(rules) == 3

    # L20: at 100%, rebalancing 50/20/30 -> 55/15/30 AND reversing sort order succeeds atomically
    rebalanced = await client.put(
        "/api/allocations/batch",
        json={
            "rules": [
                {"id": rules[2]["id"], "weight_bps": 3000, "active": 1, "sort_order": 1},
                {"id": rules[0]["id"], "weight_bps": 5500, "active": 1, "sort_order": 2},
                {"id": rules[1]["id"], "weight_bps": 1500, "active": 1, "sort_order": 3},
            ]
        },
    )
    assert rebalanced.status_code == 200
    rebalanced_rules = rebalanced.json()["allocations"]
    assert [r["id"] for r in rebalanced_rules] == [rules[2]["id"], rules[0]["id"], rules[1]["id"]]
    assert rebalanced.json()["total_active_bps"] == 10000

    # Over-100% batch must fail 400 and leave DB untouched
    over = await client.put(
        "/api/allocations/batch",
        json={
            "rules": [
                {"id": rules[0]["id"], "weight_bps": 6000, "active": 1, "sort_order": 2},
                {"id": rules[1]["id"], "weight_bps": 2000, "active": 1, "sort_order": 3},
            ]
        },
    )
    assert over.status_code == 400
    after_over = (await client.get("/api/allocations")).json()
    assert next(r for r in after_over["allocations"] if r["id"] == rules[0]["id"])[
        "weight_bps"
    ] == 5500

    # Applying another preset and calling POST /api/allocations/restore brings back custom rules
    assert (
        await client.post("/api/allocations/presets", json={"preset": "aggressive-saver"})
    ).status_code == 200
    restored = await client.post(
        "/api/allocations/restore",
        json={
            "rules": [
                {
                    "name": r["name"],
                    "category": r["category"],
                    "weight_bps": r["weight_bps"],
                    "color": r["color"],
                    "sort_order": r["sort_order"],
                    "active": r["active"],
                }
                for r in rebalanced_rules
            ]
        },
    )
    assert restored.status_code == 200
    assert [r["name"] for r in restored.json()["allocations"]] == [
        r["name"] for r in rebalanced_rules
    ]
    assert restored.json()["total_active_bps"] == 10000


@pytest.mark.asyncio
async def test_import_batch_undo_and_completed_split_guard(
    client: AsyncClient, db_session_factory: async_sessionmaker[AsyncSession]
) -> None:
    assert (
        await client.post("/api/allocations/presets", json={"preset": "50-30-20"})
    ).status_code == 200

    imp = await client.post(
        "/api/paycheques/import",
        json={
            "rows": [
                {"source_name": "Kung Fu Tea", "paid_on": "2026-12-01", "amount": "410.00"},
                {"source_name": "Kung Fu Tea", "paid_on": "2026-12-02", "amount": "420.00"},
            ],
            "auto_create_sources": False,
        },
    )
    assert imp.status_code == 200
    imp_data = imp.json()
    assert imp_data["imported_count"] == 2
    batch_id = imp_data["import_log_id"]
    assert isinstance(batch_id, int) and batch_id > 0

    paycheques = (await client.get("/api/paycheques")).json()
    batch_items = [p for p in paycheques if p["import_log_id"] == batch_id]
    assert len(batch_items) == 2

    # Cross-user undo is rejected with 404 without touching the batch
    async with db_session_factory() as session:
        other = User(
            email="other-undo-user@example.com",
            name="Other Undo",
            password_hash="scrypt$test",
            created_at=datetime.now(UTC).isoformat(),
            role=UserRole.USER.value,
        )
        session.add(other)
        await session.commit()
        other_token = create_access_token(
            other.id,
            other.email,
            other.password_hash,
            token_version=other.token_version,
            role=other.role,
        )
    assert (
        await client.delete(
            f"/api/paycheques/import-batches/{batch_id}",
            headers={"Authorization": f"Bearer {other_token}"},
        )
    ).status_code == 404

    # Completed split blocks undo unless ?force=true
    first_item = batch_items[0]
    first_split_id = first_item["splits"][0]["id"]
    assert (
        await client.patch(
            f"/api/paycheques/{first_item['id']}/splits/{first_split_id}",
            json={"completed": True},
        )
    ).status_code == 200

    blocked = await client.delete(f"/api/paycheques/import-batches/{batch_id}")
    assert blocked.status_code == 409
    assert blocked.json()["completed_split_count"] == 1

    forced = await client.delete(
        f"/api/paycheques/import-batches/{batch_id}", params={"force": "true"}
    )
    assert forced.status_code == 200
    assert forced.json() == {"ok": True, "deleted_count": 2}

    after_undo = (await client.get("/api/paycheques")).json()
    assert not any(p["import_log_id"] == batch_id for p in after_undo)

    async with db_session_factory() as session:
        audit_rows = (
            await session.execute(
                select(AuditLog).where(
                    AuditLog.action == "paycheques.import_batch_undo",
                    AuditLog.target_id == str(batch_id),
                )
            )
        ).scalars().all()
        assert len(audit_rows) == 1


@pytest.mark.asyncio
async def test_bulk_paycheques_delete_and_reassign(
    client: AsyncClient, db_session_factory: async_sessionmaker[AsyncSession]
) -> None:
    assert (
        await client.post("/api/allocations/presets", json={"preset": "50-30-20"})
    ).status_code == 200
    target_src = await client.post(
        "/api/sources",
        json={
            "name": "Bulk Target Contractor",
            "kind": "other",
            "color": "#7c3aed",
            "is_tax_withheld": 0,
            "tax_reserve_bps": 2500,
        },
    )
    assert target_src.status_code == 201
    target_src_id = target_src.json()["id"]

    imp = await client.post(
        "/api/paycheques/import",
        json={
            "rows": [
                {"source_name": "Kung Fu Tea", "paid_on": "2026-11-05", "amount": "1000.00"},
                {"source_name": "Kung Fu Tea", "paid_on": "2026-11-06", "amount": "1000.00"},
            ],
            "auto_create_sources": False,
        },
    )
    assert imp.status_code == 200
    batch_id = imp.json()["import_log_id"]
    all_ps = (await client.get("/api/paycheques")).json()
    target_ps = sorted(
        (p for p in all_ps if p["import_log_id"] == batch_id),
        key=lambda p: p["paid_on"],
    )
    p_completed, p_open = target_ps[0], target_ps[1]

    # Mark first paycheque's first split completed
    assert (
        await client.patch(
            f"/api/paycheques/{p_completed['id']}/splits/{p_completed['splits'][0]['id']}",
            json={"completed": True},
        )
    ).status_code == 200

    # All-or-nothing check: mixing valid ID and missing ID returns 404 with no changes
    bad_bulk = await client.post(
        "/api/paycheques/bulk",
        json={"action": "reassign", "ids": [p_open["id"], 9999999], "source_id": target_src_id},
    )
    assert bad_bulk.status_code == 404

    # Reassign both: clears import_hash, regenerates p_open splits, keeps p_completed stale
    reassign = await client.post(
        "/api/paycheques/bulk",
        json={
            "action": "reassign",
            "ids": [p_completed["id"], p_open["id"]],
            "source_id": target_src_id,
        },
    )
    assert reassign.status_code == 200
    assert reassign.json() == {"ok": True, "affected_count": 2, "splits_stale_count": 1}

    after_reassign = {p["id"]: p for p in (await client.get("/api/paycheques")).json()}
    assert after_reassign[p_open["id"]]["source_id"] == target_src_id
    assert any(
        s["kind"] == "tax_reserve" and s["amount_cents"] == 25000
        for s in after_reassign[p_open["id"]]["splits"]
    )
    assert not any(
        s["kind"] == "tax_reserve" for s in after_reassign[p_completed["id"]]["splits"]
    )

    async with db_session_factory() as session:
        hashes = (
            await session.execute(
                select(Paycheque.import_hash).where(
                    Paycheque.id.in_([p_completed["id"], p_open["id"]])
                )
            )
        ).scalars().all()
        assert hashes == [None, None]

    # Bulk delete
    bulk_del = await client.post(
        "/api/paycheques/bulk",
        json={"action": "delete", "ids": [p_completed["id"], p_open["id"]]},
    )
    assert bulk_del.status_code == 200
    assert bulk_del.json() == {"ok": True, "affected_count": 2, "splits_stale_count": 0}
    after_del = {p["id"] for p in (await client.get("/api/paycheques")).json()}
    assert p_completed["id"] not in after_del and p_open["id"] not in after_del


@pytest.mark.asyncio
async def test_parse_duplicate_preview_and_forced_duplicate_import(client: AsyncClient) -> None:
    # Manual entry has import_hash = None (L22b); imported entry has import_hash set
    manual = await client.post(
        "/api/paycheques",
        json={"source_id": 1, "paid_on": "2026-10-10", "amount": "555.00"},
    )
    assert manual.status_code == 201
    manual_id = manual.json()["id"]

    imp1 = await client.post(
        "/api/paycheques/import",
        json={
            "rows": [{"source_name": "Kung Fu Tea", "paid_on": "2026-10-11", "amount": "666.00"}],
            "auto_create_sources": False,
        },
    )
    assert imp1.status_code == 200
    all_ps = (await client.get("/api/paycheques")).json()
    imported_id = next(
        p["id"]
        for p in all_ps
        if p["source_id"] == 1 and p["paid_on"] == "2026-10-11" and p["amount_cents"] == 66600
    )

    csv_bytes = (
        b"source,date,amount\n"
        b"Kung Fu Tea,2026-10-10,555.00\n"
        b"Kung Fu Tea,2026-10-11,666.00\n"
        b"Kung Fu Tea,2026-10-12,777.00\n"
    )
    parsed = await client.post(
        "/api/paycheques/parse",
        files={"file": ("dups.csv", csv_bytes, "text/csv")},
    )
    assert parsed.status_code == 200
    parsed_rows = parsed.json()["rows"]
    assert parsed_rows[0]["duplicate_of"] == manual_id
    assert parsed_rows[1]["duplicate_of"] == imported_id
    assert parsed_rows[2]["duplicate_of"] is None

    # Default import skips the two existing rows
    normal_imp = await client.post(
        "/api/paycheques/import",
        json={"rows": parsed_rows, "auto_create_sources": False},
    )
    assert normal_imp.status_code == 200
    assert normal_imp.json()["imported_count"] == 1
    assert normal_imp.json()["skipped_duplicates"] == 2

    # Forcing duplicates inserts both with suffixed import_hash values without 400/500 collision
    forced_rows = [
        {**parsed_rows[0], "allow_duplicate": True},
        {**parsed_rows[1], "allow_duplicate": True},
    ]
    forced_imp = await client.post(
        "/api/paycheques/import",
        json={"rows": forced_rows, "auto_create_sources": False},
    )
    assert forced_imp.status_code == 200
    assert forced_imp.json()["imported_count"] == 2
    assert forced_imp.json()["skipped_duplicates"] == 0


@pytest.mark.asyncio
async def test_large_sheet_total_rows_and_server_remap(client: AsyncClient) -> None:
    lines = ["employer,pay_date,net_pay"]
    for idx in range(1, 251):
        month = (idx - 1) // 28 + 1
        day = (idx - 1) % 28 + 1
        lines.append(f"Kung Fu Tea,2026-{month:02d}-{day:02d},{100 + idx}.00")
    csv_bytes = ("\n".join(lines) + "\n").encode("utf-8")

    parsed = await client.post(
        "/api/paycheques/parse",
        files={"file": ("large.csv", csv_bytes, "text/csv")},
    )
    assert parsed.status_code == 200
    body = parsed.json()
    assert len(body["rows"]) == 250
    assert len(body["sheets"]) == 1
    assert len(body["sheets"][0]["raw_rows"]) == 200
    assert body["sheets"][0]["total_rows"] == 251

    override = {
        "headerRowIndex": 0,
        "defaultSource": "",
        "defaultYear": 2026,
        "defaultNote": "Remapped full sheet",
        "mapping": {"source_name": 0, "paid_on": 1, "amount": 2},
    }
    remapped = await client.post(
        "/api/paycheques/parse/remap",
        data={
            "sheet_name": body["sheets"][0]["name"],
            "override_json": json.dumps(override),
        },
        files={"file": ("large.csv", csv_bytes, "text/csv")},
    )
    assert remapped.status_code == 200
    remapped_body = remapped.json()
    assert remapped_body["total_rows"] == 251
    assert len(remapped_body["rows"]) == 250
    assert remapped_body["rows"][-1]["note"] == "Remapped full sheet"
    assert remapped_body["rows"][-1]["amount"] == "350.00"


async def _other_user_headers(
    db_session_factory: async_sessionmaker[AsyncSession], email: str
) -> tuple[int, dict[str, str]]:
    async with db_session_factory() as session:
        other = User(
            email=email,
            name="Other User",
            password_hash="scrypt$test",
            created_at=datetime.now(UTC).isoformat(),
            role=UserRole.USER.value,
        )
        session.add(other)
        await session.commit()
        token = create_access_token(
            other.id,
            other.email,
            other.password_hash,
            token_version=other.token_version,
            role=other.role,
        )
        return other.id, {"Authorization": f"Bearer {token}"}


@pytest.mark.asyncio
async def test_source_merge_moves_paycheques_aliases_and_deletes_source(
    client: AsyncClient, db_session_factory: async_sessionmaker[AsyncSession]
) -> None:
    assert (
        await client.post("/api/allocations/presets", json={"preset": "50-30-20"})
    ).status_code == 200
    typo = await client.post("/api/sources", json={"name": "Acme Crop", "kind": "job"})
    target = await client.post(
        "/api/sources",
        json={"name": "Acme Corp", "kind": "other", "is_tax_withheld": 0, "tax_reserve_bps": 2000},
    )
    typo_id, target_id = typo.json()["id"], target.json()["id"]

    imp = await client.post(
        "/api/paycheques/import",
        json={
            "rows": [
                {
                    "source_name": "Acme Crop",
                    "raw_source_name": "ACME CROP LTD",
                    "paid_on": "2026-11-05",
                    "amount": "1000.00",
                },
                {"source_name": "Acme Crop", "paid_on": "2026-11-19", "amount": "1000.00"},
            ],
            "auto_create_sources": False,
        },
    )
    assert imp.status_code == 200 and imp.json()["imported_count"] == 2
    typo_ps = sorted(
        (p for p in (await client.get("/api/paycheques")).json() if p["source_id"] == typo_id),
        key=lambda p: p["paid_on"],
    )
    p_done, p_open = typo_ps
    assert (
        await client.patch(
            f"/api/paycheques/{p_done['id']}/splits/{p_done['splits'][0]['id']}",
            json={"completed": True},
        )
    ).status_code == 200

    aliases = await client.get(f"/api/sources/{typo_id}/aliases")
    assert [a["raw_name"] for a in aliases.json()] == ["ACME CROP LTD"]

    self_merge = await client.post(
        f"/api/sources/{typo_id}/merge", json={"target_source_id": typo_id}
    )
    assert self_merge.status_code == 400

    _, other_headers = await _other_user_headers(db_session_factory, "merge-other@example.com")
    foreign = await client.post(
        "/api/sources", json={"name": "Foreign Co"}, headers=other_headers
    )
    cross = await client.post(
        f"/api/sources/{typo_id}/merge", json={"target_source_id": foreign.json()["id"]}
    )
    assert cross.status_code == 404
    assert (
        await client.post(
            f"/api/sources/{typo_id}/merge",
            json={"target_source_id": target_id},
            headers=other_headers,
        )
    ).status_code == 404

    merged = await client.post(
        f"/api/sources/{typo_id}/merge", json={"target_source_id": target_id}
    )
    assert merged.status_code == 200
    assert merged.json() == {
        "ok": True,
        "moved_count": 2,
        "alias_count": 2,
        "splits_stale_count": 1,
        "dropped_rules_count": 0,
    }

    sources = {s["id"]: s for s in (await client.get("/api/sources")).json()}
    assert typo_id not in sources
    after = {p["id"]: p for p in (await client.get("/api/paycheques")).json()}
    assert after[p_done["id"]]["source_id"] == target_id
    assert after[p_open["id"]]["source_id"] == target_id
    assert any(
        s["kind"] == "tax_reserve" and s["amount_cents"] == 20000
        for s in after[p_open["id"]]["splits"]
    )
    assert any(s["completed_at"] for s in after[p_done["id"]]["splits"])

    target_aliases = await client.get(f"/api/sources/{target_id}/aliases")
    assert [a["raw_name"] for a in target_aliases.json()] == ["Acme Crop", "ACME CROP LTD"]

    async with db_session_factory() as session:
        hashes = (
            await session.execute(
                select(Paycheque.import_hash).where(
                    Paycheque.id.in_([p_done["id"], p_open["id"]])
                )
            )
        ).scalars().all()
        assert hashes == [None, None]
        audit = (
            await session.execute(select(AuditLog).where(AuditLog.action == "sources.merge"))
        ).scalar_one()
        assert str(audit.target_id) == str(typo_id)

    # The merged name now routes imports to the target.
    reimport = await client.post(
        "/api/paycheques/import",
        json={
            "rows": [{"source_name": "Acme Crop", "paid_on": "2026-12-03", "amount": "50.00"}],
            "auto_create_sources": False,
        },
    )
    assert reimport.json()["imported_count"] == 1
    assert reimport.json()["created_sources"] == 0


@pytest.mark.asyncio
async def test_source_alias_list_and_delete_are_user_scoped(
    client: AsyncClient, db_session_factory: async_sessionmaker[AsyncSession]
) -> None:
    src = await client.post("/api/sources", json={"name": "Alias Owner"})
    src_id = src.json()["id"]
    async with db_session_factory() as session:
        owner_id = (
            await session.execute(select(Source.user_id).where(Source.id == src_id))
        ).scalar_one()
        session.add_all(
            [
                SourceAlias(user_id=owner_id, raw_name="zeta payroll", source_id=src_id),
                SourceAlias(user_id=owner_id, raw_name="Alpha Pay", source_id=src_id),
            ]
        )
        await session.commit()

    listed = (await client.get(f"/api/sources/{src_id}/aliases")).json()
    assert [a["raw_name"] for a in listed] == ["Alpha Pay", "zeta payroll"]

    _, other_headers = await _other_user_headers(db_session_factory, "alias-other@example.com")
    assert (
        await client.get(f"/api/sources/{src_id}/aliases", headers=other_headers)
    ).status_code == 404
    assert (
        await client.delete(f"/api/sources/aliases/{listed[0]['id']}", headers=other_headers)
    ).status_code == 404

    assert (await client.delete(f"/api/sources/aliases/{listed[0]['id']}")).status_code == 200
    remaining = (await client.get(f"/api/sources/{src_id}/aliases")).json()
    assert [a["raw_name"] for a in remaining] == ["zeta payroll"]
    assert (await client.delete(f"/api/sources/aliases/{listed[0]['id']}")).status_code == 404


@pytest.mark.asyncio
async def test_currency_setting_export_column_and_foreign_currency_warning(
    client: AsyncClient,
) -> None:
    state = (await client.get("/api/state")).json()
    assert "currency" not in state["settings"]

    assert (
        await client.put("/api/settings/currency", json={"currency": "JPY"})
    ).status_code in (400, 422)
    assert (
        await client.put("/api/settings/currency", json={"currency": "USD"})
    ).status_code == 200
    assert (await client.get("/api/state")).json()["settings"]["currency"] == "USD"

    export = await client.get("/api/export.csv", params={"year": "2026"})
    lines = export.text.strip().splitlines()
    assert lines[0].split(",")[-1] == "currency"
    assert all(line.endswith(",USD") for line in lines[1:])
    reparsed = (await _upload(client, "roundtrip.csv", export.content)).json()
    assert reparsed["unmapped_columns"] == []

    csv_bytes = (
        b"date,source,amount\n"
        b"2026-11-01,Kung Fu Tea,1500.00 EUR\n"
        b"2026-11-15,Kung Fu Tea,1500.00 USD\n"
    )
    rows = (await _upload(client, "fx.csv", csv_bytes)).json()["rows"]
    assert rows[0]["detected_currency"] == "EUR"
    assert "Amount was in EUR; ChequeMate doesn't convert currencies." in rows[0]["warnings"]
    assert not any("convert currencies" in w for w in rows[1]["warnings"])


@pytest.mark.asyncio
async def test_tax_summary_csv_per_source_totals_and_reserves(client: AsyncClient) -> None:
    import csv as _csv

    t4 = await client.post("/api/sources", json={"name": "=T4 Employer", "kind": "job"})
    gig = await client.post(
        "/api/sources",
        json={"name": "Gig Co", "kind": "other", "is_tax_withheld": 0, "tax_reserve_bps": 2000},
    )
    t4_id, gig_id = t4.json()["id"], gig.json()["id"]
    for body in (
        {"source_id": t4_id, "paid_on": "2025-03-01", "amount": "1000.00", "gross": "1500.00",
         "tax": "300.00", "deductions": "150.00"},
        {"source_id": t4_id, "paid_on": "2025-03-15", "amount": "1000.00"},
        {"source_id": gig_id, "paid_on": "2025-04-01", "amount": "500.00"},
        {"source_id": gig_id, "paid_on": "2025-04-15", "amount": "250.00"},
        {"source_id": gig_id, "paid_on": "2024-12-31", "amount": "999.00"},
    ):
        assert (await client.post("/api/paycheques", json=body)).status_code == 201

    gig_ps = [
        p
        for p in (await client.get("/api/paycheques")).json()
        if p["source_id"] == gig_id and p["paid_on"] == "2025-04-01"
    ]
    reserve = next(s for s in gig_ps[0]["splits"] if s["kind"] == "tax_reserve")
    assert (
        await client.patch(
            f"/api/paycheques/{gig_ps[0]['id']}/splits/{reserve['id']}",
            json={"completed": True},
        )
    ).status_code == 200

    assert (await client.get("/api/export/tax-summary.csv")).status_code in (400, 422)
    resp = await client.get("/api/export/tax-summary.csv", params={"year": 2025})
    assert resp.status_code == 200
    assert "chequemate-tax-summary-2025.csv" in resp.headers["content-disposition"]
    table = list(_csv.reader(io.StringIO(resp.text)))
    assert table[0][5] == "Gross (CAD)" and table[0][-1] == "Reserve set aside (CAD)"
    by_name = {r[0]: r for r in table[1:]}
    t4_row = by_name["'=T4 Employer"]
    assert t4_row[2] == "Withheld at source"
    assert t4_row[3:] == ["2", "1", "2500.00", "300.00", "150.00", "50.00", "2000.00", "0.00",
                          "0.00", "0.00"]
    gig_row = by_name["Gig Co"]
    assert gig_row[2] == "Untaxed (set aside yourself)"
    assert gig_row[3:] == ["2", "0", "750.00", "0.00", "0.00", "0.00", "750.00", "0.00",
                           "150.00", "100.00"]
    total = table[-1]
    assert total[0] == "Total"
    assert total[3] == str(sum(int(r[3]) for r in table[1:-1]))
    numeric = table[1:-1]
    for col in range(5, 13):
        assert total[col] == f"{sum(int(round(float(r[col]) * 100)) for r in numeric) / 100:.2f}"


async def _make_user(
    db_session_factory: async_sessionmaker[AsyncSession],
    email: str,
    *,
    password: str | None = "Delete-me-123",
    role: str = UserRole.USER.value,
) -> tuple[int, dict[str, str]]:
    from src.auth.utils import hash_password

    async with db_session_factory() as session:
        user = User(
            email=email,
            name="Throwaway",
            password_hash=hash_password(password) if password else "",
            created_at=datetime.now(UTC).isoformat(),
            role=role,
        )
        session.add(user)
        await session.commit()
        token = create_access_token(
            user.id, user.email, user.password_hash, token_version=user.token_version, role=role
        )
        return user.id, {"Authorization": f"Bearer {token}"}


@pytest.mark.asyncio
async def test_account_backup_json_contents_and_secrets_excluded(
    client: AsyncClient, db_session_factory: async_sessionmaker[AsyncSession]
) -> None:
    resp = await client.get("/api/export/account.json")
    assert resp.status_code == 200
    assert "chequemate-backup-" in resp.headers["content-disposition"]
    body = resp.json()
    assert body["format"] == "chequemate-backup" and body["version"] == 1
    for key in ("profile", "settings", "sources", "aliases", "allocation_rules", "paycheques"):
        assert key in body
    assert body["paycheques"]
    assert all(isinstance(p["amount_cents"], int) for p in body["paycheques"])
    assert "splits" in body["paycheques"][0]
    raw = resp.text.lower()
    assert "password_hash" not in raw and "token" not in raw
    async with db_session_factory() as session:
        audit = (
            await session.execute(select(AuditLog).where(AuditLog.action == "account.export"))
        ).scalar_one()
        assert audit.target_id is not None


@pytest.mark.asyncio
async def test_delete_me_password_confirm_demo_and_last_admin_guards(
    client: AsyncClient, db_session_factory: async_sessionmaker[AsyncSession]
) -> None:
    demo = await client.request("DELETE", "/api/auth/me", json={"confirm": "DELETE"})
    assert demo.status_code == 403

    uid, headers = await _make_user(db_session_factory, "delete-me@example.com")
    src = await client.post("/api/sources", json={"name": "Doomed Co"}, headers=headers)
    assert (
        await client.post(
            "/api/paycheques",
            json={"source_id": src.json()["id"], "paid_on": "2026-01-02", "amount": "10.00"},
            headers=headers,
        )
    ).status_code == 201
    wrong = await client.request(
        "DELETE", "/api/auth/me", json={"password": "nope"}, headers=headers
    )
    assert wrong.status_code == 400
    ok = await client.request(
        "DELETE", "/api/auth/me", json={"password": "Delete-me-123"}, headers=headers
    )
    assert ok.status_code == 204
    assert 'max-age=0' in ok.headers["set-cookie"].lower()
    assert (await client.get("/api/state", headers=headers)).status_code == 401
    async with db_session_factory() as session:
        assert await session.get(User, uid) is None
        left = (
            await session.execute(
                select(func.count()).select_from(Source).where(Source.user_id == uid)
            )
        ).scalar_one()
        assert left == 0

    _, oauth_headers = await _make_user(db_session_factory, "oauth-only@example.com", password=None)
    assert (
        await client.request("DELETE", "/api/auth/me", json={}, headers=oauth_headers)
    ).status_code == 400
    assert (
        await client.request(
            "DELETE", "/api/auth/me", json={"confirm": "DELETE"}, headers=oauth_headers
        )
    ).status_code == 204

    _, admin_headers = await _make_user(
        db_session_factory, "solo-admin@example.com", role=UserRole.ADMIN.value
    )
    solo = await client.request(
        "DELETE", "/api/auth/me", json={"password": "Delete-me-123"}, headers=admin_headers
    )
    assert solo.status_code == 403


@pytest.mark.asyncio
async def test_password_reset_disabled_without_smtp(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(settings, "SMTP_HOST", None)
    assert (await client.get("/api/auth/providers")).json()["password_reset"] is False
    assert (
        await client.post("/api/auth/forgot-password", json={"email": "a@example.com"})
    ).status_code == 404
    assert (
        await client.post(
            "/api/auth/reset-password", json={"token": "x" * 32, "new_password": "Newpass-123"}
        )
    ).status_code == 404


@pytest.mark.asyncio
async def test_forgot_and_reset_password_flow_rate_limit_and_revocation(
    client: AsyncClient,
    db_session_factory: async_sessionmaker[AsyncSession],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    from src.auth import password_reset
    from src.auth.models import PasswordResetToken

    monkeypatch.setattr(settings, "SMTP_HOST", "smtp.test")
    password_reset._attempts.clear()
    sent: list[tuple[str, str]] = []
    monkeypatch.setattr(
        password_reset, "send_reset_email", lambda to, link: sent.append((to, link))
    )
    assert (await client.get("/api/auth/providers")).json()["password_reset"] is True

    uid, old_headers = await _make_user(db_session_factory, "forgot@example.com")
    unknown = await client.post("/api/auth/forgot-password", json={"email": "nobody@example.com"})
    known = await client.post("/api/auth/forgot-password", json={"email": "Forgot@Example.com"})
    assert unknown.status_code == known.status_code == 200
    assert unknown.json() == known.json()
    assert len(sent) == 1 and sent[0][0] == "forgot@example.com"
    raw = sent[0][1].split("token=", 1)[1]

    async with db_session_factory() as session:
        row = (await session.execute(select(PasswordResetToken))).scalar_one()
        assert row.token_hash != raw and row.user_id == uid

    weak = await client.post("/api/auth/reset-password", json={"token": raw, "new_password": "x"})
    assert weak.status_code in (400, 422)
    done = await client.post(
        "/api/auth/reset-password", json={"token": raw, "new_password": "Brand-new-pass1"}
    )
    assert done.status_code == 200
    assert (await client.get("/api/auth/me", headers=old_headers)).status_code == 401
    login = await client.post(
        "/api/auth/login", json={"email": "forgot@example.com", "password": "Brand-new-pass1"}
    )
    assert login.status_code == 200
    reuse = await client.post(
        "/api/auth/reset-password", json={"token": raw, "new_password": "Another-pass12"}
    )
    assert reuse.status_code == 400

    async with db_session_factory() as session:
        session.add(
            PasswordResetToken(
                user_id=uid,
                token_hash=password_reset.hash_reset_token("e" * 40),
                expires_at="2000-01-01T00:00:00+00:00",
                created_at="2000-01-01T00:00:00+00:00",
            )
        )
        await session.commit()
    expired = await client.post(
        "/api/auth/reset-password", json={"token": "e" * 40, "new_password": "Expired-pass1"}
    )
    assert expired.status_code == 400

    password_reset._attempts.clear()
    # Different accounts from the same Next.js proxy IP must not lock each other out.
    codes = [
        (await client.post("/api/auth/forgot-password", json={"email": f"x{i}@example.com"}))
        .status_code
        for i in range(11)
    ]
    assert codes == [200] * 11

    # Same email stops sending after EMAIL_LIMIT_PER_HOUR while returning identical 200 responses.
    sent.clear()
    _, u_headers = await _make_user(db_session_factory, "cap@example.com")
    for _ in range(4):
        res = await client.post("/api/auth/forgot-password", json={"email": "cap@example.com"})
        assert res.status_code == 200
    assert len(sent) == password_reset.EMAIL_LIMIT_PER_HOUR

    # Password change via profile and logout-all invalidate any unused reset tokens.
    token_before_change = sent[-1][1].split("token=", 1)[1]
    assert (
        await client.put(
            "/api/auth/profile",
            headers=u_headers,
            json={
                "name": "Cap User",
                "current_password": "Delete-me-123",
                "new_password": "Changed-Pass-123!",
            },
        )
    ).status_code == 200
    assert (
        await client.post(
            "/api/auth/reset-password",
            json={"token": token_before_change, "new_password": "Attacker-Pass-123!"},
        )
    ).status_code == 400

    password_reset._attempts.clear()
    sent.clear()
    res_forgot = await client.post("/api/auth/forgot-password", json={"email": "cap@example.com"})
    assert res_forgot.status_code == 200
    token_before_logout = sent[-1][1].split("token=", 1)[1]
    login2 = await client.post(
        "/api/auth/login", json={"email": "cap@example.com", "password": "Changed-Pass-123!"}
    )
    assert login2.status_code == 200
    assert (
        await client.post(
            "/api/auth/logout-all",
            headers={"Authorization": f"Bearer {login2.json()['token']}"},
        )
    ).status_code == 200
    assert (
        await client.post(
            "/api/auth/reset-password",
            json={"token": token_before_logout, "new_password": "Attacker-Pass-456!"},
        )
    ).status_code == 400
    password_reset._attempts.clear()


@pytest.mark.asyncio
async def test_allocation_rules_fixed_and_source_scope_constraints(
    client: AsyncClient, db_session_factory: async_sessionmaker[AsyncSession]
) -> None:
    assert (
        await client.post("/api/allocations/presets", json={"preset": "50-30-20"})
    ).status_code == 200
    rent = await client.post(
        "/api/allocations",
        json={"name": "Rent", "category": "essentials", "fixed_cents": 150000,
              "color": "#2563eb", "sort_order": 0},
    )
    assert rent.status_code == 201
    listed = (await client.get("/api/allocations")).json()
    rent_row = next(r for r in listed["allocations"] if r["name"] == "Rent")
    assert rent_row["fixed_cents"] == 150000 and rent_row["weight_bps"] is None
    assert listed["total_active_bps"] == 10000

    gig = (await client.post("/api/sources", json={"name": "Scoped Gig"})).json()["id"]
    spare = (await client.post("/api/sources", json={"name": "Spare Gig"})).json()["id"]
    scoped = await client.post(
        "/api/allocations",
        json={"name": "Gig invest", "category": "investments", "percentage": 100,
              "source_id": gig, "color": "#0d7480"},
    )
    assert scoped.status_code == 201
    over = await client.post(
        "/api/allocations",
        json={"name": "Gig extra", "category": "savings", "weight_bps": 1,
              "source_id": gig, "color": "#0d7480"},
    )
    assert over.status_code == 400

    _, other_headers = await _other_user_headers(db_session_factory, "alloc-other@example.com")
    foreign = (
        await client.post("/api/sources", json={"name": "Not yours"}, headers=other_headers)
    ).json()["id"]
    assert (
        await client.post(
            "/api/allocations",
            json={"name": "Sneaky", "category": "savings", "weight_bps": 100,
                  "source_id": foreign, "color": "#0d7480"},
        )
    ).status_code == 404

    gig_pay = await client.post(
        "/api/paycheques", json={"source_id": gig, "paid_on": "2026-06-01", "amount": "1000.00"}
    )
    main_pay = await client.post(
        "/api/paycheques", json={"source_id": 1, "paid_on": "2026-06-02", "amount": "3000.00"}
    )
    by_id = {p["id"]: p for p in (await client.get("/api/paycheques")).json()}
    gig_splits = by_id[gig_pay.json()["id"]]["splits"]
    assert [(s["label"], s["amount_cents"]) for s in gig_splits] == [("Gig invest", 100000)]
    main_splits = {s["label"]: s["amount_cents"] for s in by_id[main_pay.json()["id"]]["splits"]}
    assert main_splits["Rent"] == 150000
    assert sum(main_splits.values()) == 300000

    spare_rule = await client.post(
        "/api/allocations",
        json={"name": "Spare rule", "category": "savings", "weight_bps": 500,
              "source_id": spare, "color": "#0d7480"},
    )
    assert spare_rule.status_code == 201
    assert (await client.delete(f"/api/sources/{spare}")).status_code == 200
    names = {r["name"] for r in (await client.get("/api/allocations")).json()["allocations"]}
    assert "Spare rule" not in names

    async with db_session_factory() as session:
        uid = (await session.execute(select(Source.user_id).where(Source.id == gig))).scalar_one()
        session.add(
            AllocationRule(
                user_id=uid, name="Both", category="savings", weight_bps=100,
                fixed_cents=100, color="#0d7480", sort_order=9, active=1,
            )
        )
        with pytest.raises(IntegrityError):
            await session.commit()


@pytest.mark.asyncio
async def test_reimbursement_allows_net_above_gross_and_is_excluded_from_tax_math(
    client: AsyncClient,
) -> None:
    no_reimb = await client.post(
        "/api/paycheques",
        json={"source_id": 1, "paid_on": "2026-08-01", "amount": "1650.00", "gross": "2000.00",
              "tax": "400.00", "deductions": "100.00"},
    )
    assert no_reimb.status_code in (400, 422)
    ok = await client.post(
        "/api/paycheques",
        json={"source_id": 1, "paid_on": "2026-08-01", "amount": "1650.00", "gross": "2000.00",
              "tax": "400.00", "deductions": "100.00", "reimbursement": "150.00"},
    )
    assert ok.status_code == 201
    by_id = {p["id"]: p for p in (await client.get("/api/paycheques")).json()}
    row = by_id[ok.json()["id"]]
    assert row["reimbursement_cents"] == 15000 and row["gross_cents"] == 200000
    too_big = await client.post(
        "/api/paycheques",
        json={"source_id": 1, "paid_on": "2026-08-02", "amount": "100.00", "reimbursement": "100"},
    )
    assert too_big.status_code in (400, 422)

    gig = (
        await client.post(
            "/api/sources",
            json={"name": "Reimb Gig", "kind": "other", "is_tax_withheld": 0,
                  "tax_reserve_bps": 2000},
        )
    ).json()["id"]
    gp = await client.post(
        "/api/paycheques",
        json={"source_id": gig, "paid_on": "2026-08-03", "amount": "1100.00",
              "reimbursement": "100.00"},
    )
    by_id = {p["id"]: p for p in (await client.get("/api/paycheques")).json()}
    splits = by_id[gp.json()["id"]]
    reserve = next(s for s in splits["splits"] if s["kind"] == "tax_reserve")
    assert reserve["amount_cents"] == 20000

    export = await client.get("/api/export.csv", params={"year": "2026", "month": "08"})
    assert ",150.00," in export.text
    parsed = (await _upload(client, "reimb.csv", export.content)).json()
    assert parsed["unmapped_columns"] == []
    assert any(r["reimbursement"] == "150.00" for r in parsed["rows"])
    reimport = await client.post(
        "/api/paycheques/import",
        json={"csv_text": export.text, "auto_create_sources": False},
    )
    assert reimport.json()["error_count"] == 0


@pytest.mark.asyncio
async def test_google_link_unlink_register_remember_and_start_flags(
    db_session_factory: async_sessionmaker[AsyncSession], monkeypatch: pytest.MonkeyPatch
) -> None:
    import time
    from urllib.parse import parse_qs, urlparse

    import httpx as real_httpx

    from src.auth import oauth
    from src.auth.models import UserIdentity

    jwk, sign_id_token = _make_rsa_jwk_and_signer()
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", "google-client-123")
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_SECRET", "google-secret-xyz")
    monkeypatch.setattr(settings, "PUBLIC_APP_URL", "http://localhost:8080")
    claims: dict[str, object] = {}

    class _Resp:
        def __init__(self, body: dict[str, object]) -> None:
            self.status_code, self._body = 200, body

        def raise_for_status(self) -> None:
            return None

        def json(self) -> dict[str, object]:
            return self._body

    class _Client:
        def __init__(self, **_kw: object) -> None:
            pass

        async def __aenter__(self) -> "_Client":
            return self

        async def __aexit__(self, *_a: object) -> None:
            return None

        async def get(self, url: str) -> _Resp:
            return _Resp({"keys": [jwk]})

        async def post(self, url: str, data: dict[str, str] | None = None) -> _Resp:
            return _Resp({"id_token": sign_id_token(dict(claims))})

    monkeypatch.setattr(
        oauth, "httpx", SimpleNamespace(AsyncClient=_Client, HTTPError=real_httpx.HTTPError)
    )
    transport = ASGITransport(app=app)

    async def _round_trip(ac: AsyncClient, sub: str, email: str) -> str:
        start = await ac.get(
            "/api/auth/oauth/google/start", params={"intent": "link"}, follow_redirects=False
        )
        assert start.status_code == 302
        qs = parse_qs(urlparse(start.headers["location"]).query)
        claims.update(
            {"iss": "https://accounts.google.com", "aud": "google-client-123", "sub": sub,
             "email": email, "email_verified": True, "name": "Link User",
             "nonce": qs["nonce"][0], "exp": int(time.time()) + 300}
        )
        cb = await ac.get(
            "/api/auth/oauth/google/callback",
            params={"code": "c", "state": qs["state"][0]},
            follow_redirects=False,
        )
        return cb.headers["location"]

    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        reg = await ac.post(
            "/api/auth/register",
            json={"name": "Link User", "email": "link.user@example.com",
                  "password": "Link-pass-123", "remember_me": True},
        )
        assert reg.status_code in (200, 201)
        assert "max-age" in reg.headers["set-cookie"].lower()

        anon = await AsyncClient(transport=transport, base_url="http://test").get(
            "/api/auth/oauth/google/start", params={"intent": "link"}, follow_redirects=False
        )
        assert anon.headers["location"].endswith("/login?oauth_error=failed")

        assert (await _round_trip(ac, "g-other-1", "someone.else@example.com")).endswith(
            "/?oauth_error=email_mismatch"
        )
        assert (await _round_trip(ac, "g-link-1", "link.user@example.com")).endswith(
            "/?oauth_linked=google"
        )
        me = (await ac.get("/api/auth/me")).json()
        assert "google" in me["auth_providers"]

        async with db_session_factory() as session:
            other = User(email="taken@example.com", name="T", password_hash="",
                         created_at=datetime.now(UTC).isoformat(), role=UserRole.USER.value)
            session.add(other)
            await session.flush()
            session.add(UserIdentity(user_id=other.id, provider="google",
                                     provider_subject="g-taken", email="taken@example.com",
                                     created_at=datetime.now(UTC).isoformat()))
            await session.commit()
        assert (await _round_trip(ac, "g-taken", "link.user@example.com")).endswith(
            "/?oauth_error=linked_elsewhere"
        )

        assert (await ac.delete("/api/auth/oauth/google")).status_code == 200
        assert "google" not in (await ac.get("/api/auth/me")).json()["auth_providers"]

    _, oauth_only = await _make_user(db_session_factory, "nopw@example.com", password=None)
    async with AsyncClient(transport=transport, base_url="http://test") as ac2:
        refused = await ac2.delete("/api/auth/oauth/google", headers=oauth_only)
        assert refused.status_code == 400

        from src.admin.models import AppSetting

        async with db_session_factory() as session:
            session.add(AppSetting(key="allow_registration", value="false",
                                   updated_at=datetime.now(UTC).isoformat()))
            await session.commit()
        closed = await ac2.get(
            "/api/auth/oauth/google/start", params={"intent": "signup"}, follow_redirects=False
        )
        assert closed.headers["location"].endswith("/register?oauth_error=registration_closed")


@pytest.mark.asyncio
async def test_password_reset_tls_race_admin_revocation_and_pruning(
    client: AsyncClient,
    db_session_factory: async_sessionmaker[AsyncSession],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    import smtplib
    import ssl

    from src.auth import password_reset

    monkeypatch.setattr(settings, "SMTP_HOST", "smtp.test")
    monkeypatch.setattr(settings, "SMTP_STARTTLS", True)
    seen_contexts: list[object] = []

    class _FakeSmtp:
        def __init__(self, *_a: object, **_k: object) -> None:
            pass

        def __enter__(self) -> "_FakeSmtp":
            return self

        def __exit__(self, *_a: object) -> None:
            return None

        def starttls(self, *, context: object = None) -> None:
            seen_contexts.append(context)

        def send_message(self, _msg: object) -> None:
            pass

    monkeypatch.setattr(smtplib, "SMTP", _FakeSmtp)
    password_reset.send_reset_email("u@example.com", "https://example.com/reset?token=abc")
    assert len(seen_contexts) == 1
    assert isinstance(seen_contexts[0], ssl.SSLContext)
    assert seen_contexts[0].verify_mode == ssl.CERT_REQUIRED
    assert seen_contexts[0].check_hostname is True

    # Atomic reset claim: concurrent calls on one token allow only one to succeed.
    password_reset._attempts.clear()
    sent: list[tuple[str, str]] = []
    monkeypatch.setattr(
        password_reset, "send_reset_email", lambda to, link: sent.append((to, link))
    )
    uid, _ = await _make_user(db_session_factory, "race@example.com")
    await client.post("/api/auth/forgot-password", json={"email": "race@example.com"})
    raw = sent[0][1].split("token=", 1)[1]
    r1, r2 = await asyncio.gather(
        client.post(
            "/api/auth/reset-password", json={"token": raw, "new_password": "Race-Pass-111"}
        ),
        client.post(
            "/api/auth/reset-password", json={"token": raw, "new_password": "Race-Pass-222"}
        ),
    )
    assert sorted([r1.status_code, r2.status_code]) == [200, 400]

    # Admin password reset invalidates unused reset tokens too.
    _, admin_headers = await _make_user(
        db_session_factory, "reset-admin@example.com", role=UserRole.ADMIN.value
    )
    password_reset._attempts.clear()
    sent.clear()
    await client.post("/api/auth/forgot-password", json={"email": "race@example.com"})
    raw2 = sent[0][1].split("token=", 1)[1]
    upd = await client.put(
        f"/api/system/users/{uid}",
        headers=admin_headers,
        json={"new_password": "Admin-Reset-Pass1!"},
    )
    assert upd.status_code == 200
    assert (
        await client.post(
            "/api/auth/reset-password", json={"token": raw2, "new_password": "Old-Link-1"}
        )
    ).status_code == 400

    # Rate limit map prunes expired keys once above cap.
    password_reset._attempts.clear()
    for i in range(password_reset._MAX_ATTEMPT_KEYS + 5):
        password_reset._attempts[f"stale:{i}"].append(0.0)
    assert password_reset._over_limit("fresh@example.com", 3, 10000.0) is False
    assert len(password_reset._attempts) == 1


@pytest.mark.asyncio
async def test_demo_oauth_guard_maintenance_oauth_and_impersonation_audit_actor(
    client: AsyncClient,
    db_session_factory: async_sessionmaker[AsyncSession],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    from urllib.parse import parse_qs, urlparse

    from src.admin.models import AppSetting, AuditLog
    from src.auth import oauth

    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", "google-client-123")
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_SECRET", "google-secret-123")

    # `client` is authenticated as the seeded demo account (demo@payday.local).
    demo_start = await client.get(
        "/api/auth/oauth/google/start",
        params={"intent": "link"},
        follow_redirects=False,
    )
    assert demo_start.status_code == 303
    assert "oauth_error=demo_locked" in demo_start.headers["location"]
    assert (await client.delete("/api/auth/oauth/google")).status_code == 403

    # Impersonated backup, source merge, and import batch undo must audit the impersonator.
    admin_id, admin_headers = await _make_user(
        db_session_factory, "imp-admin@example.com", role=UserRole.ADMIN.value
    )
    victim_id, _ = await _make_user(db_session_factory, "imp-victim@example.com")
    imp = await client.post(
        f"/api/system/users/{victim_id}/impersonate", headers=admin_headers
    )
    assert imp.status_code == 200
    imp_headers = {"Authorization": f"Bearer {imp.json()['token']}"}

    src1 = (
        await client.post(
            "/api/sources",
            headers=imp_headers,
            json={"name": "MergeA", "kind": "job", "color": "#2563eb"},
        )
    ).json()["id"]
    src2 = (
        await client.post(
            "/api/sources",
            headers=imp_headers,
            json={"name": "MergeB", "kind": "job", "color": "#16a34a"},
        )
    ).json()["id"]
    assert (await client.get("/api/export/account.json", headers=imp_headers)).status_code == 200
    assert (
        await client.post(
            f"/api/sources/{src1}/merge", headers=imp_headers, json={"target_source_id": src2}
        )
    ).status_code == 200
    imp_batch = await client.post(
        "/api/paycheques/import",
        headers=imp_headers,
        json={
            "auto_create_sources": False,
            "rows": [
                {
                    "source_name": "MergeB",
                    "paid_on": "2026-10-01",
                    "amount": "1000.00",
                    "gross": None,
                    "tax": None,
                    "deductions": None,
                    "hours": None,
                    "note": None,
                }
            ],
        },
    )
    assert imp_batch.status_code == 200
    log_id = imp_batch.json()["import_log_id"]
    assert (
        await client.delete(f"/api/paycheques/import-batches/{log_id}", headers=imp_headers)
    ).status_code == 200

    async with db_session_factory() as session:
        logs = (
            await session.execute(
                select(AuditLog).where(
                    AuditLog.action.in_(
                        ["account.export", "sources.merge", "paycheques.import_batch_undo"]
                    )
                )
            )
        ).scalars().all()
        assert len(logs) == 3
        for entry in logs:
            assert entry.actor_user_id == admin_id
            assert entry.actor_email == "imp-admin@example.com"

    # Maintenance mode must not create new accounts during Google OAuth intent=signin.
    async with db_session_factory() as session:
        session.add(
            AppSetting(
                key="maintenance_mode",
                value="true",
                updated_at=datetime.now(UTC).isoformat(),
            )
        )
        await session.commit()

    start = await client.get("/api/auth/oauth/google/start", follow_redirects=False)
    qs = parse_qs(urlparse(start.headers["location"]).query)

    async def _fake_exchange(*_a: object, **_k: object) -> oauth.OAuthIdentity:
        return oauth.OAuthIdentity(
            provider="google",
            subject="g-maint-new-user",
            email="maint-new@example.com",
            email_verified=True,
            name="Maint",
        )

    monkeypatch.setattr(oauth, "exchange_google_code", _fake_exchange)
    cb = await client.get(
        "/api/auth/oauth/google/callback",
        params={"code": "c", "state": qs["state"][0]},
        cookies={oauth.OAUTH_STATE_COOKIE_NAME: start.cookies[oauth.OAUTH_STATE_COOKIE_NAME]},
        follow_redirects=False,
    )
    assert cb.status_code == 303
    assert "oauth_error=maintenance" in cb.headers["location"]
    async with db_session_factory() as session:
        created = (
            await session.execute(select(User).where(User.email == "maint-new@example.com"))
        ).scalar_one_or_none()
        assert created is None


@pytest.mark.asyncio
async def test_init_db_upgrades_legacy_sqlite_without_tx_crash(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    import sqlite3

    from src.database import init_db

    legacy_db = tmp_path / "legacy_pre0009.db"
    conn = sqlite3.connect(legacy_db)
    conn.executescript(
        """
        CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT NOT NULL UNIQUE,
            name TEXT NOT NULL,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'USER',
            is_active INTEGER NOT NULL DEFAULT 1,
            token_version INTEGER NOT NULL DEFAULT 1,
            last_login_at TEXT,
            created_at TEXT NOT NULL
        );
        CREATE TABLE sources (
            id INTEGER PRIMARY KEY,
            user_id INTEGER NOT NULL DEFAULT 1 REFERENCES users(id) ON DELETE CASCADE,
            name TEXT NOT NULL,
            kind TEXT NOT NULL DEFAULT 'job',
            color TEXT NOT NULL DEFAULT '#0d7480',
            archived INTEGER NOT NULL DEFAULT 0,
            is_tax_withheld INTEGER NOT NULL DEFAULT 1,
            tax_reserve_bps INTEGER NOT NULL DEFAULT 0,
            pay_schedule TEXT NOT NULL DEFAULT 'auto'
        );
        CREATE TABLE allocation_rules (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL DEFAULT 1 REFERENCES users(id) ON DELETE CASCADE,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            weight_bps INTEGER NOT NULL,
            color TEXT NOT NULL,
            sort_order INTEGER NOT NULL DEFAULT 0,
            active INTEGER NOT NULL DEFAULT 1
        );
        CREATE UNIQUE INDEX uq_allocation_rules_user_id_lower_name
            ON allocation_rules (user_id, lower(name));
        CREATE TABLE paycheques (
            id INTEGER PRIMARY KEY,
            user_id INTEGER NOT NULL DEFAULT 1 REFERENCES users(id) ON DELETE CASCADE,
            source_id INTEGER NOT NULL REFERENCES sources(id) ON DELETE RESTRICT,
            paid_on TEXT NOT NULL,
            amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
            gross_cents INTEGER NULL CHECK (gross_cents IS NULL OR gross_cents >= amount_cents),
            tax_cents INTEGER NULL,
            deductions_cents INTEGER NULL,
            hours REAL NULL,
            note TEXT NOT NULL DEFAULT '',
            import_hash TEXT NULL
        );
        INSERT INTO users (id, email, name, password_hash, created_at)
            VALUES (1, 'demo@payday.local', 'Demo', 'scrypt$x', '2026-01-01T00:00:00');
        INSERT INTO sources (id, user_id, name) VALUES (1, 1, 'Acme');
        INSERT INTO allocation_rules (id, user_id, name, category, weight_bps, color)
            VALUES (1, 1, 'Savings', 'savings', 5000, '#2563eb');
        INSERT INTO paycheques (id, user_id, source_id, paid_on, amount_cents)
            VALUES (1, 1, 1, '2026-05-01', 100000);
        """
    )
    conn.commit()
    conn.close()

    monkeypatch.setattr(settings, "DB_PATH", str(legacy_db))
    monkeypatch.setattr(settings, "ENABLE_DEMO_SEED", False)
    eng = build_async_engine(f"sqlite+aiosqlite:///{legacy_db}")
    sf = async_sessionmaker(eng, expire_on_commit=False)
    try:
        await init_db(target_engine=eng, session_factory=sf)
        async with sf() as session:
            session.add(
                AllocationRule(
                    user_id=1,
                    name="Savings",
                    category="savings",
                    weight_bps=10000,
                    source_id=1,
                    color="#16a34a",
                )
            )
            await session.commit()
    finally:
        await eng.dispose()


@pytest.mark.asyncio
async def test_per_scope_allocation_names_and_reimbursement_db_check(
    client: AsyncClient, db_session_factory: async_sessionmaker[AsyncSession]
) -> None:
    assert (
        await client.post("/api/allocations/presets", json={"preset": "50-30-20"})
    ).status_code == 200
    src = (
        await client.post(
            "/api/sources", json={"name": "Freelance", "kind": "job", "color": "#16a34a"}
        )
    ).json()

    same_name = await client.post(
        "/api/allocations",
        json={
            "name": "Long-Term Investments",
            "category": "investments",
            "percentage": 100,
            "source_id": src["id"],
            "color": "#E85D3F",
        },
    )
    assert same_name.status_code == 201

    restored = await client.post(
        "/api/allocations/restore",
        json={
            "rules": [
                {
                    "name": "Savings",
                    "category": "savings",
                    "weight_bps": 5000,
                    "color": "#2563eb",
                    "sort_order": 1,
                    "active": 1,
                },
                {
                    "name": "Savings",
                    "category": "savings",
                    "weight_bps": 10000,
                    "source_id": src["id"],
                    "color": "#16a34a",
                    "sort_order": 2,
                    "active": 1,
                },
            ]
        },
    )
    assert restored.status_code == 200

    async with db_session_factory() as session:
        session.add(
            Paycheque(
                user_id=1,
                source_id=src["id"],
                paid_on="2026-09-01",
                amount_cents=50000,
                reimbursement_cents=50000,
            )
        )
        with pytest.raises(IntegrityError):
            await session.commit()
        await session.rollback()


@pytest.mark.asyncio
async def test_merge_source_preserves_fitting_rules_and_bulk_reassign_skips_same_source(
    client: AsyncClient,
) -> None:
    tgt = (
        await client.post(
            "/api/sources", json={"name": "Main Job", "kind": "job", "color": "#2563eb"}
        )
    ).json()["id"]
    src = (
        await client.post(
            "/api/sources", json={"name": "Side Gig", "kind": "job", "color": "#16a34a"}
        )
    ).json()["id"]

    # Target: 40% Parking + paused. Source: Fixed Rent, 20% Side, clashing Parking, 50% Overflow.
    assert (
        await client.post(
            "/api/allocations",
            json={
                "name": "Parking",
                "category": "essentials",
                "percentage": 40,
                "source_id": tgt,
                "color": "#2563eb",
            },
        )
    ).status_code == 201
    assert (
        await client.post(
            "/api/allocations",
            json={
                "name": "Paused Target",
                "category": "savings",
                "percentage": 95,
                "source_id": tgt,
                "color": "#0d9488",
                "active": 0,
            },
        )
    ).status_code == 201
    for body in (
        {
            "name": "Rent",
            "category": "essentials",
            "fixed_cents": 50000,
            "source_id": src,
            "color": "#E85D3F",
            "sort_order": 1,
        },
        {
            "name": "Side Savings",
            "category": "savings",
            "percentage": 20,
            "source_id": src,
            "color": "#16a34a",
            "sort_order": 2,
        },
        {
            "name": "Parking",
            "category": "essentials",
            "percentage": 30,
            "source_id": src,
            "color": "#d97706",
            "sort_order": 3,
        },
        {
            "name": "Overflow",
            "category": "lifestyle",
            "percentage": 50,
            "source_id": src,
            "color": "#64748b",
            "sort_order": 4,
        },
    ):
        assert (await client.post("/api/allocations", json=body)).status_code == 201

    merged = await client.post(
        f"/api/sources/{src}/merge", json={"target_source_id": tgt, "keep_name_as_alias": True}
    )
    assert merged.status_code == 200
    assert merged.json()["dropped_rules_count"] == 2
    assert merged.json()["alias_count"] == 1

    rules = (await client.get("/api/allocations")).json()["allocations"]
    tgt_names = sorted(r["name"] for r in rules if r["source_id"] == tgt)
    assert tgt_names == ["Parking", "Paused Target", "Rent", "Side Savings"]

    # Bulk reassign skips paycheques already on target_source and preserves their splits/hash.
    imp = await client.post(
        "/api/paycheques/import",
        json={
            "auto_create_sources": False,
            "rows": [
                {"source_name": "Main Job", "paid_on": "2026-10-01", "amount": "1000.00"},
                {"source_name": "Kung Fu Tea", "paid_on": "2026-10-02", "amount": "900.00"},
            ],
        },
    )
    assert imp.status_code == 200
    all_ps = (await client.get("/api/paycheques")).json()
    main_p = next(p for p in all_ps if p["source_id"] == tgt and p["paid_on"] == "2026-10-01")
    kft_p = next(p for p in all_ps if p["paid_on"] == "2026-10-02")
    split_id = main_p["splits"][0]["id"]
    assert (
        await client.patch(
            f"/api/paycheques/{main_p['id']}/splits/{split_id}", json={"completed": True}
        )
    ).status_code == 200

    bulk = await client.post(
        "/api/paycheques/bulk",
        json={"action": "reassign", "ids": [main_p["id"], kft_p["id"]], "source_id": tgt},
    )
    assert bulk.status_code == 200
    assert bulk.json()["affected_count"] == 1
    assert bulk.json()["splits_stale_count"] == 0


@pytest.mark.asyncio
async def test_csv_caps_remap_validation_search_reimbursement_and_pii_log_redaction(
    client: AsyncClient, db_session_factory: async_sessionmaker[AsyncSession]
) -> None:
    from src.paycheques.models import ImportPipelineLog
    from src.paycheques.parsers import _MAX_SPREADSHEET_ROWS, _read_sheets

    # CSV and HTML tables are capped at _MAX_SPREADSHEET_ROWS rows.
    big_csv = "\n".join(["date,amount,source"] + ["2026-01-01,10.00,Co" for _ in range(10050)])
    sheets = _read_sheets(big_csv.encode("utf-8"), "text/csv")
    assert len(sheets[0][1]) == _MAX_SPREADSHEET_ROWS

    # /parse/remap validates bad ZIPs and invalid mapping payloads as 400 instead of 500.
    bad_zip = await client.post(
        "/api/paycheques/parse/remap",
        files={"file": ("broken.xlsx", b"PK\x03\x04not-a-valid-zip", "application/octet-stream")},
        data={"sheet_name": "Sheet1", "override_json": "{}"},
    )
    assert bad_zip.status_code == 400

    csv_bytes = b"date,amount,source\n2026-01-01,100.00,Kung Fu Tea\n"
    bad_map = await client.post(
        "/api/paycheques/parse/remap",
        files={"file": ("ok.csv", csv_bytes, "text/csv")},
        data={"sheet_name": "Sheet", "override_json": '{"mapping": [1, 2]}'},
    )
    assert bad_map.status_code == 400

    # Export CSV search matches reimbursement_cents and euro/pound symbols.
    src_id = (await client.get("/api/sources")).json()[0]["id"]
    assert (
        await client.post(
            "/api/paycheques",
            json={
                "source_id": src_id,
                "paid_on": "2026-11-28",
                "amount": "1650.00",
                "gross": "2000.00",
                "tax": "400.00",
                "deductions": "100.00",
                "reimbursement": "150.00",
                "note": "Expense 123456789",
            },
        )
    ).status_code == 201
    exp = await client.get("/api/export.csv", params={"q": "€150.00"})
    assert exp.status_code == 200
    assert "1650.00" in exp.text and "150.00" in exp.text

    # PII inside imported notes is redacted in import_pipeline_logs.
    imp = await client.post(
        "/api/paycheques/import",
        json={
            "auto_create_sources": False,
            "rows": [
                {
                    "source_name": "Kung Fu Tea",
                    "paid_on": "2026-11-29",
                    "amount": "500.00",
                    "note": "Acct 123456789 SIN 123-456-789",
                }
            ],
        },
    )
    assert imp.status_code == 200
    async with db_session_factory() as session:
        log_row = await session.get(ImportPipelineLog, imp.json()["import_log_id"])
        assert log_row is not None
        assert "123456789" not in log_row.steps_json
        assert "123-456-789" not in log_row.steps_json


if __name__ == "__main__":
    raise SystemExit(pytest.main([__file__, "-v"]))
