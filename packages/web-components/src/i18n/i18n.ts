import { createStore } from '@stencil/store';
import enUs from './locales/en-us.json';

/**
 * i18n for the components' INTERNAL texts (validation messages, aria-labels...).
 * - Dictionaries: this package's own JSON in `./locales/<locale>.json`, loaded on demand.
 * - Keys: `RES_Common_*` for common texts; `RES_<Scope>_*` for specific texts.
 * - State in a Stencil store: components that call `t()` in `render()` re-render
 *   on their own when the language or the dictionaries change.
 * - Language: `<html lang>` (observed at runtime) → navigator → en-us.
 */

export type Dictionary = Record<string, string>;

export const SUPPORTED_LOCALES = ['ca-es', 'en-us', 'es-es', 'fr-fr', 'it-it', 'pt-pt', 'ro-ro'] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

const DEFAULT_LOCALE: SupportedLocale = 'en-us';

const loaders: Record<SupportedLocale, () => Promise<{ default: Dictionary }>> = {
	'ca-es': () => import('./locales/ca-es.json'),
	'en-us': async () => ({ default: enUs }),
	'es-es': () => import('./locales/es-es.json'),
	'fr-fr': () => import('./locales/fr-fr.json'),
	'it-it': () => import('./locales/it-it.json'),
	'pt-pt': () => import('./locales/pt-pt.json'),
	'ro-ro': () => import('./locales/ro-ro.json'),
};

const loaded = new Map<SupportedLocale, Dictionary>([[DEFAULT_LOCALE, enUs]]);
const overrides = new Map<SupportedLocale, Dictionary>();
const loading = new Set<SupportedLocale>();

const { state, onChange } = createStore<{ locale: SupportedLocale; dictionary: Dictionary; fallback: Dictionary }>({
	locale: DEFAULT_LOCALE,
	dictionary: enUs,
	fallback: enUs,
});

function rebuild(): void {
	const merge = (locale: SupportedLocale): Dictionary => ({ ...loaded.get(locale), ...overrides.get(locale) });

	state.fallback = merge(DEFAULT_LOCALE);
	state.dictionary = { ...state.fallback, ...merge(state.locale) };
}

function ensureLoaded(locale: SupportedLocale): void {
	if (loaded.has(locale) || loading.has(locale)) {
		return;
	}

	loading.add(locale);
	loaders[locale]()
		.then((module) => {
			loaded.set(locale, module.default);
			rebuild();
		})
		.catch((error) => console.warn(`[po-wc] i18n: failed to load "${locale}"`, error))
		.finally(() => loading.delete(locale));
}

/** `pt-BR` → `pt-pt`, `fr-CA` → `fr-fr`. No match → en-us. */
export function normalizeLocale(lang: string | null | undefined): SupportedLocale {
	const value = (lang ?? '').trim().toLowerCase().replace('_', '-');

	if (!value) {
		return DEFAULT_LOCALE;
	}

	const exact = SUPPORTED_LOCALES.find((locale) => locale === value);

	if (exact) {
		return exact;
	}

	const language = value.split('-')[0];

	return SUPPORTED_LOCALES.find((locale) => locale.startsWith(`${language}-`)) ?? DEFAULT_LOCALE;
}

function syncLocale(): void {
	const lang =
		document.documentElement.getAttribute('lang') || (typeof navigator !== 'undefined' ? navigator.language : '');
	const locale = normalizeLocale(lang);

	state.locale = locale;
	ensureLoaded(locale);
	rebuild();
}

if (typeof document !== 'undefined') {
	syncLocale();

	if (typeof MutationObserver !== 'undefined') {
		new MutationObserver(syncLocale).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
	}
}

/** Translates a key for the current locale. Placeholders `{0}`, `{1}`... receive `args`. */
export function t(key: string, ...args: (string | number)[]): string {
	const text = state.dictionary[key] ?? state.fallback[key] ?? key;

	return args.reduce<string>((result, arg, index) => result.replace(`{${index}}`, String(arg)), text);
}

export function getLocale(): SupportedLocale {
	return state.locale;
}

/** Notifies when locale or dictionaries change. Returns the unsubscribe function. */
export function onLocaleChange(callback: () => void): () => void {
	return onChange('dictionary', callback);
}

/** Host overrides/additions. Ex.: `registerTranslations('pt-PT', { RES_Common_Clear: 'Apagar' })`. */
export function registerTranslations(lang: string, dictionary: Dictionary): void {
	const locale = normalizeLocale(lang);

	overrides.set(locale, { ...overrides.get(locale), ...dictionary });
	rebuild();
}
