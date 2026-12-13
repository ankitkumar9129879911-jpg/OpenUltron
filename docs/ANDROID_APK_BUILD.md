# Android APK build

OpenUltron now has a Tauri 2 Android ARM64 debug APK build lane. The Android shell reuses the existing React/Vite frontend; this is an initial native package, not yet a fully paired laptop-and-phone companion.

## Latest verified build

- Status: successful
- Verified on: December 13, 2026
- Branch: `feat/android-apk-ci`
- Commit: `8c64880ab5eb2eb8215db38ba10605ff5d18bcfb`
- GitHub Actions run: [Android APK (debug) — successful run](https://github.com/ankitkumar9129879911-jpg/OpenUltron/actions/runs/49118950030)
- Artifact: `ultron-android-debug-apk` (debug/testing APK, 14-day retention)

The workflow generated the Tauri Android project, compiled the Rust mobile library, assembled the APK, and uploaded the artifact. This confirms the ARM64 build pipeline; it does not replace installation and smoke-testing on a physical Android phone.

## Run the build

1. Open the repository's **Actions** tab.
2. Select **Android APK (debug)**.
3. Choose **Run workflow** on the `feat/android-apk-ci` branch.
4. When the run completes successfully, open its run page and download the `ultron-android-debug-apk` artifact.

The workflow uses GitHub-hosted Android SDK/NDK tooling and does not need signing keys or API secrets. The output is a debug APK for testing, not a Play Store release.

## Platform separation

- Desktop tray, autostart, global shortcuts, and single-instance integrations remain enabled on Windows, macOS, and Linux. They are gated out of the Android build; their desktop implementations have not been removed.
- Desktop provider credentials continue to use the operating system credential store. Android does not use an in-memory or file-based fallback for provider secrets; the mobile shell returns an explicit message and keeps those credentials on the desktop side.
- Android does not automatically launch the desktop Python/Ollama child processes. The local `start_backend` command is desktop-only until a secure companion connection is implemented.
- Shared UI and Tauri command code compile into the Android package, but there has not yet been a physical-device launch/smoke test.

## Not implemented yet: phone-to-laptop pairing

An APK alone does not make the phone connect to the laptop. The secure pairing/backend work in [DESKTOP_ANDROID_COMPANION.md](./DESKTOP_ANDROID_COMPANION.md) is still pending, including:

- Opt-in remote access while preserving loopback-only desktop defaults.
- One-time pairing codes, authenticated device sessions, and revocation.
- HTTPS for access beyond localhost, plus authentication on REST and WebSocket routes.
- A mobile connection screen and an explicit approval flow for privileged desktop actions.

Until that work is implemented and tested, the Android APK should be treated as a build-validation shell, not as a fully working cross-device assistant. Do not expose an unauthenticated backend port to the network.

## Secrets and signing

- Do not put provider API keys in frontend source, the PWA cache, or the APK.
- No signing credentials or private keys are required by the debug workflow.
- Release signing and real-device validation are separate follow-up tasks.
