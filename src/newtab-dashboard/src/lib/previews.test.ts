import { describe, expect, it } from 'vitest';
import { coverRect, cropRect, findOgImage, isFresh, looksLikeLogin, PREVIEW_MAX_AGE_MS } from './previews';

describe('previews', () => {
  it('crops the top of the page to 16:10', () => {
    expect(cropRect(1600, 1200)).toEqual({ sw: 1600, sh: 1000 });
    expect(cropRect(1600, 800)).toEqual({ sw: 1600, sh: 800 });
  });
  it('crops og images to the center', () => {
    expect(coverRect(1200, 630)).toEqual({ sx: 96, sy: 0, sw: 1008, sh: 630 });
    expect(coverRect(800, 800)).toEqual({ sx: 0, sy: 150, sw: 800, sh: 500 });
  });
  it('detects fresh screenshots; og images are never fresh', () => {
    const blob = new Blob();
    expect(isFresh(undefined)).toBe(false);
    expect(isFresh({ blob, capturedAt: 1000 }, 1000 + PREVIEW_MAX_AGE_MS - 1)).toBe(true);
    expect(isFresh({ blob, capturedAt: 1000 }, 1000 + PREVIEW_MAX_AGE_MS)).toBe(false);
    expect(isFresh({ blob, capturedAt: 1000, source: 'og' }, 1001)).toBe(false);
  });
});

describe('looksLikeLogin', () => {
  it('detects redirects and login pages', () => {
    expect(looksLikeLogin('https://cestaky.softec.sk/', 'https://sso.softec.sk/realms/x/protocol/openid-connect/auth?x')).toBe(true);
    expect(looksLikeLogin('https://app.sk/', 'https://app.sk/login?next=/')).toBe(true);
    expect(looksLikeLogin('https://app.sk/', 'https://app.sk/', 'Prihlásenie do konta')).toBe(true);
    expect(looksLikeLogin('https://app.sk/', 'https://app.sk/dashboard', 'Dashboard')).toBe(false);
    expect(looksLikeLogin('https://app.sk/login', 'https://app.sk/login', 'App')).toBe(false);
    expect(looksLikeLogin('https://blog.sk/', 'https://blog.sk/authors/jan', 'Autori')).toBe(false);
  });
});

describe('findOgImage', () => {
  it('reads og:image in any attribute order and resolves relative URLs', () => {
    expect(findOgImage('<meta content="/img/a.png" property="og:image">', 'https://x.sk/p')).toBe('https://x.sk/img/a.png');
    expect(findOgImage("<meta name='twitter:image' content='https://cdn.x/b.jpg'>", 'https://x.sk')).toBe('https://cdn.x/b.jpg');
    expect(findOgImage('<link rel="image_src" href="c.png">', 'https://x.sk/a/')).toBe('https://x.sk/a/c.png');
    expect(findOgImage('<meta property="og:title" content="x">', 'https://x.sk')).toBeUndefined();
  });
});
