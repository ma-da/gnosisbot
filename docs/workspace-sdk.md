# Workspace SDK v0.2 (structured records)

Source-only milestone; not yet exposed by the UI. Same Gnosis origin, no new CSS, dependencies, services or media upload APIs. This package includes the tested backend v0.1 and is cumulative against bf8ce93. Backend design is described in workspace-backend.md.

## Interface

```js
import {workspace} from '/assets/js/workspace/index.js';
await workspace.open(); // validates current cookie session; unlocks existing local data
await workspace.create({mode:'standard'}); // or {mode:'encrypted',credential: existing key string or JSON}
await workspace.set('soul.profile', {birth:{date:'2000-01-01'}});
const profile = await workspace.get('soul.profile');
const names = await workspace.list();
await workspace.delete('soul.profile');
const backup = await workspace.export(); // JSON string, save locally as .gnosis
await workspace.import(backup, {credential, replace:false});
workspace.lock();
```

Open before use, create only for a new workspace. `get` returns null for absent record. Import into a nonempty workspace requires explicit `replace:true`; validate before commit. No merge or in-place encryption-mode conversion yet. UI must show import mode and confirm destructive replacement. No new key managed by the user; existing Ed25519 credential is required once to create encrypted mode or recover. Never persist the signing key for this purpose. UI must clear key inputs and transient plaintext on lock. Copy/download of the original credential is only possible when it is supplied, not reconstructed from session. Do not request it from a server.

`on(type, handler)` returns unsubscribe. Events: workspace:opened, workspace:locked, record:changed, record:deleted. Cross-tab events contain no record values and external changes contain no record names. Session-change event locks across tabs; pagehide locks current tab. Each data operation revalidates the session, fail closed on network/auth failure; no periodic polling. UI should reopen after account session refresh and lock/clear any plaintext on sign-out or account change. No claim of instant detection of server revocation while an idle tab has no requests. Same-origin scripts can invoke local operations; event/SDK controls are not an isolation boundary. AI permission/context interfaces will be implemented with the account integration. No broad AI retrieval interface in this release.

## Storage

IndexedDB `gnosis.workspace.v1`, store `workspaces`, primary key `account`. One bounded snapshot per account, optimistic compare-and-swap revision to avoid lost writes between tabs, transactionally replaced after validation. JSON values only, namespaced names, max 1000 records, 4 MiB per JSON value, about 8 MiB serialized snapshot budget. These are temporary structured-data limits, not browser limits. Media/OPFS and streaming exports are later milestones; no binary data in v1. Browser persistence/quotas, backups and loss warnings belong in the UI.

## Cryptography and format

All operations in Web Crypto. Random 32-byte master key imported as nonextractable AES-GCM. 12 random bytes per nonce; 128-bit tags. AAD is UTF-8 JSON array `["gnosis.workspace.v1", ...parts]` with no whitespace. Record AAD parts `record,account,id,name`; device AAD `device-envelope,account,id,keyVersion`; recovery AAD `recovery,account,id`; manifest AAD `backup-manifest,account,id`. Base64url unpadded and canonical. Account is lowercase SHA-256 of raw 32-byte Ed25519 public key; id is UUID. Record plaintext is UTF-8 JSON `{value,updated_at}`.

Device envelope key: HMAC-SHA256 with random nonextractable IndexedDB CryptoKey over context `device-wrap,account,id,keyVersion,base64url(serverFactor)`; 32-byte output imported as AES-GCM. Server factor never written to storage or backup. Both components required; no raw signing credential persisted. Recovery envelope key: validate public/account fingerprint and signing pair locally; use canonical Ed25519 PKCS#8 prefix `302e020100300506032b657004220420` followed by 32-byte seed; HKDF-SHA256(seed, random 32-byte salt, info context `recovery-wrap,account,id`) derives AES-256-GCM. Recovery wraps the same master key, independent of server or device. Key seed byte buffers cleared best effort; JS memory cannot guarantee erasure.

Portable JSON backup: `{format:"gnosis.workspace.v1",account,id,mode,recovery,records,manifest?}`. Encrypted recovery `{salt,iv,data}`, device envelope and device key omitted. `records` maps names to `{iv,data}` (encrypted) or `{value,updated_at}` (standard). Encrypted manifest wraps SHA-256 of UTF-8 JSON sorted array of `[recordName,record]` pairs, detecting tampered or removed entries; not anti-rollback. Standard backups contain plaintext and no cryptographic integrity claim. `recoverBackup(text,credential,account)` recovers structured records offline without server calls; UI-independent offline recovery tool still planned. Record names/account IDs/encryption mode and sizes are not encrypted; record contents are. No server content storage.

## Test and release limitations

`node tests/test_workspace_sdk.mjs` uses real Web Crypto and a memory adapter, covers wrong account key, encrypted persistence representation, import/recovery, tampering, account switch, sign-out, standard mode. Browser smoke harness: serve repository root locally over localhost (not production), open `/tests/workspace_sdk_browser.html`; uses real IndexedDB and simulated auth. Node tests run in existing CI via test_*.mjs. Browser harness and real account-page lifecycle tests remain required before enabling production. No full CI or production migration in this increment. Existing unrelated live files, including migration 9091, must be reconciled before production restart.
