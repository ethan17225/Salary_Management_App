"""Stdlib scrypt password hashing and HS256 JWT token helpers."""

import base64
import hashlib
import hmac
import json
import secrets
import time
from typing import Any

from src.config import settings

_SCRYPT_N = 16384
_SCRYPT_R = 8
_SCRYPT_P = 1
_SCRYPT_DKLEN = 32
_SALT_BYTES = 16


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(_SALT_BYTES)
    derived = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=_SCRYPT_N,
        r=_SCRYPT_R,
        p=_SCRYPT_P,
        dklen=_SCRYPT_DKLEN,
    )
    return f"scrypt${_SCRYPT_N}${_SCRYPT_R}${_SCRYPT_P}${salt.hex()}${derived.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        scheme, n_str, r_str, p_str, salt_hex, expected_hex = stored_hash.split("$", 5)
        if scheme != "scrypt":
            return False
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(expected_hex)
        derived = hashlib.scrypt(
            password.encode("utf-8"),
            salt=salt,
            n=int(n_str),
            r=int(r_str),
            p=int(p_str),
            dklen=len(expected),
        )
        return hmac.compare_digest(derived, expected)
    except (ValueError, TypeError):
        return False


def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64url_decode(segment: str) -> bytes:
    padding = "=" * (-len(segment) % 4)
    return base64.urlsafe_b64decode(segment + padding)


def password_fingerprint(password_hash: str) -> str:
    return hashlib.sha256(password_hash.encode("utf-8")).hexdigest()[:16]


def create_access_token(
    user_id: int,
    email: str,
    password_hash: str,
    *,
    token_version: int = 1,
    role: str = "USER",
    remember_me: bool = False,
    impersonated_by: int | None = None,
    actor_token_version: int | None = None,
    actor_password_hash: str | None = None,
    ttl_seconds: int | None = None,
) -> str:
    now = int(time.time())
    default_ttl = (
        settings.AUTH_REMEMBER_TTL_SECONDS if remember_me else settings.AUTH_SESSION_TTL_SECONDS
    )
    ttl = default_ttl if ttl_seconds is None else ttl_seconds
    header = _b64url_encode(
        json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode("utf-8")
    )
    claims: dict[str, Any] = {
        "sub": str(user_id),
        "email": email,
        "pwd": password_fingerprint(password_hash),
        "tv": token_version,
        "role": role,
        "rem": bool(remember_me),
        "iat": now,
        "exp": now + ttl,
    }
    if impersonated_by is not None:
        claims["imp_by"] = impersonated_by
        claims["imp_tv"] = actor_token_version if actor_token_version is not None else 1
        claims["imp_pwd"] = password_fingerprint(actor_password_hash or "")
    payload = _b64url_encode(
        json.dumps(claims, separators=(",", ":")).encode("utf-8")
    )
    signing_input = f"{header}.{payload}".encode("ascii")
    sig = hmac.new(
        settings.AUTH_SECRET_KEY.encode("utf-8"),
        signing_input,
        hashlib.sha256,
    ).digest()
    return f"{header}.{payload}.{_b64url_encode(sig)}"


def decode_access_token(token: str) -> dict[str, Any]:
    parts = token.split(".")
    if len(parts) != 3:
        raise ValueError("Malformed token")
    header_b64, payload_b64, sig_b64 = parts
    signing_input = f"{header_b64}.{payload_b64}".encode("ascii")
    expected_sig = hmac.new(
        settings.AUTH_SECRET_KEY.encode("utf-8"),
        signing_input,
        hashlib.sha256,
    ).digest()
    try:
        provided_sig = _b64url_decode(sig_b64)
        header = json.loads(_b64url_decode(header_b64))
        payload = json.loads(_b64url_decode(payload_b64))
    except Exception as exc:
        raise ValueError("Malformed token") from exc

    if not hmac.compare_digest(provided_sig, expected_sig):
        raise ValueError("Invalid token signature")
    if not isinstance(header, dict) or header.get("alg") != "HS256":
        raise ValueError("Invalid token algorithm")
    if not isinstance(payload, dict):
        raise ValueError("Invalid token payload")

    exp = payload.get("exp")
    if not isinstance(exp, int) or exp <= int(time.time()):
        raise ValueError("Token expired")

    sub = payload.get("sub")
    try:
        user_id = int(str(sub))
    except (ValueError, TypeError) as exc:
        raise ValueError("Invalid token subject") from exc
    if user_id <= 0:
        raise ValueError("Invalid token subject")

    raw_tv = payload.get("tv", 1)
    try:
        tv = int(raw_tv)
    except (ValueError, TypeError) as exc:
        raise ValueError("Invalid token version") from exc
    if tv < 1:
        raise ValueError("Invalid token version")

    raw_imp_by = payload.get("imp_by")
    imp_by: int | None = None
    imp_tv: int | None = None
    if raw_imp_by is not None:
        try:
            imp_by = int(raw_imp_by)
            imp_tv = int(payload.get("imp_tv", 1))
        except (ValueError, TypeError) as exc:
            raise ValueError("Invalid impersonation claim") from exc
        if imp_by <= 0 or imp_tv < 1:
            raise ValueError("Invalid impersonation claim")

    return {
        "user_id": user_id,
        "email": str(payload.get("email") or ""),
        "pwd": str(payload.get("pwd") or ""),
        "tv": tv,
        "role": str(payload.get("role") or "USER"),
        "rem": bool(payload.get("rem", False)),
        "imp_by": imp_by,
        "imp_tv": imp_tv,
        "imp_pwd": str(payload.get("imp_pwd") or ""),
        "exp": exp,
    }
