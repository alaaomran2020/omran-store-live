# OTP / account gateway — fail-closed contract (BLOCKED: real provider)

Status: **BLOCKED for real login** — no OTP sending provider, server secret,
challenge store or session store is configured. This change only replaces the
dead legacy Worker responses (HTTP 530 Origin DNS error, see the 2026-12-27
deep investigation) with clean fail-closed JSON. It does **not** enable
customer/employee login, and no code path here can authenticate anyone.

## Endpoints added (Cloudflare Pages Functions)

| Path | Method | Response | Client mapping (`authClient.ts`) |
|---|---|---|---|
| `/api/auth/otp/request` | POST | 501 `otp_provider_not_configured` | `PROVIDER_NOT_CONFIGURED` |
| `/api/auth/otp/verify` | POST | 501 `otp_provider_not_configured` | `PROVIDER_NOT_CONFIGURED` |
| `/api/auth/session` | GET | 401 `{authenticated:false, customer:null}` | signed out |
| `/api/auth/logout` | POST | 501 `session_service_not_configured` | ignored by client |
| `/api/auth/account/action` | POST | 501 `account_gateway_not_configured` | `NOT_CONFIGURED` |
| `/api/auth/health` | GET | 503 `{configured:false}` | provider shown as off |

Wrong methods return 405 with an `Allow` header. All responses are JSON,
`private, no-store`, `noindex`, and set no cookie. Handlers never read the
request body, so mobile numbers and codes are never logged or echoed, and
never read environment variables — setting a secret later does not silently
enable auth.

## Required before this is live (separate owner approval each)

1. **Merge + deploy** this PR (not done here).
2. **Cloudflare route exceptions**: the legacy `omran-store-live-edge` Worker
   still intercepts `/api/*`. Like `/api/auth/me` and `/api/admin/read`, each
   path above needs a no-Worker exception on apex **and** www, or requests
   keep returning 530 before reaching these Functions. No DNS/route change
   is part of this PR.
3. Verify live: every path above returns the table's status/JSON (not 530),
   homepage/products/WhatsApp ordering unchanged.

## Required for real OTP login (future, separately reviewed)

- A real sending provider (SMS/WhatsApp) account + server-side secret in
  Pages environment variables (never `VITE_*`, never in git).
- A challenge + rate-limit store (KV or D1) implementing the existing
  `shared/otp.ts` policy verbatim: 6-digit CSPRNG code, SHA-256 hash only,
  5-minute TTL, single use, max 5 wrong attempts, 45s resend cooldown,
  5 requests/mobile and 20/IP per 15 minutes. Policy logic and its
  expiry/rate/attempt tests already exist (`shared/otp.test.ts`); what is
  missing is persistence + delivery, which is why login stays BLOCKED.
- Session issuance/revocation: HttpOnly + Secure + SameSite cookie backed by
  a server-side session record; employee invite/disabled checks server-side.
- Account actions authorized against that session only.
- Then replace these fail-closed handlers endpoint by endpoint, with tests
  for expiry, replay, attempt burn, rate limiting and session isolation.

## Rollback

Revert the merge commit (removes only these new files) and redeploy; or, if
route exceptions were added, removing them restores the previous 530
behaviour (not recommended). No data, catalog, price, slug, SEO, CSP or
robots state is touched by this change.
