"""Google OAuth 2.0 / OIDC helpers using httpx and cryptography."""

import hashlib
import hmac
import json
import secrets
import time
from dataclasses import dataclass
from typing import Any, Literal
from urllib.parse import urlencode

import httpx
from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import padding, rsa

from src.auth.utils import _b64url_decode, _b64url_encode
from src.config import settings

OAuthProvider = Literal["google"]

GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs"
GOOGLE_ISSUERS = frozenset({"https://accounts.google.com", "accounts.google.com"})

OAUTH_STATE_COOKIE_NAME = "payday_oauth_state"
OAUTH_STATE_TTL_SECONDS = 600
_JWKS_CACHE_TTL_SECONDS = 3600
_CLOCK_SKEW_SECONDS = 60

_jwks_cache: dict[str, tuple[float, list[dict[str, Any]]]] = {}


class OAuthError(Exception):
    """Raised when an OAuth or OIDC protocol check fails."""


@dataclass(slots=True)
class OAuthIdentity:
    provider: OAuthProvider
    subject: str
    email: str | None
    email_verified: bool
    name: str | None


def _signing_key(purpose: str) -> bytes:
    return f"{purpose}:{settings.AUTH_SECRET_KEY}".encode()


def _sign_blob(payload: dict[str, Any], purpose: str) -> str:
    encoded = _b64url_encode(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    sig = hmac.new(_signing_key(purpose), encoded.encode("ascii"), hashlib.sha256).digest()
    return f"{encoded}.{_b64url_encode(sig)}"


def _verify_blob(token: str, purpose: str) -> dict[str, Any]:
    parts = token.split(".")
    if len(parts) != 2:
        raise OAuthError("Malformed OAuth state.")
    encoded, sig_b64 = parts
    try:
        expected_sig = hmac.new(
            _signing_key(purpose), encoded.encode("ascii"), hashlib.sha256
        ).digest()
        provided_sig = _b64url_decode(sig_b64)
        payload = json.loads(_b64url_decode(encoded))
    except Exception as exc:
        raise OAuthError("Malformed OAuth state.") from exc

    if not hmac.compare_digest(provided_sig, expected_sig):
        raise OAuthError("Invalid OAuth state signature.")
    if not isinstance(payload, dict):
        raise OAuthError("Invalid OAuth state payload.")
    exp = payload.get("exp")
    if not isinstance(exp, int) or exp <= int(time.time()):
        raise OAuthError("OAuth state expired.")
    return payload


def create_oauth_state_token(provider: OAuthProvider, nonce: str, csrf: str = "") -> str:
    return _sign_blob(
        {
            "p": provider,
            "n": nonce,
            "c": csrf,
            "exp": int(time.time()) + OAUTH_STATE_TTL_SECONDS,
        },
        purpose="oauth-state",
    )


def verify_oauth_state_token(token: str, expected_provider: OAuthProvider) -> dict[str, Any]:
    payload = _verify_blob(token, purpose="oauth-state")
    if payload.get("p") != expected_provider:
        raise OAuthError("OAuth provider mismatch.")
    if not payload.get("n"):
        raise OAuthError("Missing OAuth nonce.")
    return payload


def encode_oauth_cookie(payload: dict[str, Any]) -> str:
    return _sign_blob(
        {
            **payload,
            "exp": int(time.time()) + OAUTH_STATE_TTL_SECONDS,
        },
        purpose="oauth-cookie",
    )


def decode_oauth_cookie(raw: str) -> dict[str, Any]:
    payload = _verify_blob(raw, purpose="oauth-cookie")
    return {
        "csrf": str(payload.get("csrf") or ""),
        "code_verifier": str(payload.get("code_verifier") or ""),
        "nonce": str(payload.get("nonce") or ""),
        "remember_me": bool(payload.get("rem", False)),
        "link_user_id": payload.get("link") if isinstance(payload.get("link"), int) else None,
        "return_to": (
            payload["ret"]
            if payload.get("ret") in ("/login", "/register", "/", "/admin")
            else "/login"
        ),
    }


def generate_pkce_pair() -> tuple[str, str]:
    code_verifier = secrets.token_urlsafe(48)
    digest = hashlib.sha256(code_verifier.encode("ascii")).digest()
    return code_verifier, _b64url_encode(digest)


async def fetch_jwks(jwks_url: str, *, force_refresh: bool = False) -> list[dict[str, Any]]:
    now = time.monotonic()
    cached = _jwks_cache.get(jwks_url)
    if not force_refresh and cached is not None and cached[0] > now:
        return cached[1]

    async with httpx.AsyncClient(timeout=10.0) as http:
        res = await http.get(jwks_url)
        res.raise_for_status()
        body = res.json()

    keys = body.get("keys")
    if not isinstance(keys, list):
        raise OAuthError("Invalid JWKS response.")
    _jwks_cache[jwks_url] = (now + _JWKS_CACHE_TTL_SECONDS, keys)
    return keys


def _rsa_key_from_jwk(jwk: dict[str, Any]) -> rsa.RSAPublicKey:
    try:
        n_bytes = _b64url_decode(str(jwk["n"]))
        e_bytes = _b64url_decode(str(jwk["e"]))
    except (KeyError, ValueError, TypeError) as exc:
        raise OAuthError("Malformed RSA JWK.") from exc
    n_int = int.from_bytes(n_bytes, "big")
    e_int = int.from_bytes(e_bytes, "big")
    return rsa.RSAPublicNumbers(e_int, n_int).public_key()


def _find_rsa_jwk(keys: list[dict[str, Any]], kid: str) -> dict[str, Any] | None:
    for item in keys:
        if isinstance(item, dict) and item.get("kid") == kid and item.get("kty") == "RSA":
            return item
    return None


async def verify_oidc_id_token(
    id_token: str,
    *,
    jwks_url: str,
    issuers: frozenset[str],
    audience: str,
    expected_nonce: str,
) -> dict[str, Any]:
    parts = id_token.split(".")
    if len(parts) != 3:
        raise OAuthError("Malformed ID token.")
    header_b64, payload_b64, sig_b64 = parts
    try:
        header = json.loads(_b64url_decode(header_b64))
        payload = json.loads(_b64url_decode(payload_b64))
        signature = _b64url_decode(sig_b64)
    except Exception as exc:
        raise OAuthError("Malformed ID token encoding.") from exc

    if not isinstance(header, dict) or not isinstance(payload, dict):
        raise OAuthError("Malformed ID token structure.")
    if header.get("alg") != "RS256":
        raise OAuthError("Unsupported ID token algorithm.")
    kid = str(header.get("kid") or "")
    if not kid:
        raise OAuthError("Missing ID token key ID.")

    keys = await fetch_jwks(jwks_url)
    jwk = _find_rsa_jwk(keys, kid)
    if jwk is None:
        keys = await fetch_jwks(jwks_url, force_refresh=True)
        jwk = _find_rsa_jwk(keys, kid)
    if jwk is None:
        raise OAuthError("Unknown ID token signing key.")

    public_key = _rsa_key_from_jwk(jwk)
    try:
        signing_input = f"{header_b64}.{payload_b64}".encode("ascii")
        public_key.verify(signature, signing_input, padding.PKCS1v15(), hashes.SHA256())
    except (InvalidSignature, UnicodeEncodeError) as exc:
        raise OAuthError("Invalid ID token signature.") from exc

    if str(payload.get("iss") or "") not in issuers:
        raise OAuthError("Invalid ID token issuer.")

    aud = payload.get("aud")
    if isinstance(aud, list):
        valid_aud = audience in [str(item) for item in aud]
    else:
        valid_aud = str(aud or "") == audience
    if not valid_aud:
        raise OAuthError("Invalid ID token audience.")

    exp = payload.get("exp")
    if not isinstance(exp, (int, float)) or exp <= time.time() - _CLOCK_SKEW_SECONDS:
        raise OAuthError("ID token expired.")

    token_nonce = str(payload.get("nonce") or "")
    if not expected_nonce or not hmac.compare_digest(token_nonce, expected_nonce):
        raise OAuthError("Invalid ID token nonce.")

    if not str(payload.get("sub") or "").strip():
        raise OAuthError("Missing ID token subject.")

    return payload


def _is_email_verified(value: Any) -> bool:
    return value is True or (isinstance(value, str) and value.strip().lower() == "true")


def build_google_authorize_url(
    redirect_uri: str,
    *,
    remember_me: bool = False,
    link_user_id: int | None = None,
    return_to: str = "/login",
) -> tuple[str, str]:
    client_id = (settings.GOOGLE_CLIENT_ID or "").strip()
    if not client_id:
        raise OAuthError("Google OAuth is not configured.")

    nonce = secrets.token_urlsafe(24)
    csrf = secrets.token_urlsafe(24)
    code_verifier, code_challenge = generate_pkce_pair()
    state = create_oauth_state_token("google", nonce=nonce, csrf=csrf)
    cookie_value = encode_oauth_cookie(
        {
            "csrf": csrf,
            "code_verifier": code_verifier,
            "nonce": nonce,
            "rem": bool(remember_me),
            "link": link_user_id,
            "ret": return_to,
        }
    )

    params = urlencode(
        {
            "client_id": client_id,
            "redirect_uri": redirect_uri,
            "response_type": "code",
            "scope": "openid email profile",
            "state": state,
            "nonce": nonce,
            "code_challenge": code_challenge,
            "code_challenge_method": "S256",
            "prompt": "select_account",
        }
    )
    return f"{GOOGLE_AUTH_URL}?{params}", cookie_value


async def exchange_google_code(
    code: str,
    code_verifier: str,
    redirect_uri: str,
    expected_nonce: str,
) -> OAuthIdentity:
    client_id = (settings.GOOGLE_CLIENT_ID or "").strip()
    client_secret = (settings.GOOGLE_CLIENT_SECRET or "").strip()
    if not client_id or not client_secret:
        raise OAuthError("Google OAuth is not configured.")

    async with httpx.AsyncClient(timeout=10.0) as http:
        res = await http.post(
            GOOGLE_TOKEN_URL,
            data={
                "code": code,
                "client_id": client_id,
                "client_secret": client_secret,
                "redirect_uri": redirect_uri,
                "grant_type": "authorization_code",
                "code_verifier": code_verifier,
            },
        )
    if res.status_code >= 400:
        raise OAuthError(f"Google token exchange failed ({res.status_code}).")

    token_data = res.json()
    id_token = token_data.get("id_token")
    if not isinstance(id_token, str) or not id_token:
        raise OAuthError("Missing Google ID token.")

    claims = await verify_oidc_id_token(
        id_token,
        jwks_url=GOOGLE_JWKS_URL,
        issuers=GOOGLE_ISSUERS,
        audience=client_id,
        expected_nonce=expected_nonce,
    )
    raw_name = claims.get("name")
    return OAuthIdentity(
        provider="google",
        subject=str(claims["sub"]),
        email=str(claims["email"]) if claims.get("email") else None,
        email_verified=_is_email_verified(claims.get("email_verified")),
        name=str(raw_name).strip() if isinstance(raw_name, str) and raw_name.strip() else None,
    )
