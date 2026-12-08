# Remote Manual Sync

MIT-licensed Obsidian community plugin and self-hosted WebDAV server. Sync is **manual**, two-way, and file-based. This is new software: test with disposable vaults and keep independent versioned backups before using it for important data. No cloud service or remote deployment is included.

## Install and configure the plugin

1. Install Node.js 22 or newer. In this directory run `npm ci`, `npm test`, and `npm run build`.
2. Copy `manifest.json` and the generated `main.js` to `<vault>/.obsidian/plugins/remote-manual-sync/` (create that directory). Do not copy `node_modules` into the vault.
3. In Obsidian, enable community plugins and enable **Remote Manual Sync**. In its settings enter the full WebDAV directory URL, username, and password. Use one dedicated empty remote directory per vault, and the same directory for each device sharing that vault. The directory must already exist.
4. Run **Remote Manual Sync: Sync now** from the command palette or use the settings button. Read the completion notice; paths and error details are logged to Obsidian's developer console. Sync devices sequentially, and wait for each run to finish.

Initial differing files with the same path are conflicts and are skipped. After an identical or successfully transferred file establishes a per-device SHA-256 baseline, a change on only one side is copied; changes on both sides are skipped with both versions unchanged. Manually compare and resolve conflicts, then sync again. Every device keeps its own baseline; resetting plugin data, changing username or URL, or initially connecting a different device loses its historical knowledge and may produce more conflicts.

Files and attachments are included, except every `.obsidian` directory. No deletions propagate: deleting on one side causes the surviving copy to be restored on a later sync. Empty directories are not synchronized. Renames appear as a new file plus a restoration of the old one. Excluded paths containing control characters, `.` or `..` components, or backslashes are ignored. Case sensitivity and filesystem filename restrictions differ across devices; avoid names differing only by case.

## Deploy a private WebDAV server

These are instructions only; deployment is not automated. Docker, Docker Compose, and Tailscale must already work on the server. Review the files before running commands. The Compose port is bound to **127.0.0.1 only**; Docker data persists in the named `webdav-data` volume. The image runs as UID 10001 and requires a writable `/data` volume. Existing ports, Serve routes, volume names, and firewall rules should be checked before deployment. Compose's project name determines the actual named-volume name; use the same project directory/name on subsequent runs. Do not use `docker compose down -v` unless deliberately destroying the data.

1. Transfer or clone this project onto your server, then SSH in and `cd` into its directory.
2. Create a private `.env` file (never commit/share it):
   ```sh
   umask 077
   $EDITOR .env
   ```
   Add `WEBDAV_USERNAME=your-user` and `WEBDAV_PASSWORD=your-long-random-password`, one per line. Avoid `:` in the username. Use a strong unique password; Compose `.env` syntax has special quoting/interpolation rules, so quote special characters appropriately. Protect host access and backups: container environment variables are visible to privileged Docker users.
3. Run `docker compose up -d --build`, then `docker compose ps` and `docker compose logs webdav`. Confirm host-only binding with `ss -ltn | grep 8080` and check local authentication with `curl -i http://127.0.0.1:8080/` (expect 401). Do not expose the container port directly to LAN or the internet.
4. Enable MagicDNS and HTTPS certificates for the tailnet if needed. After checking for existing Serve routes, run `tailscale serve --bg 8080` (use `sudo` if required on Linux). This makes the loopback server available over HTTPS **within the tailnet**, not public internet; do not use Funnel. Tailscale prints the HTTPS MagicDNS URL. Verify `tailscale serve status` and restrict access with tailnet grants/ACLs; test from an authorized and unauthorized device. Instructions: https://tailscale.com/docs/solutions/host-private-server-docker and https://tailscale.com/docs/reference/tailscale-cli/serve .
5. Configure that HTTPS URL in the plugin on each device connected to the tailnet. Verify an isolated test vault both ways before using real data. Tailscale Serve shares the root path: inspect existing routes before adding or removing it. Stop the route with `tailscale serve --https=443 off` only after verifying it is not used by another service.

A separately managed TLS reverse proxy can replace Serve, but must be reachable only through Tailscale and forward WebDAV methods and conditional headers unchanged, allow the required request sizes, and validate its certificate. Never send Basic credentials over plaintext networks. The container itself serves HTTP; TLS terminates at the local proxy. Review proxy logs and authentication exposure. Tailscale encryption protects the network path but does not encrypt stored files.

## Security and reliability limitations

- Do not change connection settings while a sync is running: settings are mutable during a run and changing them may mix credentials or baseline history.
- Credentials and baseline hashes are stored **unencrypted** in `.obsidian/plugins/remote-manual-sync/data.json`. Protect the vault, device, backups, and server. This plugin excludes `.obsidian` from synchronization, but other sync tools may not. Password entry is visually masked, not securely stored.
- Server files and backups are plaintext. There is no end-to-end encryption, history, automatic sync, merge, lock protocol, or background scheduler. Use independent encrypted, versioned backups and test restoration.
- The remote server must correctly honor `If-None-Match: *`, `If-Match`, and strong ETags. Missing strong ETags cause existing remote-file updates to be skipped. A broken or hostile WebDAV server/proxy that ignores preconditions can overwrite concurrent writes. The local Obsidian adapter does not provide atomic compare-and-swap: an edit during the small interval between the last check and write can be overwritten. Do not edit while syncing, and do not run simultaneous syncs on multiple devices. These safeguards are not a substitute for backups.
- Files are read and hashed in full, and listings are recursive; large vaults/files use substantial memory and time. Interrupted/error runs may partially complete; review the notice and console and retry. Redirects and untrusted WebDAV endpoints may expose credentials; use only a trusted direct HTTPS endpoint. Server administrators can access or modify all files.
- Obsidian's mobile networking, plugins, and filesystem behavior vary; desktop and mobile app integration have not been verified. The bundled server is single-user, with no per-user isolation or rate limiting. Restrict access and patch dependencies regularly.

## Development and verification

`npm test` runs offline decision and sync-engine tests. The optional live WebDAV test uses a **disposable test server** configured with username/password `test` and writes files under its root: `WEBDAV_INTEGRATION_URL=http://127.0.0.1:8080/ npm test`. Never point that test at a real vault. `npm run build` type-checks and bundles the plugin. `npm audit` checks npm dependency advisories. The Python WebDAV server and the Docker image have separate dependencies.

License: [MIT](LICENSE).
