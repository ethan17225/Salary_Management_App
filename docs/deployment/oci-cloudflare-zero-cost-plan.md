# ChequeMate Zero-Cost Production Deployment Plan

**Target domain:** `https://chequemate.online` (Cloudflare Zone ID: `c85a25ef2986d832243dd99de33589d1`)  
**Cloudflare Account ID:** `408d43e66cf3a0fec17729e83ecaef79`  
**Architecture:** OCI Always Free ARM VM (`VM.Standard.A1.Flex`) + Docker Compose + Cloudflare Tunnel + Cloudflare Workers AI (11B+ Vision) + Cloudflare R2 Nightly Backups  
**Estimated recurring cost:** `\$0/month` (excluding domain renewal)

---

## 1. Executive Summary & Cost Ledger

This plan puts ChequeMate live for public users at `https://chequemate.online` without paying for compute, managed PostgreSQL, reverse-proxy bandwidth, TLS, or vision inference. It keeps the entire Next.js 15 + FastAPI + PostgreSQL 16 + Alembic stack intact and isolates both the API and database on a private Docker network behind a single outbound Cloudflare Tunnel.

| Component | Service / Implementation | Free-Tier Allowance | Monthly Cost |
| :--- | :--- | :--- | :--- |
| **Compute Host** | OCI Always Free `VM.Standard.A1.Flex` (Ubuntu 24.04 ARM64) | Up to 4 ARM OCPUs, 24 GB RAM, 200 GB boot volume, 10 TB/mo egress | `\$0/mo` |
| **App & Database** | Docker Compose (`frontend`, `backend`, `postgres`, `migrate`, `cloudflared`) | Unlimited containers on VM | `\$0/mo` |
| **Ingress, DNS & SSL** | Cloudflare Tunnel + Cloudflare DNS + Universal SSL | Up to 1,000 tunnels, unlimited bandwidth, Full (Strict) TLS | `\$0/mo` |
| **Edge Security** | Cloudflare Free WAF, Rate Limiting & Cache Rules | 5 custom WAF rules, 1 rate-limiting rule, DDoS protection | `\$0/mo` |
| **Admin Protection** *(optional)* | Cloudflare Zero Trust Access | Up to 50 seats free | `\$0/mo` |
| **4B+ Vision AI** | Cloudflare Workers AI (11B+ vision via AI Gateway) | 10,000 Neurons/day free; zero model-training guarantee | `\$0/mo` |
| **OCR Fallback** | Bundled `RapidOCR` + `qwen2.5-0.5b-instruct-q4_k_m.gguf` | Runs locally inside `backend` container when vision is disabled or quota is hit | `\$0/mo` |
| **Database Backups** | Nightly `pg_dump` uploaded to Cloudflare R2 (`chequemate-backups`) | 10 GB storage, 1M Class A writes, 10M Class B reads, `\$0` egress | `\$0/mo` |

```mermaid
flowchart LR
    U["Public Users (Browser)"] -->|"HTTPS (chequemate.online)"| CF["Cloudflare Edge (SSL, WAF, Rate Limit, Cache)"]
    CF -->|"Encrypted Outbound Tunnel"| T["cloudflared Sidecar"]
    T -->|"http://frontend:3000"| FE["Next.js 15 Frontend"]
    FE -->|"/api/* proxy (BACKEND_URL)"| BE["FastAPI Backend (:8000)"]
    BE -->|"postgresql+asyncpg"| DB["PostgreSQL 16 (:5432)"]
    BE -->|"HTTPS OpenAI-compatible + Bearer Token"| AIG["Cloudflare AI Gateway -> Workers AI (11B+ Vision)"]
    CRON["Host Cron (03:00 UTC)"] -->|"pg_dump | gzip -9"| R2["Cloudflare R2 (chequemate-backups)"]
```

### Why This Architecture Fits ChequeMate
1. **Production PostgreSQL is enforced by the app:** `AppConfig.validate_security_config()` in [backend/src/config.py](../backend/src/config.py#L67-L81) rejects SQLite whenever `ENVIRONMENT != "local"`. Keeping `postgres:16-alpine` inside Docker preserves `asyncpg` and Alembic migrations with zero database rewrite.
2. **Internal `/api/*` proxy eliminates public API exposure:** [frontend/src/app/api/[...path]/route.ts](../frontend/src/app/api/[...path]/route.ts) and [frontend/src/lib/db.ts](../frontend/src/lib/db.ts) forward API requests over `BACKEND_URL` (`http://backend:8000`). Only `frontend:3000` needs to be exposed to the Cloudflare Tunnel, keeping `backend` and `postgres` completely unreachable from the internet and keeping `payday_session` cookies strictly first-party on `https://chequemate.online`.
3. **Privacy-safe 11B+ vision without GPU cost:** Unlike Google Gemini AI Studio or OpenRouter `:free` tiers—whose free plans permit logging/training on uploaded paystubs—Cloudflare Workers AI does not train on user inputs or outputs, and provides 11B+ vision models free up to 10,000 Neurons/day.

---

## 2. Pre-Flight Code & Repo Preparation (Before First Deploy)

Inspect and apply these three small repository adjustments before deploying to production:

1. **Support remote HTTPS vision cleanly in `OCR_RUNTIME`:**
   - Currently, `effective_vision_base_url` in [backend/src/config.py](../backend/src/config.py#L95-L100) and [backend/src/admin/config_service.py](../backend/src/admin/config_service.py#L41-L46) only activates `VISION_API_BASE_URL` when `ocr_runtime == "local"`.
   - Either add `"remote"` to `OCR_RUNTIME` (`Literal["docker", "local", "remote"]`) across `AppConfig`, `AppRuntimeConfig`, and Admin schemas, **or** temporarily set `OCR_RUNTIME=local` paired with `VISION_API_BASE_URL=<Workers AI URL>` as an interim bridge. Adding `"remote"` is cleaner because `"local"` implies host Ollama GPU.
2. **Increase remote HTTPS connect timeout & verify `response_format`:**
   - In [backend/src/paycheques/extractors.py](../backend/src/paycheques/extractors.py#L301), `httpx.Timeout(_effective_vision_timeout_seconds(), connect=2.0)` uses a 2-second TCP/TLS connect timeout tuned for localhost Ollama. Bump `connect=10.0` so remote TLS handshakes to Cloudflare never flake.
   - Run `/run-benchmark` against your chosen Workers AI vision model (`@cf/meta/llama-3.2-11b-vision-instruct` or newer catalog vision model) to confirm whether `response_format: {"type": "json_object"}` is accepted cleanly or needs prompt-only JSON fallback.
3. **Respect Cloudflare's 100-second proxy read timeout:**
   - Cloudflare Free enforces a **100-second** HTTP read timeout between Cloudflare's edge and the origin. Set `VISION_TIMEOUT_SECONDS=90.0` in production so a slow vision call finishes or falls back to `RapidOCR` + `Qwen 0.5B` before Cloudflare returns a `524` timeout.
4. **ARM64 build verification:**
   - [backend/Dockerfile](../backend/Dockerfile) compiles `llama-cpp-python` from source (`cmake` + `build-essential`). On an OCI `VM.Standard.A1.Flex` (`aarch64`) host, the initial Docker build will take several minutes; after that, wheel caching keeps source-only rebuilds fast.

---

## 3. Phase 1: Provision & Harden the OCI Always Free ARM VM

### 3.1 Create the OCI Instance
1. Sign up for an Oracle Cloud Infrastructure (OCI) account in a home region close to your primary users (note: OCI requires a credit card for identity verification, but Always Free shapes carry `\$0` usage).
   - *Tip:* Standard Always Free accounts sometimes encounter `"Out of host capacity"` when launching `VM.Standard.A1.Flex`. If that happens, retry during off-peak hours, try another Availability Domain, or upgrade to Pay-As-You-Go while staying strictly inside Always Free quotas (4 OCPU, 24 GB RAM, 200 GB total block storage, 10 TB egress). Set an OCI Budget Alert at `\$1` as a safety guardrail.
2. Create a Compute Instance:
   - **Image:** Ubuntu 24.04 Minimal (or Standard) `aarch64`
   - **Shape:** `VM.Standard.A1.Flex` — **4 OCPUs**, **24 GB RAM**
   - **Boot Volume:** **100 GB** (leaves 100 GB unused inside the 200 GB Always Free storage limit for snapshots/future volumes)
   - **SSH Key:** Upload your Ed25519 public key (`ssh-ed25519 ...`)

### 3.2 Lock Down Network Ingress (OCI + Host Firewall)
Because all web traffic arrives via an outbound `cloudflared` tunnel, **no HTTP/HTTPS/DB ports should be open to the internet**:

- **OCI VCN Security List / NSG:**
  - Remove any `0.0.0.0/0` ingress rules on ports `80`, `443`, `3000`, `8000`, `8001`, `5432`, `5433`.
  - Restrict inbound TCP `22` (SSH) to your personal IP CIDR (or disable public SSH entirely after installing Tailscale).
- **Host setup on the VM:**

```bash
# Update packages and install baseline tooling
sudo apt-get update && sudo apt-get upgrade -y
sudo apt-get install -y curl git jq ufw fail2ban unattended-upgrades ca-certificates gnupg rclone gzip

# Install Docker Engine + Compose v2 plugin (official repo)
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker "$USER"

# Configure Docker log rotation so container logs never fill disk
sudo tee /etc/docker/daemon.json >/dev/null <<'EOF'
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}
EOF
sudo systemctl restart docker

# Add 4 GB swap safety net
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

# Enable host firewall (SSH only; Tunnel needs only outbound 443/7844)
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH
sudo ufw --force enable
```

---

## 4. Phase 2: Cloudflare Tunnel & DNS (`chequemate.online`)

Your domain `chequemate.online` (`c85a25ef2986d832243dd99de33589d1`) is already active on Cloudflare.

1. **Create a Remotely-Managed Tunnel:**
   - Go to **Cloudflare Zero Trust** → **Networks** → **Tunnels** → **Create a tunnel**.
   - Choose **Cloudflared**, name it `chequemate-prod`, and copy the tunnel token (`CLOUDFLARE_TUNNEL_TOKEN`).
2. **Add the Public Hostname route inside the tunnel:**
   - **Subdomain:** *(leave blank for apex)*
   - **Domain:** `chequemate.online`
   - **Service Type:** `HTTP`
   - **URL:** `frontend:3000`
   - Saving this automatically creates a proxied `CNAME` record (`chequemate.online` → `<tunnel-uuid>.cfargotunnel.com`) in Cloudflare DNS.
   - **Do not** expose `backend:8000` or `postgres:5432` as tunnel hostnames.
3. **Redirect `www.chequemate.online` to the apex domain:**
   - In Cloudflare DNS for `chequemate.online`, add a proxied dummy record: `Type = AAAA`, `Name = www`, `IPv6 = 100::`, `Proxy status = Proxied`.
   - In **Rules** → **Redirect Rules**, create a rule:
     - **When incoming requests match:** Hostname equals `www.chequemate.online`
     - **Type:** Dynamic / Wildcard redirect `https://www.chequemate.online/*` → `301` → `https://chequemate.online/${1}`
   - Keeping a single canonical origin (`https://chequemate.online`) prevents split `payday_session` cookies and Google OAuth redirect mismatches.

---

## 5. Phase 3: Cloudflare Workers AI (11B+ Vision, `\$0/mo` up to 10k Neurons/day)

1. **Inspect available vision models on your account:**
   ```bash
   cf ai models list --account-id 408d43e66cf3a0fec17729e83ecaef79
   ```
   Target model: `@cf/meta/llama-3.2-11b-vision-instruct` (11B parameters, supports OpenAI-compatible `image_url` base64 payloads).
2. **Accept the model license once:**
   - In **Cloudflare Dashboard** → **AI** → **Workers AI**, open `@cf/meta/llama-3.2-11b-vision-instruct` (or trigger a one-time `agree` prompt via REST/Dashboard) and accept the Meta Llama Community License. Without this one-time agreement, API calls fail with a license-acceptance error.
3. **Create a Cloudflare AI Gateway (recommended, `\$0`):**
   - Go to **AI** → **AI Gateway** → **Create Gateway**, name it `chequemate`.
   - OpenAI-compatible base URL:
     ```text
     https://gateway.ai.cloudflare.com/v1/408d43e66cf3a0fec17729e83ecaef79/chequemate/workers-ai/v1
     ```
   - *(Direct Workers AI fallback without Gateway: `https://api.cloudflare.com/client/v4/accounts/408d43e66cf3a0fec17729e83ecaef79/ai/v1`)*
   - AI Gateway gives you free request counts, latency graphs, error logs, and rate-limiting controls over your 10,000 Neurons/day allowance.
4. **Create a least-privilege API Token:**
   - Go to **My Profile** → **API Tokens** → **Create Custom Token**:
     - **Permissions:** `Account` → `Workers AI` → `Read` (and `Run` if separated), plus `AI Gateway` → `Run` (optional).
     - **Account Resources:** Include `Thehai.nguyen.dev@gmail.com's Account` (`408d43e66cf3a0fec17729e83ecaef79`).
   - Store this token as `VISION_API_KEY` in `.env.production`.
5. **What happens if daily traffic exceeds 10,000 Neurons?**
   - On the Workers Free plan, Cloudflare stops free Workers AI requests once the 10k daily neuron pool is exhausted rather than charging unexpectedly (unless you enable Workers Paid).
   - ChequeMate's extraction pipeline ([backend/src/paycheques/extractors.py](../backend/src/paycheques/extractors.py)) catches vision HTTP errors and automatically falls back to container-local `RapidOCR` + `Qwen2.5-0.5B` so imports continue working without downtime.

---

## 6. Phase 4: Production Environment & Docker Compose Override

Clone the repo on the OCI VM (for example `/opt/chequemate`), then create two **untracked** production files alongside [docker-compose.yml](../docker-compose.yml):

### 6.1 `docker-compose.prod.yml`
Overrides [docker-compose.yml](../docker-compose.yml) to strip all host-exposed ports, drop local dev bind mounts, and attach `cloudflared` to the internal Compose network:

```yaml
services:
  postgres:
    ports: !reset []

  backend:
    ports: !reset []
    volumes: !reset []

  frontend:
    ports: !reset []

  cloudflared:
    image: cloudflare/cloudflared:latest
    command: tunnel --no-autoupdate run --token ${CLOUDFLARE_TUNNEL_TOKEN}
    depends_on:
      frontend:
        condition: service_started
    restart: unless-stopped
```

### 6.2 `.env.production` (set `chmod 600 .env.production`, never commit)

Generate secrets on the VM:
```bash
openssl rand -hex 32   # use once for AUTH_SECRET_KEY, once for POSTGRES_PASSWORD
```

Populate `.env.production`:
```dotenv
# --- Core Environment ---
ENVIRONMENT=production
PUBLIC_APP_URL=https://chequemate.online
CORS_ORIGINS=["https://chequemate.online"]

# --- Auth & Sessions ---
AUTH_SECRET_KEY=<64-hex-char-secret>
AUTH_COOKIE_SECURE=true
AUTH_SESSION_TTL_SECONDS=43200
AUTH_REMEMBER_TTL_SECONDS=2592000
ENABLE_DEMO_LOGIN=false
ENABLE_DEMO_SEED=false

# --- Google OAuth (optional; leave blank to disable) ---
GOOGLE_CLIENT_ID=<google-oauth-client-id>
GOOGLE_CLIENT_SECRET=<google-oauth-client-secret>

# --- Database ---
POSTGRES_DB=payday
POSTGRES_USER=payday
POSTGRES_PASSWORD=<32-char-random-password>
DATABASE_URL=postgresql+asyncpg://payday:<32-char-random-password>@postgres:5432/payday

# --- Vision AI (Cloudflare Workers AI 11B+) ---
# Note: use "remote" once pre-flight config change lands, or "local" if using interim config
OCR_RUNTIME=remote
VISION_API_BASE_URL=https://gateway.ai.cloudflare.com/v1/408d43e66cf3a0fec17729e83ecaef79/chequemate/workers-ai/v1
VISION_MODEL_NAME=@cf/meta/llama-3.2-11b-vision-instruct
VISION_API_KEY=<cloudflare-workers-ai-token>
VISION_TIMEOUT_SECONDS=90.0

# --- Frontend Proxy ---
BACKEND_URL=http://backend:8000

# --- Cloudflare Tunnel ---
CLOUDFLARE_TUNNEL_TOKEN=<tunnel-token-from-zero-trust>
```

### 6.3 Google OAuth Console Configuration (if enabled)
In Google Cloud Console → **APIs & Services** → **Credentials** → your OAuth 2.0 Client:
- **Authorized JavaScript origins:** `https://chequemate.online`
- **Authorized redirect URIs:** `https://chequemate.online/api/auth/oauth/google/callback` (verified against [backend/src/auth/router.py](../backend/src/auth/router.py#L340))

### 6.4 First Boot & Migration
```bash
cd /opt/chequemate
docker compose --env-file .env.production -f docker-compose.yml -f docker-compose.prod.yml up -d --build
docker compose --env-file .env.production -f docker-compose.yml -f docker-compose.prod.yml ps
docker compose --env-file .env.production -f docker-compose.yml -f docker-compose.prod.yml logs -f migrate backend frontend cloudflared
```
Verify `migrate` exited with `0` (`alembic upgrade head`), `backend` reports `healthy`, and `cloudflared` logs `Registered tunnel connection`.

---

## 7. Phase 5: Cloudflare Edge Security, SSL & Caching (Free Tier)

Configure these settings on the `chequemate.online` zone:

1. **SSL/TLS:**
   - **Overview → Encryption mode:** **Full (Strict)**
   - **Edge Certificates:** Enable **Always Use HTTPS** and **Automatic HTTPS Rewrites**.
   - Once HTTPS is verified working end-to-end, enable **HSTS** (`max-age=31536000`, `includeSubDomains`).
2. **Cache Rules (Caching → Cache Rules):**
   - **Rule 1 — Bypass API & Auth:** If `URI Path` starts with `/api/`, set **Cache eligibility = Bypass cache** (reinforces `Cache-Control: no-store` from [backend/src/main.py](../backend/src/main.py#L52-L58)).
   - **Rule 2 — Cache Static Next.js Assets:** If `URI Path` starts with `/_next/static/`, set **Eligible for cache** with Edge TTL respect/1 year (immutable hashed assets).
3. **Rate Limiting & WAF (Security → WAF, Free Tier: 1 rate-limit rule + 5 custom rules):**
   - **Rate-limiting rule (`auth-bruteforce-guard`):** Match `(http.request.uri.path starts_with "/api/auth/" and http.request.method eq "POST")` → Limit to **10 requests per 10 seconds** per IP → Action: **Block** (60s).
   - **Custom WAF rule (`import-method-guard`):** Optionally enforce expected HTTP methods and block empty/abusive user agents on `/api/paycheques/import*`.
4. **Optional Zero Trust Access on `/admin` (Free up to 50 users):**
   - In **Zero Trust** → **Access** → **Applications**, add a Self-hosted app for `chequemate.online/admin*` allowing only your email via One-Time PIN or Google IdP. This adds a Cloudflare-enforced authentication wall in front of ChequeMate's RBAC Admin Console.

---

## 8. Phase 6: Nightly Automated PostgreSQL Backups to Cloudflare R2 (`\$0/mo`)

Because PostgreSQL runs on the OCI VM's boot volume, off-host backups are mandatory before serving real users.

1. **Create the R2 Bucket & Retention Policy:**
   - In Cloudflare Dashboard → **R2 Object Storage**, create bucket `chequemate-backups` (Free tier: 10 GB/month, `\$0` egress).
   - Under bucket **Settings** → **Object Lifecycle Rules**, add a rule to **delete objects after 30 days** (keeps storage permanently under 10 GB).
2. **Create a Scoped R2 API Token:**
   - **R2** → **Manage R2 API Tokens** → **Create API Token**:
     - **Permissions:** `Object Read & Write`
     - **Specify bucket(s):** `chequemate-backups` only
   - Note the **Access Key ID**, **Secret Access Key**, and **S3 Endpoint** (`https://408d43e66cf3a0fec17729e83ecaef79.r2.cloudflarestorage.com`).
3. **Configure `rclone` on the OCI VM (as root/backup user):**
   ```bash
   sudo rclone config create r2 s3 \
     provider Cloudflare \
     access_key_id "<R2_ACCESS_KEY_ID>" \
     secret_access_key "<R2_SECRET_ACCESS_KEY>" \
     endpoint "https://408d43e66cf3a0fec17729e83ecaef79.r2.cloudflarestorage.com" \
     acl private
   ```
4. **Install Nightly Backup Script (`/usr/local/bin/backup-chequemate.sh`):**
   ```bash
   sudo tee /usr/local/bin/backup-chequemate.sh >/dev/null <<'EOF'
   #!/usr/bin/env bash
   set -euo pipefail

   APP_DIR="/opt/chequemate"
   ENV_FILE="$APP_DIR/.env.production"
   BACKUP_DIR="/var/backups/chequemate"
   STAMP="$(date -u +%Y-%m-%dT%H%M%SZ)"
   OUT_FILE="$BACKUP_DIR/chequemate-$STAMP.sql.gz"

   mkdir -p "$BACKUP_DIR"
   set -a
   # shellcheck disable=SC1090
   source "$ENV_FILE"
   set +a

   docker compose --env-file "$ENV_FILE" -f "$APP_DIR/docker-compose.yml" -f "$APP_DIR/docker-compose.prod.yml" \
     exec -T postgres pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --no-owner --no-acl | gzip -9 > "$OUT_FILE"

   # Optional: encrypt with `age -r <public-key>` before upload if storing sensitive financial records
   rclone copy "$OUT_FILE" r2:chequemate-backups/postgres/
   find "$BACKUP_DIR" -type f -name 'chequemate-*.sql.gz' -mtime +7 -delete
   EOF
   sudo chmod 700 /usr/local/bin/backup-chequemate.sh
   ```
5. **Schedule Daily Cron (`03:00 UTC`):**
   ```bash
   echo "0 3 * * * root /usr/local/bin/backup-chequemate.sh >> /var/log/chequemate-backup.log 2>&1" \
     | sudo tee /etc/cron.d/chequemate-backup >/dev/null
   ```
6. **Mandatory Restore Drill (verify before launch):**
   ```bash
   sudo /usr/local/bin/backup-chequemate.sh
   rclone ls r2:chequemate-backups/postgres/
   # Test restoring into a disposable postgres container on a temporary Docker network:
   rclone copy r2:chequemate-backups/postgres/<latest-file>.sql.gz /tmp/
   gunzip -c /tmp/<latest-file>.sql.gz | head -n 30
   ```

---

## 9. Phase 7: Launch Verification, Day-2 Operations & Upgrade Triggers

### Pre-Launch Smoke Checklist
- [ ] `curl -fsS https://chequemate.online/api/health` returns `{"ok":true}`.
- [ ] `https://chequemate.online/docs` and `/openapi.json` return `404` (`ENVIRONMENT=production`).
- [ ] `https://www.chequemate.online` returns `301` → `https://chequemate.online`.
- [ ] Sign-up / login sets `payday_session` with `Secure`, `HttpOnly`, `SameSite=Lax`; "Remember me" persists 30 days vs 12 hours; Demo login is absent/disabled.
- [ ] Google OAuth completes sign-in and lands back on `https://chequemate.online`.
- [ ] Uploading a PDF/image paystub hits Workers AI (`@cf/meta/llama-3.2-11b-vision-instruct`) in AI Gateway logs, completes in `< 90s`, and parses cleanly.
- [ ] Host reboot (`sudo reboot`) brings Docker Compose (`postgres`, `backend`, `frontend`, `cloudflared`) back online automatically.
- [ ] Nightly R2 backup script runs cleanly and passes a test restore.

### Day-2 Deploy Workflow
```bash
cd /opt/chequemate
git pull --ff-only
docker compose --env-file .env.production -f docker-compose.yml -f docker-compose.prod.yml up -d --build
docker image prune -f
```

### When to Scale Beyond `\$0/mo`
| Trigger | Symptom | Upgrade Action |
| :--- | :--- | :--- |
| **> 10,000 Neurons/day** | Heavy multi-user paystub uploads hit Workers AI free daily cap | Upgrade Workers Paid (`\$5/mo`) or enable fallback to paid excess neurons while keeping `RapidOCR` + `Qwen 0.5B` automatic fallback. |
| **Signup / bot spam** | Automated signups despite WAF rate limiting | Enable **Cloudflare Turnstile** (`\$0`) on `/register` and `/login`. |
| **VM disk / DB scale** | Database grows rapidly or needs point-in-time managed failover | Point `DATABASE_URL` to Neon Postgres (free up to 1 GB, paid after) or expand OCI block volume up to 200 GB free. |
