import { describe, expect, it } from 'vitest';
import { detectLocale, locale, messagesFor, t } from './index';

/** Paths of all leaves, e.g. "common.close". */
function leaves(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? leaves(v as object, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}

describe('detectLocale', () => {
  it('uses Slovak for a Slovak browser', () => {
    expect(detectLocale('sk')).toBe('sk');
    expect(detectLocale('sk-SK')).toBe('sk');
  });

  it('uses English for any other language', () => {
    expect(detectLocale('en-US')).toBe('en');
    expect(detectLocale('cs')).toBe('en');
    expect(detectLocale('de')).toBe('en');
  });
});

describe('messages', () => {
  it('defaults to Slovak without the chrome API', () => {
    expect(locale).toBe('sk');
    expect(t.common.close).toBe('Zavrieť');
  });

  it('has the same keys in Slovak and English', () => {
    expect(leaves(messagesFor('en')).sort()).toEqual(leaves(messagesFor('sk')).sort());
  });

  it('has no empty texts', () => {
    for (const l of ['sk', 'en'] as const) {
      for (const path of leaves(messagesFor(l))) {
        const value = path.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], messagesFor(l));
        if (typeof value === 'string') expect(value, `${l}: ${path}`).not.toBe('');
      }
    }
  });

  it('has no Slovak letters in English texts', () => {
    const en = messagesFor('en');
    const texts = JSON.stringify(en) + en.actions.deleteFolderConfirm('A', 2) + en.groups.missing('A');
    expect(texts).not.toMatch(/[áäčďéíĺľňóôŕšťúýž]/i);
  });

  it('uses Slovak plural forms', () => {
    const sk = messagesFor('sk');
    expect(sk.actions.deleteFolderConfirm('A', 1)).toContain('1 položka');
    expect(sk.actions.deleteFolderConfirm('A', 3)).toContain('3 položky');
    expect(sk.actions.deleteFolderConfirm('A', 5)).toContain('5 položiek');
  });
});
