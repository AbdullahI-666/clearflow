import { describe, it, expect, afterEach } from 'vitest';
import { getGoogleAuthUrl, getAppleAuthUrl } from '../../src/services/oauth.service.js';

describe('OAuth URL & redirect resolution', () => {
  const saved = {
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    GOOGLE_REDIRECT_URI: process.env.GOOGLE_REDIRECT_URI,
    APPLE_CLIENT_ID: process.env.APPLE_CLIENT_ID,
    APPLE_TEAM_ID: process.env.APPLE_TEAM_ID,
    APPLE_KEY_ID: process.env.APPLE_KEY_ID,
    APPLE_PRIVATE_KEY: process.env.APPLE_PRIVATE_KEY,
    APPLE_REDIRECT_URI: process.env.APPLE_REDIRECT_URI,
  };

  afterEach(() => {
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  });

  it('uses Netlify clientOrigin for Google redirect_uri when GOOGLE_REDIRECT_URI is unset', () => {
    delete process.env.GOOGLE_REDIRECT_URI;
    delete process.env.GOOGLE_CLIENT_ID;
    delete process.env.GOOGLE_CLIENT_SECRET;

    const res = getGoogleAuthUrl('client', 'signin', undefined, 'https://fabulous-cascaron-870779.netlify.app/');
    expect(res.redirectUri).toBe('https://fabulous-cascaron-870779.netlify.app/auth/callback/google');
    expect(res.isConfigured).toBe(false);
    expect(res.url).toContain(encodeURIComponent('https://fabulous-cascaron-870779.netlify.app/auth/callback/google'));
  });

  it('reports Google isConfigured=true when valid env credentials are set dynamically', () => {
    process.env.GOOGLE_CLIENT_ID = '1234567890-abcdef.apps.googleusercontent.com';
    process.env.GOOGLE_CLIENT_SECRET = 'GOCSPX-example-secret-value';
    delete process.env.GOOGLE_REDIRECT_URI;

    const res = getGoogleAuthUrl('client', 'register', 'challenge123', 'https://fabulous-cascaron-870779.netlify.app');
    expect(res.isConfigured).toBe(true);
    expect(res.url).toContain('code_challenge=challenge123');
    expect(res.redirectUri).toBe('https://fabulous-cascaron-870779.netlify.app/auth/callback/google');
  });

  it('uses Netlify clientOrigin for Apple redirect_uri when APPLE_REDIRECT_URI is unset', () => {
    delete process.env.APPLE_REDIRECT_URI;
    delete process.env.APPLE_CLIENT_ID;

    const res = getAppleAuthUrl('fieldteam', 'signin', 'https://fabulous-cascaron-870779.netlify.app');
    expect(res.redirectUri).toBe('https://fabulous-cascaron-870779.netlify.app/auth/callback/apple');
    expect(res.isConfigured).toBe(false);
  });

  it('reports Apple isConfigured=true when valid env credentials are set dynamically', () => {
    process.env.APPLE_CLIENT_ID = 'com.example.clearflow.web';
    process.env.APPLE_TEAM_ID = 'ABCDE12345';
    process.env.APPLE_KEY_ID = 'KEY1234567';
    process.env.APPLE_PRIVATE_KEY = 'dummy-key-placeholder';
    delete process.env.APPLE_REDIRECT_URI;

    const res = getAppleAuthUrl('client', 'signin', 'https://fabulous-cascaron-870779.netlify.app');
    expect(res.isConfigured).toBe(true);
    expect(res.redirectUri).toBe('https://fabulous-cascaron-870779.netlify.app/auth/callback/apple');
  });
});
