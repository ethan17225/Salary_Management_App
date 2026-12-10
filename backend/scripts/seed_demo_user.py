"""Create and populate a showcase demo account separate from the primary user.

Inside the backend container:
    python -m scripts.seed_demo_user [--reset] [--email alex@payday.local]
"""

import argparse
import asyncio
import hashlib
import json
import os
import secrets
from datetime import UTC, date, datetime, timedelta
from typing import Any

from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.allocations import AllocationRule
from src.auth.constants import DEMO_USER_EMAIL, UserRole
from src.auth.models import User
from src.auth.utils import hash_password
from src.benchmarks.models import BenchmarkRun
from src.benchmarks.schemas import BenchmarkResult
from src.database import SessionFactory, engine
from src.paycheques.models import ImportPipelineLog, Paycheque, PaychequeSplit
from src.paycheques.service import compute_paycheque_import_hash
from src.settings.models import Setting
from src.sources.models import Source, SourceAlias

DEFAULT_EMAIL = "alex@payday.local"
DEFAULT_NAME = "Alex Rivera"


def _sha256(label: str) -> str:
    return hashlib.sha256(label.encode()).hexdigest()


def _biweekly_dates(start: date, count: int) -> list[str]:
    return [(start + timedelta(days=14 * i)).isoformat() for i in range(count)]


def _weekly_dates(start: date, count: int) -> list[str]:
    return [(start + timedelta(days=7 * i)).isoformat() for i in range(count)]


def _semimonthly_2024_dates() -> list[str]:
    month_ends = [31, 29, 31, 30, 31, 30, 31, 31]
    dates: list[str] = []
    for month, end_day in enumerate(month_ends, start=1):
        dates.append(f"2024-{month:02d}-15")
        dates.append(f"2024-{month:02d}-{end_day:02d}")
    return dates


async def _delete_user_data(db: AsyncSession, user_id: int) -> None:
    """Delete a user's rows in FK-safe order (paycheques.source_id uses ON DELETE RESTRICT)."""
    for model in (
        PaychequeSplit,
        Paycheque,
        SourceAlias,
        ImportPipelineLog,
        BenchmarkRun,
        AllocationRule,
        Setting,
        Source,
    ):
        await db.execute(delete(model).where(model.user_id == user_id))
    await db.execute(delete(User).where(User.id == user_id))
    await db.flush()


async def seed_demo_user(
    db: AsyncSession,
    *,
    email: str = DEFAULT_EMAIL,
    name: str = DEFAULT_NAME,
    password: str | None = None,
    reset: bool = False,
) -> tuple[User, dict[str, int]]:
    """Create a showcase user with rich sample data covering every Payday feature."""
    normalized_email = email.strip().lower()
    if normalized_email == DEMO_USER_EMAIL.lower():
        raise ValueError(f"Refusing to modify primary user account {DEMO_USER_EMAIL}")

    resolved_password = (
        password or os.environ.get("SEED_DEMO_PASSWORD") or secrets.token_urlsafe(16)
    )

    existing = await db.scalar(select(User).where(func.lower(User.email) == normalized_email))
    if existing is not None:
        if not reset:
            return existing, {"skipped": 1}
        await _delete_user_data(db, existing.id)

    user = User(
        email=normalized_email,
        name=name.strip(),
        password_hash=hash_password(resolved_password),
        role=UserRole.USER.value,
        is_active=1,
        token_version=1,
        created_at=datetime.now(UTC).isoformat(timespec="seconds"),
    )
    db.add(user)
    await db.flush()

    source_specs = [
        ("Northstar Labs", "job", "#0d7480", 0, 1, 0, "biweekly"),
        ("Maple Design Studio", "other", "#c2410c", 0, 0, 2500, "monthly"),
        ("Riverfront Coffee", "job", "#b45309", 0, 1, 0, "auto"),
        ("Campus Tutoring", "other", "#4d7c0f", 0, 0, 1500, "weekly"),
        ("CRA / Government", "government", "#2563eb", 0, 1, 0, "irregular"),
        ("Bayside Co-op (2024)", "job", "#64748b", 1, 1, 0, "semimonthly"),
        ("Harborview Retail (2023)", "job", "#be123c", 1, 1, 0, "biweekly"),
        ("Metro Logistics (2022)", "job", "#0e7490", 1, 1, 0, "biweekly"),
    ]
    sources: dict[str, Source] = {}
    for s_name, kind, color, archived, withheld, reserve_bps, schedule in source_specs:
        src = Source(
            user_id=user.id,
            name=s_name,
            kind=kind,
            color=color,
            archived=archived,
            is_tax_withheld=withheld,
            tax_reserve_bps=reserve_bps,
            pay_schedule=schedule,
        )
        db.add(src)
        sources[s_name] = src
    await db.flush()

    aliases = [
        ("NORTHSTAR LABS INC.", sources["Northstar Labs"].id),
        ("MAPLE DESIGN STUDIO LLC", sources["Maple Design Studio"].id),
        ("RIVERFRONT COFFEE BAR", sources["Riverfront Coffee"].id),
        ("CANADA REVENUE AGENCY", sources["CRA / Government"].id),
    ]
    for raw_name, source_id in aliases:
        db.add(SourceAlias(user_id=user.id, raw_name=raw_name, source_id=source_id))

    paycheque_count = 0

    def add_cheque(
        source_name: str,
        paid_on: str,
        amount_cents: int,
        *,
        gross_cents: int | None = None,
        tax_cents: int | None = None,
        deductions_cents: int | None = None,
        hours: float | None = None,
        note: str = "",
        imported: bool = False,
    ) -> None:
        nonlocal paycheque_count
        sid = sources[source_name].id
        import_hash = (
            compute_paycheque_import_hash(sid, paid_on, amount_cents) if imported else None
        )
        db.add(
            Paycheque(
                user_id=user.id,
                source_id=sid,
                paid_on=paid_on,
                amount_cents=amount_cents,
                gross_cents=gross_cents,
                tax_cents=tax_cents,
                deductions_cents=deductions_cents,
                hours=hours,
                note=note,
                import_hash=import_hash,
            )
        )
        paycheque_count += 1

    # 1. Archived co-op (2024): 16 semimonthly paystubs
    for d in _semimonthly_2024_dates():
        add_cheque(
            "Bayside Co-op (2024)",
            d,
            142500,
            gross_cents=187500,
            tax_cents=33750,
            deductions_cents=11250,
            hours=75.0,
            note="Summer engineering co-op",
        )

    # 2. Primary W-2/T4 salaried job (2025-2026 biweekly Fridays -> next 2026-12-11)
    for d in _biweekly_dates(date(2025, 1, 10), 26):
        if d == "2025-12-12":
            add_cheque(
                "Northstar Labs",
                d,
                342000,
                gross_cents=515000,
                tax_cents=145000,
                deductions_cents=28000,
                hours=80.0,
                note="Salary + annual performance bonus",
            )
        else:
            add_cheque(
                "Northstar Labs",
                d,
                218540,
                gross_cents=315000,
                tax_cents=68460,
                deductions_cents=28000,
                hours=80.0,
                note="Biweekly payroll",
            )

    for d in _biweekly_dates(date(2026, 1, 9), 24):
        if d == "2026-09-18":
            add_cheque(
                "Northstar Labs",
                d,
                386500,
                gross_cents=580000,
                tax_cents=163500,
                deductions_cents=30000,
                hours=80.0,
                note="Salary + Q3 milestone bonus",
            )
        else:
            add_cheque(
                "Northstar Labs",
                d,
                241280,
                gross_cents=350000,
                tax_cents=78720,
                deductions_cents=30000,
                hours=80.0,
                note="Biweekly payroll (2026 merit raise)",
                imported=(d == "2026-11-27"),
            )

    # 3. Untaxed contractor retainers (monthly, 25% tax reserve, no gross breakdown)
    maple_2025 = [
        ("2025-07-01", 120000, 12.0, "Design system audit"),
        ("2025-08-01", 145000, 14.5, "Marketing landing refresh"),
        ("2025-09-01", 160000, 16.0, "Mobile checkout prototype"),
        ("2025-10-01", 135000, 13.5, "Component library sprint"),
        ("2025-11-01", 185000, 18.5, "Holiday campaign assets"),
        ("2025-12-01", 150000, 15.0, "Year-end UI polish"),
    ]
    for d, amt, hrs, note in maple_2025:
        add_cheque("Maple Design Studio", d, amt, hours=hrs, note=note)

    maple_2026 = [
        ("2026-01-01", 135000, 14.0, "Q1 brand kit"),
        ("2026-02-01", 165000, 16.5, "Analytics dashboard UI"),
        ("2026-03-01", 180000, 18.0, "Onboarding flow redesign"),
        ("2026-04-01", 150000, 15.0, "Billing portal screens"),
        ("2026-05-01", 210000, 21.0, "Design tokens migration"),
        ("2026-06-01", 175000, 17.5, "Accessibility audit fixes"),
        ("2026-07-01", 190000, 19.0, "Charting toolkit sprint"),
        ("2026-08-01", 220000, 22.0, "Annual report interactive microsite"),
        ("2026-09-01", 160000, 16.0, "September retainer"),
        ("2026-10-01", 185000, 18.5, "October retainer"),
        ("2026-11-01", 200000, 20.0, "November retainer"),
    ]
    for idx, (d, amt, hrs, note) in enumerate(maple_2026):
        add_cheque(
            "Maple Design Studio",
            d,
            amt,
            hours=hrs,
            note=note,
            imported=(idx >= len(maple_2026) - 3),
        )

    # 4. Part-time hospitality job (auto schedule -> 14d gap predicts 2026-12-04 "Tomorrow")
    for idx, d in enumerate(_biweekly_dates(date(2024, 9, 13), 8)):
        hrs = 20.0 + (idx % 3) * 2.0
        net = int(hrs * 1850)
        tax = int(hrs * 240)
        ded = int(hrs * 110)
        add_cheque(
            "Riverfront Coffee",
            d,
            net,
            gross_cents=net + tax + ded,
            tax_cents=tax,
            deductions_cents=ded,
            hours=hrs,
            note="Weekend barista shifts",
        )

    coffee_2025 = [
        "2025-01-17",
        "2025-02-14",
        "2025-03-14",
        "2025-04-11",
        "2025-05-09",
        "2025-06-06",
        "2025-07-04",
        "2025-08-01",
        "2025-08-29",
        "2025-09-26",
        "2025-10-24",
        "2025-11-21",
    ]
    for idx, d in enumerate(coffee_2025):
        hrs = 18.0 + (idx % 4) * 2.0
        net = int(hrs * 1900)
        tax = int(hrs * 250)
        ded = int(hrs * 115)
        add_cheque(
            "Riverfront Coffee",
            d,
            net,
            gross_cents=net + tax + ded,
            tax_cents=tax,
            deductions_cents=ded,
            hours=hrs,
            note="Weekend barista shifts",
        )

    coffee_2026 = [
        "2026-01-16",
        "2026-02-13",
        "2026-03-13",
        "2026-04-10",
        "2026-05-08",
        "2026-06-05",
        "2026-07-03",
        "2026-08-14",
        "2026-10-09",
        "2026-10-23",
        "2026-11-06",
        "2026-11-20",
    ]
    for idx, d in enumerate(coffee_2026):
        hrs = 20.0 + (idx % 4) * 2.0
        net = int(hrs * 1950)
        tax = int(hrs * 260)
        ded = int(hrs * 120)
        add_cheque(
            "Riverfront Coffee",
            d,
            net,
            gross_cents=net + tax + ded,
            tax_cents=tax,
            deductions_cents=ded,
            hours=hrs,
            note="Weekend barista shifts",
            imported=(d == "2026-11-20"),
        )

    # 5. Weekly untaxed tutoring (15% reserve -> next 2026-12-03 "Due today")
    tutoring_amounts = [18000, 22500, 18000, 27000, 22500, 18000, 27000, 22500]
    tutoring_hours = [4.0, 5.0, 4.0, 6.0, 5.0, 4.0, 6.0, 5.0]
    for d, amt, hrs in zip(
        _weekly_dates(date(2026, 10, 8), 8),
        tutoring_amounts,
        tutoring_hours,
        strict=True,
    ):
        add_cheque("Campus Tutoring", d, amt, hours=hrs, note="Algorithms & calculus sessions")

    # 6. Irregular government deposits across 2022-2026 (including Dec 2026 deposit)
    gov_rows = [
        ("2022-04-15", 89000, "Income tax refund"),
        ("2022-07-05", 13200, "GST/HST credit"),
        ("2022-10-05", 13200, "GST/HST credit"),
        ("2023-04-14", 98500, "Income tax refund"),
        ("2023-07-05", 14100, "GST/HST credit"),
        ("2023-10-05", 14100, "GST/HST credit"),
        ("2024-04-12", 114500, "Income tax refund"),
        ("2024-07-05", 14850, "GST/HST credit"),
        ("2024-10-04", 14850, "GST/HST credit"),
        ("2025-04-11", 128400, "Income tax refund"),
        ("2025-07-04", 15400, "GST/HST credit"),
        ("2025-10-03", 15400, "GST/HST credit"),
        ("2026-04-14", 139200, "Income tax refund"),
        ("2026-07-03", 16150, "GST/HST credit"),
        ("2026-10-05", 16150, "GST/HST credit"),
        ("2026-12-02", 11840, "Ontario Trillium Benefit"),
    ]
    for d, amt, note in gov_rows:
        add_cheque("CRA / Government", d, amt, note=note)

    # 7. Archived 2023 retail job (26 biweekly paystubs)
    for idx, d in enumerate(_biweekly_dates(date(2023, 1, 6), 26)):
        if d == "2023-12-22":
            add_cheque(
                "Harborview Retail (2023)",
                d,
                148000,
                gross_cents=189000,
                tax_cents=29500,
                deductions_cents=11500,
                hours=72.0,
                note="Holiday season + year-end bonus",
            )
        else:
            hrs = 60.0 + (idx % 3) * 4.0
            net = int(hrs * 1650)
            tax = int(hrs * 240)
            ded = int(hrs * 110)
            add_cheque(
                "Harborview Retail (2023)",
                d,
                net,
                gross_cents=net + tax + ded,
                tax_cents=tax,
                deductions_cents=ded,
                hours=hrs,
                note="Biweekly shift payroll",
            )

    # 8. Archived 2022 logistics job (24 biweekly paystubs)
    for idx, d in enumerate(_biweekly_dates(date(2022, 1, 14), 24)):
        hrs = 64.0 + (idx % 2) * 6.0
        net = int(hrs * 1450)
        tax = int(hrs * 210)
        ded = int(hrs * 95)
        add_cheque(
            "Metro Logistics (2022)",
            d,
            net,
            gross_cents=net + tax + ded,
            tax_cents=tax,
            deductions_cents=ded,
            hours=hrs,
            note="Warehouse & fulfillment shifts",
        )

    # Yearly income goals (per-year settings)
    goal_settings = [
        ("goal_cents:2022", "2200000"),
        ("goal_cents:2023", "2600000"),
        ("goal_cents:2024", "3000000"),
        ("goal_cents:2025", "7800000"),
        ("goal_cents:2026", "9200000"),
    ]
    for key, val in goal_settings:
        db.add(Setting(user_id=user.id, key=key, value=val))

    # Allocation rules: 9500 bps active across all 4 categories + 1 paused bucket
    rule_specs = [
        ("Rent & Fixed Bills", "essentials", 4500, "#2563eb", 1, 1),
        ("TFSA & Index ETFs", "investments", 2500, "#0d7480", 2, 1),
        ("Emergency & Travel Fund", "savings", 1000, "#b45309", 3, 1),
        ("Dining & Lifestyle", "lifestyle", 1500, "#c2410c", 4, 1),
        ("New Laptop Sinking Fund", "savings", 1000, "#0e7490", 5, 0),
    ]
    for r_name, category, weight_bps, color, sort_order, active in rule_specs:
        db.add(
            AllocationRule(
                user_id=user.id,
                name=r_name,
                category=category,
                weight_bps=weight_bps,
                color=color,
                sort_order=sort_order,
                active=active,
            )
        )

    # Standalone import pipeline telemetry logs (parse + linked import, tabular, LLM, error)
    vision_parse_resp = {
        "filename": "northstar_paystub_2026-11-27.pdf",
        "detected_mime": "application/pdf",
        "parser_used": "vision",
        "used_llm_fallback": False,
        "rows": [
            {
                "source_name": "Northstar Labs",
                "raw_source_name": "NORTHSTAR LABS INC.",
                "paid_on": "2026-11-27",
                "amount": "2412.80",
                "gross": "3500.00",
                "tax": "787.20",
                "deductions": "300.00",
                "hours": 80.0,
                "note": "Biweekly payroll (2026 merit raise)",
                "document_type": "paystub",
                "confidence": 0.98,
                "warnings": [],
            }
        ],
        "unmapped_columns": [],
        "sheets": [],
    }
    vision_parse_log = ImportPipelineLog(
        user_id=user.id,
        created_at="2026-11-27T18:14:22.410+00:00",
        stage="parse",
        status="ok",
        filename="northstar_paystub_2026-11-27.pdf",
        file_size_bytes=148_320,
        file_sha256=_sha256("northstar_paystub_2026-11-27.pdf"),
        detected_mime="application/pdf",
        ocr_runtime="docker",
        vision_model="qwen3-vl:8b-instruct",
        parser_used="vision",
        used_llm_fallback=0,
        duration_ms=2840,
        row_count=1,
        warning_count=0,
        steps_json=json.dumps(
            [
                {
                    "step": "detect_mime",
                    "status": "ok",
                    "duration_ms": 4,
                    "output": {"mime": "application/pdf"},
                },
                {
                    "step": "pdf_extract",
                    "status": "ok",
                    "duration_ms": 42,
                    "output": {
                        "has_cid_garbage": True,
                        "raw_text_len": 1120,
                        "clean_text_len": 98,
                        "tables_count": 0,
                        "score": 0.14,
                        "text_preview": (
                            "(cid:12)(cid:48) NORTHSTAR LABS INC. "
                            "Pay Period 2026-11-14..2026-11-27"
                        ),
                    },
                },
                {
                    "step": "prepare_images",
                    "status": "ok",
                    "duration_ms": 185,
                    "output": {"page_count": 1, "sizes": [[1654, 2339]]},
                },
                {
                    "step": "vision_extract",
                    "status": "ok",
                    "duration_ms": 2580,
                    "output": {
                        "document_type": "paystub",
                        "source_name": "NORTHSTAR LABS INC.",
                        "paid_on": "2026-11-27",
                        "net_pay": "2412.80",
                        "gross_pay": "3500.00",
                    },
                },
                {
                    "step": "reconcile_withholdings",
                    "status": "ok",
                    "duration_ms": 6,
                    "output": {
                        "withholdings_count": 4,
                        "before": {"tax": "1087.20", "deductions": "0.00"},
                        "after": {"tax": "787.20", "deductions": "300.00"},
                    },
                },
                {
                    "step": "vision_row",
                    "status": "ok",
                    "duration_ms": 3,
                    "output": {"matched_alias": "NORTHSTAR LABS INC.", "source": "Northstar Labs"},
                },
            ]
        ),
        response_json=json.dumps(vision_parse_resp),
    )
    db.add(vision_parse_log)
    await db.flush()

    vision_import_log = ImportPipelineLog(
        user_id=user.id,
        created_at="2026-11-27T18:15:05.120+00:00",
        stage="import",
        status="ok",
        parse_log_id=vision_parse_log.id,
        filename="northstar_paystub_2026-11-27.pdf",
        parser_used="vision",
        duration_ms=19,
        row_count=1,
        warning_count=0,
        steps_json=json.dumps(
            [
                {
                    "step": "import_commit",
                    "status": "ok",
                    "duration_ms": 17,
                    "output": {
                        "input_mode": "rows",
                        "auto_create_sources": True,
                        "submitted_rows": {
                            "total_rows": 1,
                            "truncated": False,
                            "rows": [
                                {
                                    "source_name": "Northstar Labs",
                                    "paid_on": "2026-11-27",
                                    "amount": "2412.80",
                                    "gross": "3500.00",
                                    "tax": "787.20",
                                    "deductions": "300.00",
                                    "note": "Biweekly payroll (2026 merit raise)",
                                }
                            ],
                        },
                    },
                }
            ]
        ),
        response_json=json.dumps(
            {
                "ok": True,
                "imported_count": 1,
                "skipped_duplicates": 0,
                "created_sources": 0,
                "error_count": 0,
                "errors": [],
            }
        ),
    )
    db.add(vision_import_log)

    tabular_parse_log = ImportPipelineLog(
        user_id=user.id,
        created_at="2026-11-03T14:22:10.050+00:00",
        stage="parse",
        status="ok",
        filename="maple_invoices_2026.xlsx",
        file_size_bytes=28_640,
        file_sha256=_sha256("maple_invoices_2026.xlsx"),
        detected_mime="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        parser_used="tabular",
        used_llm_fallback=0,
        duration_ms=34,
        row_count=4,
        warning_count=1,
        steps_json=json.dumps(
            [
                {
                    "step": "detect_mime",
                    "status": "ok",
                    "duration_ms": 2,
                    "output": {
                        "mime": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    },
                },
                {
                    "step": "parse_table",
                    "status": "ok",
                    "duration_ms": 30,
                    "output": {
                        "sheets": ["Invoices 2026", "Summary"],
                        "mapped_columns": ["date", "source", "amount", "hours", "note"],
                    },
                },
            ]
        ),
        response_json=json.dumps(
            {
                "filename": "maple_invoices_2026.xlsx",
                "detected_mime": (
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                ),
                "parser_used": "tabular",
                "used_llm_fallback": False,
                "rows": [
                    {
                        "source_name": "Maple Design Studio",
                        "paid_on": "2026-09-01",
                        "amount": "1600.00",
                        "hours": 16.0,
                        "note": "September retainer",
                        "document_type": "tabular",
                        "confidence": 1.0,
                        "warnings": [],
                    },
                    {
                        "source_name": "Maple Design Studio",
                        "paid_on": "2026-10-01",
                        "amount": "1850.00",
                        "hours": 18.5,
                        "note": "October retainer",
                        "document_type": "tabular",
                        "confidence": 1.0,
                        "warnings": [],
                    },
                    {
                        "source_name": "Maple Design Studio",
                        "paid_on": "2026-11-01",
                        "amount": "2000.00",
                        "hours": 20.0,
                        "note": "November retainer",
                        "document_type": "tabular",
                        "confidence": 1.0,
                        "warnings": [],
                    },
                    {
                        "source_name": "Maple Design Studio",
                        "paid_on": "2026-08-01",
                        "amount": "2200.00",
                        "hours": 22.0,
                        "note": "Annual report interactive microsite",
                        "document_type": "tabular",
                        "confidence": 0.92,
                        "warnings": ["Matches an existing entry; will be skipped on import."],
                    },
                ],
                "unmapped_columns": ["Invoice #"],
                "sheets": [],
            }
        ),
    )
    db.add(tabular_parse_log)
    await db.flush()

    tabular_import_log = ImportPipelineLog(
        user_id=user.id,
        created_at="2026-11-03T14:22:45.800+00:00",
        stage="import",
        status="ok",
        parse_log_id=tabular_parse_log.id,
        filename="maple_invoices_2026.xlsx",
        parser_used="tabular",
        duration_ms=26,
        row_count=3,
        warning_count=0,
        steps_json=json.dumps(
            [
                {
                    "step": "import_commit",
                    "status": "ok",
                    "duration_ms": 23,
                    "output": {
                        "input_mode": "rows",
                        "auto_create_sources": False,
                        "submitted_rows": {
                            "total_rows": 4,
                            "truncated": False,
                            "rows": [
                                {
                                    "source_name": "Maple Design Studio",
                                    "paid_on": "2026-09-01",
                                    "amount": "1600.00",
                                    "note": "September retainer",
                                },
                                {
                                    "source_name": "Maple Design Studio",
                                    "paid_on": "2026-10-01",
                                    "amount": "1850.00",
                                    "note": "October retainer",
                                },
                                {
                                    "source_name": "Maple Design Studio",
                                    "paid_on": "2026-11-01",
                                    "amount": "2000.00",
                                    "note": "November retainer",
                                },
                            ],
                        },
                    },
                }
            ]
        ),
        response_json=json.dumps(
            {
                "ok": True,
                "imported_count": 3,
                "skipped_duplicates": 1,
                "created_sources": 0,
                "error_count": 0,
                "errors": [],
            }
        ),
    )
    db.add(tabular_import_log)

    pdf_llm_log = ImportPipelineLog(
        user_id=user.id,
        created_at="2026-11-20T21:05:11.200+00:00",
        stage="parse",
        status="ok",
        filename="riverfront_paystub_2026-11-20.pdf",
        file_size_bytes=92_140,
        file_sha256=_sha256("riverfront_paystub_2026-11-20.pdf"),
        detected_mime="application/pdf",
        ocr_runtime="docker",
        parser_used="pdf_text",
        used_llm_fallback=1,
        duration_ms=715,
        row_count=1,
        warning_count=0,
        steps_json=json.dumps(
            [
                {
                    "step": "detect_mime",
                    "status": "ok",
                    "duration_ms": 3,
                    "output": {"mime": "application/pdf"},
                },
                {
                    "step": "pdf_extract",
                    "status": "ok",
                    "duration_ms": 28,
                    "output": {
                        "has_cid_garbage": False,
                        "text_len": 640,
                        "tables_count": 1,
                        "score": 0.91,
                        "text_preview": "RIVERFRONT COFFEE BAR Pay Date: 2026-11-20 Net: 429.00",
                    },
                },
                {
                    "step": "llm_extract",
                    "status": "ok",
                    "duration_ms": 670,
                    "output": {"model": "qwen2.5-0.5b-instruct-q4_k_m", "rows": 1},
                },
            ]
        ),
        response_json=json.dumps(
            {
                "filename": "riverfront_paystub_2026-11-20.pdf",
                "detected_mime": "application/pdf",
                "parser_used": "pdf_text",
                "used_llm_fallback": True,
                "rows": [
                    {
                        "source_name": "Riverfront Coffee",
                        "raw_source_name": "RIVERFRONT COFFEE BAR",
                        "paid_on": "2026-11-20",
                        "amount": "429.00",
                        "gross": "512.60",
                        "tax": "57.20",
                        "deductions": "26.40",
                        "hours": 22.0,
                        "note": "Weekend barista shifts",
                        "document_type": "paystub",
                        "confidence": 0.94,
                        "warnings": [],
                    }
                ],
                "unmapped_columns": [],
                "sheets": [],
            }
        ),
    )
    db.add(pdf_llm_log)

    ocr_error_log = ImportPipelineLog(
        user_id=user.id,
        created_at="2026-11-12T16:40:02.900+00:00",
        stage="parse",
        status="error",
        filename="blurry_cheque_photo.jpg",
        file_size_bytes=412_900,
        file_sha256=_sha256("blurry_cheque_photo.jpg"),
        detected_mime="image/jpeg",
        ocr_runtime="docker",
        parser_used="ocr",
        used_llm_fallback=0,
        duration_ms=490,
        row_count=0,
        warning_count=0,
        error_message="Could not detect a paycheque amount or date from the image.",
        steps_json=json.dumps(
            [
                {
                    "step": "detect_mime",
                    "status": "ok",
                    "duration_ms": 3,
                    "output": {"mime": "image/jpeg"},
                },
                {
                    "step": "ocr_text",
                    "status": "ok",
                    "duration_ms": 465,
                    "output": {
                        "text_len": 14,
                        "text_preview": "PAY TO THE ...",
                    },
                },
            ]
        ),
        response_json=None,
    )
    db.add(ocr_error_log)

    # Two benchmark batches (4 samples each) with linked ImportPipelineLog rows
    sample_specs: list[dict[str, Any]] = [
        {
            "file": "northstar_stub_nov.pdf",
            "parser_used": "vision",
            "expected": {
                "document_type": "paystub",
                "source_name": "Northstar Labs",
                "paid_on": "2026-11-27",
                "amount": "2412.80",
                "gross": "3500.00",
                "tax": "787.20",
                "deductions": "300.00",
                "hours": 80.0,
            },
            "v1_misses": {
                "tax": {"expected": "787.20", "actual": "1087.20"},
                "deductions": {"expected": "300.00", "actual": "0.00"},
            },
            "v1_duration": 2950,
            "v2_duration": 2610,
        },
        {
            "file": "riverfront_stub_nov.pdf",
            "parser_used": "pdf_text",
            "expected": {
                "document_type": "paystub",
                "source_name": "Riverfront Coffee",
                "paid_on": "2026-11-20",
                "amount": "429.00",
                "gross": "512.60",
                "tax": "57.20",
                "deductions": "26.40",
                "hours": 22.0,
            },
            "v1_misses": {},
            "v1_duration": 420,
            "v2_duration": 395,
        },
        {
            "file": "maple_retainer_nov.xlsx",
            "parser_used": "tabular",
            "expected": {
                "document_type": "tabular",
                "source_name": "Maple Design Studio",
                "paid_on": "2026-11-01",
                "amount": "2000.00",
                "hours": 20.0,
            },
            "v1_misses": {},
            "v1_duration": 45,
            "v2_duration": 38,
        },
        {
            "file": "cra_otb_notice_dec.png",
            "parser_used": "vision",
            "expected": {
                "document_type": "deposit",
                "source_name": "CRA / Government",
                "paid_on": "2026-12-02",
                "amount": "118.40",
            },
            "v1_misses": {},
            "v1_duration": 1820,
            "v2_duration": 1590,
        },
    ]

    batches = [
        (
            "Baseline qwen3-vl:4b",
            "qwen3-vl:4b-instruct",
            "2026-11-28T15:10:00.000+00:00",
            "2026-11-28T15:10:05.500+00:00",
            "baseline-v1",
            True,
        ),
        (
            "Reconciled withholdings v2",
            "qwen3-vl:8b-instruct",
            "2026-12-02T19:30:00.000+00:00",
            "2026-12-02T19:30:04.800+00:00",
            "reconciled-v2",
            False,
        ),
    ]

    benchmark_count = 0
    for label, model_name, created_at, finished_at, prompt_tag, include_misses in batches:
        run = BenchmarkRun(
            user_id=user.id,
            created_at=created_at,
            finished_at=finished_at,
            status="ok",
            label=label,
            ocr_runtime="docker",
            vision_model=model_name,
            prompt_sha256=_sha256(prompt_tag),
            sample_count=len(sample_specs),
            docs_clean=0,
            field_total=0,
            field_correct=0,
            duration_ms=0,
            results_json="[]",
        )
        db.add(run)
        await db.flush()

        results: list[BenchmarkResult] = []
        for spec in sample_specs:
            expected = dict(spec["expected"])
            misses = dict(spec["v1_misses"]) if include_misses else {}
            actual = {k: (misses[k]["actual"] if k in misses else v) for k, v in expected.items()}
            dur = spec["v1_duration"] if include_misses else spec["v2_duration"]
            sample_log = ImportPipelineLog(
                user_id=user.id,
                created_at=created_at,
                stage="parse",
                status="ok",
                benchmark_run_id=run.id,
                filename=spec["file"],
                file_size_bytes=64_000,
                file_sha256=_sha256(f"{prompt_tag}:{spec['file']}"),
                detected_mime=(
                    "application/pdf"
                    if spec["file"].endswith(".pdf")
                    else "image/png"
                    if spec["file"].endswith(".png")
                    else "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                ),
                ocr_runtime="docker",
                vision_model=model_name if spec["parser_used"] == "vision" else None,
                parser_used=spec["parser_used"],
                used_llm_fallback=0,
                duration_ms=dur,
                row_count=1,
                warning_count=0,
                steps_json=json.dumps(
                    [
                        {
                            "step": "detect_mime",
                            "status": "ok",
                            "duration_ms": 3,
                            "output": {"filename": spec["file"]},
                        }
                    ]
                ),
                response_json=json.dumps(
                    {
                        "filename": spec["file"],
                        "detected_mime": "application/pdf",
                        "parser_used": spec["parser_used"],
                        "used_llm_fallback": False,
                        "rows": [{**actual, "confidence": 0.97, "warnings": []}],
                        "unmapped_columns": [],
                        "sheets": [],
                    }
                ),
            )
            db.add(sample_log)
            await db.flush()

            field_total = len(expected)
            field_correct = field_total - len(misses)
            results.append(
                BenchmarkResult(
                    file=spec["file"],
                    log_id=sample_log.id,
                    parser_used=spec["parser_used"],
                    duration_ms=dur,
                    field_total=field_total,
                    field_correct=field_correct,
                    misses=misses,
                    warnings=[],
                    error=None,
                    expected=expected,
                    actual=actual,
                )
            )

        run.docs_clean = sum(1 for r in results if not r.misses and not r.error)
        run.field_total = sum(r.field_total for r in results)
        run.field_correct = sum(r.field_correct for r in results)
        run.duration_ms = sum(r.duration_ms for r in results)
        run.results_json = json.dumps([r.model_dump() for r in results], ensure_ascii=False)
        benchmark_count += 1

    await db.commit()
    return user, {
        "sources": len(sources),
        "aliases": len(aliases),
        "paycheques": paycheque_count,
        "settings": len(goal_settings),
        "allocations": len(rule_specs),
        "import_logs": 6 + benchmark_count * len(sample_specs),
        "benchmark_runs": benchmark_count,
    }


async def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--email", default=DEFAULT_EMAIL)
    parser.add_argument("--name", default=DEFAULT_NAME)
    parser.add_argument("--password", default=None)
    parser.add_argument("--reset", action="store_true", help="Delete and re-seed this user")
    args = parser.parse_args()

    explicit_password = args.password or os.environ.get("SEED_DEMO_PASSWORD")
    generated_password = None if explicit_password else secrets.token_urlsafe(16)
    password = explicit_password or generated_password

    try:
        async with SessionFactory() as db:
            user, counts = await seed_demo_user(
                db,
                email=args.email,
                name=args.name,
                password=password,
                reset=args.reset,
            )
    except ValueError as exc:
        raise SystemExit(str(exc)) from exc
    finally:
        await engine.dispose()

    if counts.get("skipped"):
        print(f"User {user.email} (id={user.id}) already exists; pass --reset to recreate.")
    else:
        print(
            f"Seeded {user.email} ({user.name}, id={user.id}): "
            f"{counts['sources']} sources, {counts['paycheques']} paycheques, "
            f"{counts['allocations']} allocations, {counts['import_logs']} import logs, "
            f"{counts['benchmark_runs']} benchmark runs."
        )
        if generated_password:
            print(f"Generated password (shown once): {generated_password}")


if __name__ == "__main__":
    asyncio.run(main())
