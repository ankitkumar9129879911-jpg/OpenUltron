import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv('VITE_API_URL', '');
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('platform detection and API defaults', () => {
  it('does not treat an Android browser/PWA as the native Android shell', async () => {
    vi.stubGlobal('window', {});
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (Linux; Android 14) Chrome/120 Mobile' });

    const { isAndroidTauri, getBase } = await import('./api');

    expect(isAndroidTauri()).toBe(false);
    expect(getBase()).toBe('');
  });

  it('detects the native Android shell and ignores desktop build-time localhost defaults', async () => {
    vi.stubEnv('VITE_API_URL', 'http://127.0.0.1:8000');
    vi.stubGlobal('window', { __TAURI_INTERNALS__: {} });
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36' });

    const { isAndroidTauri, getBase } = await import('./api');

    expect(isAndroidTauri()).toBe(true);
    // The phone must not mistake its own loopback interface or a desktop
    // build-time default for the laptop's explicitly configured API URL.
    expect(getBase()).toBe('');
  });

  it('keeps the desktop Tauri localhost fallback unchanged', async () => {
    vi.stubGlobal('window', { __TAURI_INTERNALS__: {} });
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' });

    const { isAndroidTauri, getBase } = await import('./api');

    expect(isAndroidTauri()).toBe(false);
    expect(getBase()).toBe('http://127.0.0.1:8000');
  });

  it('uses the configured laptop URL on Android', async () => {
    vi.stubGlobal('window', { __TAURI_INTERNALS__: {} });
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (Linux; Android 14) Mobile' });
    vi.stubGlobal('localStorage', {
      getItem: (key: string) =>
        key === 'openjarvis-settings'
          ? JSON.stringify({ apiUrl: 'https://laptop.example', apiKey: 'test-only' })
          : null,
    });

    const { isAndroidTauri, getBase } = await import('./api');

    expect(isAndroidTauri()).toBe(true);
    expect(getBase()).toBe('https://laptop.example');
  });
});
