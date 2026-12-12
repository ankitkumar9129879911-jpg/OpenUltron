# Android APK build

This repository already has a Tauri 2 desktop shell and a React/Vite frontend. This first Android build lane checks whether the current native shell and its plugins can also compile for Android.

## Run the build

1. Open the repository's **Actions** tab.
2. Select **Android APK (debug)**.
3. Choose **Run workflow** on the `feat/android-apk-ci` branch.
4. When the run completes successfully, open its run page and download the `ultron-android-debug-apk` artifact.

The workflow creates the generated Tauri Android project during CI and builds an ARM64 debug APK. It does not need signing keys or other secrets. The artifact is for testing, not a Play Store release.

## Important current limitations

- This is an initial build/compatibility check, not a claim that the APK has already built or been tested on a phone.
- The existing Rust/Tauri application was designed primarily for desktop. Desktop-only tray, autostart, credential-store, and other native integrations may need Android-specific gating or replacements if the Android compiler reports them as unsupported.
- The app still needs the secure desktop pairing/backend work described in [DESKTOP_ANDROID_COMPANION.md](./DESKTOP_ANDROID_COMPANION.md). An APK alone does not make phone-to-laptop access available.
- No API keys, signing credentials, or private secrets are stored in this workflow.

After the first run, use its compiler output to address any Android-only native dependencies before treating the APK as usable.
