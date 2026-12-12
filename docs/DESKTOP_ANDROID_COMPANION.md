# Desktop + Android Companion Plan

## Goal

Make Open Ultron usable from both:
- **Windows/macOS/Linux desktop**: retain the existing desktop app, voice orb, local tools, and HUD.
- **Android phone**: provide an installable, touch-friendly companion UI that connects to an Ultron server.

This is a companion architecture, not a claim that the current desktop-only features already run natively on Android.

## What the repository already has

- The React/Vite frontend already includes `vite-plugin-pwa` and a standalone web-app manifest.
- The frontend is built into the Python server's static directory.
- The Vite development proxy currently targets `http://localhost:8000`.
- The desktop experience uses Tauri and native desktop integrations.
- The Python project targets Python 3.11–3.13 and includes desktop-specific voice/system integrations.

Therefore the lowest-risk first Android deliverable is a **Progressive Web App (PWA)** served by the Ultron backend. Users can open it in Chrome on Android and choose **Add to Home screen**. A native Android APK can be considered later if PWA limitations prove material.

## Target architecture

```
Windows / macOS / Linux
  Desktop Tauri app ───────────────┐
  Desktop browser ─────────────────┤
                                  ▼
                            Ultron API server
                                  ▲
Android Chrome PWA ───────────────┘
```

The phone is a client; the server owns model/provider credentials, agent execution, memory, and privileged tools. Do not copy provider API keys into browser storage or the Android bundle.

## Important current limitation

The README describes a local-first setup bound to loopback (`127.0.0.1`). That is a good default for desktop privacy, but it means a phone cannot connect to the server over Wi-Fi. **Do not solve this by binding the server to `0.0.0.0` without authentication and transport security.**

For phone-to-laptop access, implement a deliberate remote-access mode:
1. Keep loopback-only mode as the default.
2. Add an explicit opt-in LAN/remote mode.
3. Require pairing (short-lived one-time code, then a revocable device token).
4. Require HTTPS for non-localhost access; document a trusted tunnel/reverse-proxy option rather than exposing an unauthenticated port.
5. Apply authentication and authorization to every API and WebSocket route.
6. Add rate limits, origin/CSRF protections, session expiry, and a device/session revoke control.
7. Keep destructive or external side-effect actions behind the existing approval flow.
8. Never expose local filesystem, shell, browser automation, or desktop control directly to a phone without explicit per-action approval and a narrow allowlist.

## Android PWA acceptance criteria

- Responsive layout works at 360 px width and in portrait/landscape.
- Touch targets are comfortably sized; no hover-only controls.
- PWA manifest has valid 192 px and 512 px icons and a clear app name.
- App can be installed from Android Chrome and launches standalone.
- Chat, streaming responses, and supported voice capture work on a phone after a secure connection is configured.
- Offline state is clear; do not imply that server-side AI works when the laptop/server is offline.
- PWA cache stores static assets only. Do not cache private conversations, credentials, or API responses in the service worker.
- Connection status and the paired server/device are visible, with a disconnect/revoke path.

## Implementation sequence

### Phase 1 — Mobile web baseline
- Audit existing React routes/components for narrow screens and touch use.
- Verify the PWA manifest and icons exist and pass a production build.
- Add mobile-specific smoke tests and a documented Android install flow.
- Keep the existing desktop UI and Tauri build intact.

### Phase 2 — Secure device pairing
- Design and implement an opt-in pairing endpoint and revocable device sessions.
- Add authentication middleware for REST and WebSocket routes.
- Add a connection settings screen to the PWA.
- Keep loopback mode unchanged for existing users.

### Phase 3 — Mobile voice
- Use browser-supported microphone capture and speech APIs where available.
- Feature-detect support and show a text-input fallback.
- Keep wake-word listening as a desktop-only feature unless a separate Android-native implementation is built and tested.

### Phase 4 — Native Android only if needed
- Evaluate a Tauri Android shell or a dedicated native wrapper only after the PWA flow is stable.
- Keep privileged actions and provider secrets on the server.
- Build and test signed APK/AAB artifacts on real Android devices.

## Security and privacy checklist

- [ ] Loopback-only remains the default.
- [ ] Remote mode requires explicit user opt-in.
- [ ] Pairing codes are one-time, short-lived, and rate-limited.
- [ ] Device tokens are stored securely, revocable, and never logged.
- [ ] HTTPS is mandatory outside localhost.
- [ ] REST and WebSocket endpoints enforce the same authentication policy.
- [ ] PWA service worker caches only static app assets.
- [ ] Sensitive actions retain confirmation/approval gates.
- [ ] No secrets are embedded in frontend source, PWA assets, or APKs.

## How to install the current PWA (once served by Ultron)

1. Start Ultron on the computer using the repository's documented setup.
2. Open the configured Ultron web UI in Chrome on Android using a secure, authenticated connection.
3. In Chrome, open the browser menu and choose **Install app** or **Add to Home screen**.
4. Sign in/pair the device if the secure pairing feature is enabled.

Until Phase 2 is implemented, the current loopback-only server is not remotely reachable from the phone. Use the PWA locally on the computer, or wait for the authenticated remote-access implementation; do not expose the development server to the public internet.

## Scope note

This document records the implementation plan and security boundaries. It does not claim that Android pairing, remote authentication, or native Android packaging has been implemented or tested yet.
