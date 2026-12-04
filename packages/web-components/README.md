# @polygon/web-components (POC)

**Framework-agnostic** Polygon Web Components, built with [Stencil](https://stenciljs.com/) 4.45. No Angular dependency.

📖 **Usage documentation** (properties, events, examples for HTML/JS, React, Angular and Vue): [docs/](docs/README.md).

## Components

| Tag                             | Counterpart of                                                            | Form-associated                                                  | Events                                     |
| ------------------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------ |
| `po-wc-button`                  | `po-button` (no sub-actions, badge or count)                              | Not needed: the inner `<button>` already submits/resets the form | `click` (native)                           |
| `po-wc-input`                   | Base `po-input` + `po-form-label` (no masks, no detail label)             | Yes                                                              | `poInput`, `poChange`, `poBlur`, `poFocus` |
| `po-wc-radio-group`             | `po-radio-button-group`                                                   | Yes                                                              | `poChange`, `poBlur`                       |
| `po-wc-switch`                  | `po-switch`                                                               | Yes                                                              | `poChange`                                 |
| `po-wc-segmented-control`       | New (button-style radio group; `fill` for 100% width, per-item `tooltip`) | Yes                                                              | `poChange`                                 |
| `po-wc-tab-group` / `po-wc-tab` | `po-tabs` / `po-tab`                                                      | No                                                               | `poChange`                                 |
| `po-wc-single-select-box`       | Simplified select (single selection, `items`, sizes)                      | Yes                                                              | `poChange`, `poBlur`                       |

## Usage (plain HTML / CDN)

```html
<link rel="stylesheet" href=".../@polygon/themes-css/index.css" /> <!-- shared styles and both themes; not needed inside the Polygon shell -->
<script type="module" src=".../@polygon/web-components/dist/po-wc/po-wc.esm.js"></script>

<form>
	<po-wc-input name="email" type="email" label="Email" required></po-wc-input>
	<po-wc-radio-group name="plan" label="Plan"></po-wc-radio-group>
	<po-wc-button type="submit" text="Submit"></po-wc-button>
</form>
<script>
	document.querySelector('po-wc-radio-group').items = [
		{ value: 'free', description: 'Free' },
		{ value: 'pro', description: 'Pro' }
	];
</script>
```

With a bundler, register components individually (tree-shakable):

```js
import '@polygon/web-components/components/po-wc-input.js';
```

## Language (i18n)

Only the **internal** texts of the components (validation messages, aria-labels) are translated here; content texts (`label`, `placeholder`...) come already translated from the host.

- **Assets**: own JSON dictionaries, one per locale, in `src/i18n/locales/<locale>.json` (`ca-es`, `en-us`, `es-es`, `fr-fr`, `it-it`, `pt-pt`, `ro-ro`). They are versioned and independent of the other Polygon packages (content only reused). `en-us` is bundled; the others are lazy-loaded.
- **Keys**: `RES_Common_<Word>` for common texts (e.g. `RES_Common_Clear`, `RES_Common_Error_Required`); `RES_<Scope>_<Name>` for specific ones (e.g. `RES_Docs_Native_Form`). Placeholders: `{0}`, `{1}`...
- **Store**: `src/i18n/i18n.ts` holds a [`@stencil/store`](https://github.com/stenciljs/store) with `{ locale, dictionary, fallback }`. Components call `t('RES_...')` inside `render()`, so Stencil re-renders them automatically when the locale or the dictionary changes.
- **Who resolves the key**: `t()` looks in `state.dictionary` (current locale + host overrides), then in the `en-us` fallback, then returns the key itself. The locale comes from `<html lang>` (observed at runtime via `MutationObserver`), then `navigator.language`, then `en-us`; values are normalized (`pt-BR` → `pt-pt`).
- **Demo docs**: the demo page strings (`RES_Docs_*`) live in `demo/i18n/<locale>.json`, copied to `/i18n/` by the Stencil copy task, fetched by `demo/index.html` and registered with `registerTranslations`. Static HTML uses `data-i18n` / `data-i18n-label`; navigation, the Getting started guide and component descriptions are translated, while code examples remain in English.

```js
import { t, getLocale, onLocaleChange, registerTranslations } from '@polygon/web-components';
registerTranslations('pt-PT', { RES_Common_Clear: 'Apagar', RES_MyApp_Title: 'Olá' }); // override / add keys
t('RES_MyApp_Title');
onLocaleChange(() => console.log(getLocale()));
```

## Development and build (from the repository root)

| Script                                     | What it does                                              |
| ------------------------------------------ | --------------------------------------------------------- |
| `npm start`                                | Starts the Stencil dev server with the demo in watch mode |
| `npm run build -w @polygon/web-components` | Builds the Web Components package                         |
| `npm pack -w @polygon/web-components`      | Creates a package archive                                 |

`@polygon/themes-css` compiles the published SCSS and copies icon assets from `@polygon/themes`. The Web Components build generates that package first and only copies its CSS/assets into the local Stencil demo.

## Known limitations (POC)

- `scoped` encapsulation: host rules with `!important` reach the components.
- Error messages are shown as text below the field (the current `po-form-error` uses a tooltip, which depends on an overlay).
- Stencil's `@Method()` is asynchronous: `await el.checkValidity()`.
- No automated tests yet, and no dedicated lint (the root ESLint config targets Angular).
