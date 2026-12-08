# Implementation handoff

## Objective

Turn Remote Manual Sync into a reliable, self-hostable, open-source Obsidian sync solution. Implement all feature areas listed below, in safety-first stages. Do not assume that a prototype is safe for production vaults; maintain independent versioned backups during development and validation.

## Current state

- TypeScript Obsidian plugin with manual two-way WebDAV sync and a Python WsgiDAV server packaged with Docker Compose.
- Conflict detection skips conflicting paths; deletions are not propagated. `.obsidian` is excluded. Credentials are currently stored unencrypted in the plugin's vault data. Server-side content is plaintext; there is no end-to-end encryption.
- The project is MIT licensed and initialized as a local Git repository; it has not been published or submitted to Obsidian's community directory.
- A test note was uploaded and downloaded between disposable vaults; its SHA-256 matched across both vaults and the test server. This is not a complete reliability or security assessment.
- Read `README.md` for installation, server deployment, and current safety limitations. Run `npm ci`, `npm test`, and `npm run build` before changing behavior.

## Requested features

1. **Conflict review:** show path and both versions, support comparison and explicit resolution choices, preserve recoverable copies, and protect against concurrent changes during resolution. Test add/add, edit/edit, delete/edit, binary files, and races.
2. **Sync status and history:** persistent last success and per-run counts, detailed actionable errors and conflict paths, progress/cancellation where safe, and no secret leakage in logs.
3. **Recovery and version history:** retain server-side previous versions and restore individual files; specify retention and storage limits, access controls, and backups. Ensure cleanup and restores cannot destroy the only copy.
4. **Preview:** compute and display proposed uploads, downloads, deletions and conflicts before applying; detect stale plans and revalidate preconditions at execution.
5. **Automatic sync:** opt-in startup, interval, and change-triggered sync with debounce, serialization, retry/backoff, offline handling, and no concurrent runs. Confirm behavior on desktop and mobile.
6. **Selective sync:** configurable folder/path patterns, file types and size limits; safe defaults and explicit behavior when rules change. Exclusions must not trigger deletions.
7. **Deletions and renames:** opt-in propagation with durable tombstones, offline-device handling, conflict detection, a recovery period, and no mass-deletion on a missing or inaccessible root. Treat rename detection conservatively. Provide migration from existing baseline and tests across devices.
8. **Multiple vaults:** dedicated remote namespace and independently configured credentials/settings for each vault, isolation, safe migration, and setup workflow that prevents accidental mixing.
9. **End-to-end encryption:** design and review a versioned, authenticated encryption format, key derivation, key management/recovery and rotation, encrypted metadata policy, multi-device onboarding, and migrations. Use established audited cryptographic primitives; do not invent cryptography or claim security without independent review. Explain what metadata remains visible and handle lost keys honestly.
10. **Credential storage:** research actual Obsidian platform APIs and use OS-backed secure storage where supported, including mobile; explicitly document and obtain consent for any weaker fallback. Avoid exposing secrets in files, logs, URLs, or screenshots; migration must not silently lose access.
11. **Public release:** prepare public repository with contributing, security disclosure, CI, release workflow and documentation; review current Obsidian community-plugin requirements before submission. Publish or submit only with the owner's explicit approval and repository/account details. Do not claim directory acceptance before it happens.

## Safety and implementation order

First audit existing sync engine and server behavior, especially concurrent writes, atomicity, path traversal, ETags, serialization and failure recovery. Add regression and real WebDAV integration tests before changing semantics. Implement observability, conflict review, preview and recoverable server history before any automatic or destructive sync. Design deletions, encryption and multi-device migration before implementing them. Feature-flag incomplete behavior and never silently change the on-disk/remote format without a tested migration and rollback plan.

Test interrupted syncs, concurrent writers, offline clients, authentication failures, large files, nested and Unicode paths, case collisions, devices on old versions, and restoration. Verify independently on actual supported Obsidian desktop and mobile clients; automated unit tests alone do not establish app compatibility. Keep live deployments stable: do not change it or touch real vault data until changes are reviewed, tested using isolated resources, and deployment is authorized.

## Definition of done

All requested features implemented or explicitly marked unsupported with a rationale; build and automated tests pass; actual integration and recovery tests pass; documentation covers installation, upgrades, security, backups, recovery, limitations, and self-hosted deployment. Report what was verified and what remains, including any independent security review or public submission still outstanding.
