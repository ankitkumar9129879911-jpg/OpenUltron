# Desktop + Android Companion

## Goal

Use one OpenUltron assistant from both:
- **Windows/macOS/Linux desktop:** keep the existing Tauri desktop app, HUD/orb, voice, tray, keyboard shortcuts, and local system integrations.
- **Android:** provide an installable touch UI that connects to the laptop's Ultron API server instead of attempting to run the desktop Python/Ollama stack on the phone.

This is a companion architecture. Android is not a replacement for the desktop app, and desktop-only features must remain available on desktop.

## Current implementation

### Android shell

- The existing React/Vite UI is packaged by a Tauri 2 Android shell.
- The ARM64 debug APK is built by [Android APK (debug)](https://github.com/ankitkumar9129879911-jpg/OpenUltron/actions/workflows/android-apk.yml).
- Android skips the desktop's first-run process launcher and local inference setup; it must not try to launch local laptop Python/Ollama services on the phone.
- Desktop-only native pieces (tray, autostart, global shortcuts, single-instance behavior) are compile-time gated off on Android but remain present for desktop targets.
- Desktop provider credentials keep using the desktop OS credential store. Android deliberately fails closed rather than introducing a weak in-memory/file fallback.

### Existing remote API authentication MVP

The Python server already implements:
- `ultron auth create-key` and `ultron auth revoke-key`.
- Bearer API-key checks for protected HTTP API routes.
- API-key validation during WebSocket handshakes.
- A bind-safety check that refuses non-loopback server binding when no API key is configured.
- An allow-list of expected local/Tauri web origins for CORS.

The Android UI has a Connection section using the existing `apiUrl` and `apiKey` settings. It skips local desktop setup, refreshes server/model state when those settings change, and shows a connect-to-laptop notice when no server is reachable. For remote transport, configure HTTPS or use a trusted private VPN; the bearer key itself does not encrypt traffic.

A current manual setup is:

1. On the laptop, run `ultron auth create-key`.
2. Make a secure HTTPS/VPN route to the laptop server.
3. Start the server on the reachable interface, such as `ultron serve --host 0.0.0.0 --port 8000`; the existing bind guard requires the configured API key for non-loopback binds.
4. In Android **Settings → Connection**, set the HTTPS/VPN API URL and the laptop's server key.

This is a shared-key MVP, not per-device pairing. The Android app currently stores the key in app settings storage, not Android Keystore. Revoking the shared key affects all clients using it.

## Target architecture

```
Windows / macOS / Linux
  Desktop Tauri app ───────────────┐
  Desktop browser ─────────────────┤
                                  ▼
                            Ultron API server
                                  ▲
Android Tauri companion ──────────┘
```

The laptop/server owns model inference, provider credentials, agent runtime, memory, and privileged desktop tools. Android is a client and must not embed provider secrets.

## What is not complete yet

- One-time QR/pairing codes and per-device revocable tokens.
- Android Keystore-backed storage for the server token.
- Per-device connection inventory and remote revocation UI.
- A dedicated policy/approval handoff for privileged desktop actions initiated from Android.
- Physical Android device testing for install, chat/streaming, microphone, reconnect, and notifications.
- Signed production APK/AAB and Play Store release pipeline.

Do not describe the current Android build as a fully paired or device-tested companion until those items are implemented and validated.

## Security requirements

- Keep loopback-only server binding as the normal desktop default.
- Never expose non-loopback server access without a configured API key; the CLI already rejects that configuration.
- Use HTTPS or a trusted private VPN for remote transport. Bearer authentication does not encrypt network traffic.
- Protect HTTP API routes and WebSocket handshakes consistently.
- Keep PWA/service-worker caches limited to static app assets; never cache private conversations, credentials, or API responses.
- Do not expose filesystem, shell, browser automation, or desktop-control tools beyond the existing narrow server security and approval policies.
- Do not put provider keys in frontend source, PWA assets, APK resources, or CI artifacts.

## Next phases

1. Finish mobile UI layout and add focused component/API regression tests.
2. Complete real-device smoke testing and improve mobile speech/reconnect behavior.
3. Implement one-time QR pairing and device-specific tokens with expiry/revocation.
4. Store device tokens in Android Keystore.
5. Add a narrow, explicit approval flow for privileged actions that target the laptop.
6. Add signed release builds only after device and security validation.
