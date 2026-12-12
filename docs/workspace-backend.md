# Workspace v0.1 — backend control plane

This is the first increment, not an implemented browser Workspace. It adds no media or record upload capability, no new dependency, service, domain, credit charge, or user-managed credential. Routes are enabled under the existing account API flag. Workspace CSS will be integrated into account.css in the frontend increment.

## API contract

All routes use the existing authenticated session cookie and derive account ownership from the verified session, never a caller-supplied ID. POST requests require the configured Origin (production https://gnosis.bot), and all three routes reject request bodies and query strings. Fetch with credentials: same-origin, cache: no-store; POSTs have no body. Never put secrets in URLs, logs, telemetry, or browser storage in plaintext. Responses use Cache-Control: no-store, private.

- GET /api/v1/accounts/workspace/status -> {account_id, initialized, key_version} (version null if uninitialized). This reports only server unlock-factor initialization, not local workspace presence or encryption mode.
- POST /api/v1/accounts/workspace/initialize -> {account_id, key_version: 1, unlock_secret} (stable, idempotent). Call only when enabling encryption or enrolling a recovered workspace on a device.
- POST /api/v1/accounts/workspace/unlock -> same shape, 409 if no secret exists. It never initializes or rotates.
- 401 unauthenticated/revoked; 403 origin rejected; 400 unexpected payload or query. unlock_secret is 32 random bytes encoded as unpadded base64url.

## Intended client contract (not implemented here)

Generate a random independent AES-256-GCM workspace master key. For automatic unlock, use a nonextractable device HMAC key plus the server factor as input to a versioned domain-separated derivation of a wrapping key; store the device CryptoKey and wrapped master key in IndexedDB. Use independent unique nonces for GCM and authenticated context binding to account, workspace, record and format version. The server factor is not sufficient on its own. Authenticate and validate the account on every open. Discard active keys and clear private UI on sign-out, session change or account mismatch; broadcast lock across tabs. Already disclosed secrets cannot be remotely revoked. Do not persist the server unlock factor on the device.

For offline recovery, derive a separate wrapping key from the validated existing account credential with a documented canonical secret representation, HKDF salt and domain-separated info, independent of device/server factor; store the recovery envelope in the portable backup. Never store the raw account credential solely to enable recovery. Existing authenticated sessions may require re-presenting the account key once to initialize recovery. Copy/download the existing keyfile only while actually available; do not reconstruct it from a session or recovery envelope. A keyfile plus backup (not a keyfile alone) permits offline recovery. If account service is unavailable, offline recovery remains possible. The actual crypto format and test vectors must be finalized and reviewed before enabling encrypted storage.

Server factor is a credential component: protect DB backups, restrict admin access, never expose via generic inspection/export APIs, disable CDN/proxy caching for these paths, and don't log response bodies. Same-origin scripts and extensions may access unlocked data; encryption isn't isolation from malicious active scripts. No absolute device security or secure erasure promise. Existing server-backed oracle history is unchanged.

## Database and deployment

9019_workspace_keys.sql is additive and was free at the inspected GitHub baseline. It stores one stable random factor per account when initialized. No rotation endpoint; do not delete or regenerate existing values. A lost server factor requires account-key recovery and client re-enrollment; procedures for this are a future client milestone. Do not deploy this increment until the existing live untracked migration 9091 has been reconciled with the source tree, since production startup checks exact migration sets. Use an isolated test DB. Back up the real DB before later explicit migration. Do not start the worker for Workspace.
