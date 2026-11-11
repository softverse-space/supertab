/**
 * UI texts in the language of the browser (ADR-0021). Slovak for a Slovak browser, English otherwise.
 * The locale is fixed for the life of the page: Chrome restarts when the user changes its language.
 */
import { en } from './en';
import { sk, type Messages } from './sk';

export type Locale = 'sk' | 'en';
export type { Messages };

const MESSAGES: Record<Locale, Messages> = { sk, en };

/** Language of the Chrome UI. Without the chrome API (unit tests) the default is Slovak. */
export function uiLanguage(): string {
  try {
    return globalThis.chrome?.i18n?.getUILanguage?.() || 'sk';
  } catch {
    return 'sk';
  }
}

export function detectLocale(language: string): Locale {
  return language.toLowerCase().startsWith('sk') ? 'sk' : 'en';
}

export const locale: Locale = detectLocale(uiLanguage());

/** BCP 47 tag for Intl formatters: "sk-SK", or the browser language ("en-GB", "de-DE") for English texts. */
export const intlLocale: string = locale === 'sk' ? 'sk-SK' : uiLanguage();

export const t: Messages = MESSAGES[locale];

/** Messages for a given locale. For tests. */
export function messagesFor(l: Locale): Messages {
  return MESSAGES[l];
}

/** Sets the lang attribute of the page, so the browser picks the right hyphenation and fonts. */
export function applyDocumentLanguage(title?: string): void {
  document.documentElement.lang = locale;
  if (title) document.title = title;
}
