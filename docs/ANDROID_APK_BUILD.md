# Android APK build and laptop connection

OpenUltron now has a Tauri 2 Android ARM64 debug APK build lane. The Android shell reuses the existing React/Vite frontend. It is designed as a companion client: the AI runtime and provider credentials remain on the laptop/server.

## Latest verified Android build

- A successful ARM64 debug APK build was recorded on December 13, 2026.
- Build workflow: [Android APK (debug)](https://github.com/ankitkumar9129879911-jpg/OpenUltron/actions/workflows/android-apk.yml)
- Earlier successful run: [run 49118950030](https://github.com/ankitkumar9129879911-jpg/OpenUltron/actions/runs/49118950030)
- Artifact name: `ultron-android-debug-apk` (14-day retention).

That run proves the native Android build pipeline can compile the Tauri/Rust shell. It is not a physical-device installation/smoke test. Later Android connection-screen changes must be validated by the newer branch workflow before treating that newer APK as verified.

## Build and download

1. Open the repository's **Actions** tab.
2. Select **Android APK (debug)**.
3. Choose **Run workflow** on the `feat/android-apk-ci` branch, or push a branch change to trigger it.
4. When it succeeds, open the run and download the `ultron-android-debug-apk` artifact.

The workflow uses GitHub-hosted Android SDK/NDK tooling and does not require signing keys or provider API secrets. It produces an ARM64 debug APK for testing, not a Play Store release.

## Connect Android to the laptop (current MVP)

The repository already has bearer API-key authentication for HTTP API routes and authenticated WebSocket handshakes. The Android app skips the desktop-only first-run process launcher and exposes the existing **Settings → Connection** fields for the laptop server URL and API key.

On the laptop:

1. Generate a server API key with `ultron auth create-key`. This stores the key in the OpenUltron user config with restrictive file permissions.
2. Configure a secure transport before remote use: use HTTPS or a trusted private VPN. Do not send the API key over an unencrypted public network.
3. Start the server on the interface reachable through that secure connection, for example `ultron serve --host 0.0.0.0 --port 8000`. The server's existing bind-safety check refuses a non-loopback bind if no API key is configured.
4. Keep the API key private. Do not paste it into source files, public issue reports, screenshots, or chat messages.

On Android:

1. Install the debug APK on the test phone.
2. Open **Settings → Connection**.
3. Enter the laptop API's HTTPS/VPN URL (for example, `https://your-private-host.example`) and the key generated on the laptop.
4. Return to chat; the app will retry fetching server information and models when the connection settings change.

The server's default CORS allow-list includes the Tauri Android WebView origin `http://tauri.localhost`. If your server has a custom CORS allow-list, include the app's Tauri origin as appropriate. Do not use wildcard CORS with credentials.

## What works and what remains

- Desktop tray, autostart, global shortcuts, and single-instance integrations remain enabled on Windows, macOS, and Linux. They are gated out only in Android builds; desktop implementations have not been removed.
- Android does not start the laptop's Python/Ollama child processes locally. It is a remote client for the API server.
- Provider keys (OpenAI, Anthropic, Google, etc.) remain configured on the laptop/server. The Android build does not embed them.
- The Android client currently stores the server API key in the existing app settings storage. A dedicated Android Keystore-backed credential store is still future work; treat the phone's app data as sensitive.
- This MVP uses the existing shared server API key, not one-time QR pairing or per-device revocable tokens. `ultron auth revoke-key` revokes that shared key, so it disconnects every client using it.
- No per-action permission handoff or special mobile approval layer has been added; existing server authorization/approval gates remain authoritative.
- Physical phone installation, microphone behavior, push notifications, reconnect behavior, and full end-to-end chat still need device-level smoke tests.

## Security boundaries

- Keep loopback-only server binding as the default for normal desktop use.
- Do not bind to `0.0.0.0` without a configured server API key; the server has a guard for this.
- Use HTTPS or a trusted private VPN for remote transport. A bearer key alone does not encrypt network traffic.
- Do not cache provider keys or private API responses in the PWA service worker.
- Do not expose shell, local filesystem, browser automation, or desktop-control tools to the phone outside the existing server security and approval controls.
- Do not put provider credentials, server signing keys, or production signing material in frontend source or this debug workflow.

## Next security improvements

A stronger pairing flow is still planned: short-lived one-time pairing code, per-device token, token storage in Android Keystore, device list/revoke controls, explicit server-side approval policy, and a first-run QR flow. This is distinct from the current shared-key connection method.
