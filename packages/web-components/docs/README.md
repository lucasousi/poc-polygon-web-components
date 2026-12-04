# @polygon/web-components · Documentation

**Framework-agnostic** Polygon Web Components (Stencil). They are native HTML elements (custom elements), so they work in plain HTML, React, Angular, Vue or any other framework.

> **Status: POC.** The public contract (attribute and event names) may still change. See [Open points](#open-points).

## Components

| Tag                   | Description                                                          | Docs                                                 |
| --------------------- | -------------------------------------------------------------------- | ---------------------------------------------------- |
| `<po-wc-button>`      | Button with variants, colors, sizes, icon and loading state          | [po-wc-button](components/po-wc-button.md)           |
| `<po-wc-input>`       | Text field with label, icon, tag, clear button and native validation | [po-wc-input](components/po-wc-input.md)             |
| `<po-wc-radio-group>` | Group of mutually exclusive options, horizontal or vertical          | [po-wc-radio-group](components/po-wc-radio-group.md) |

## Framework guides

| Framework         | Guide                                                    | Summary                                                                 |
| ----------------- | -------------------------------------------------------- | ----------------------------------------------------------------------- |
| HTML / Vanilla JS | [frameworks/html-vanilla.md](frameworks/html-vanilla.md) | Works with no configuration                                             |
| React             | [frameworks/react.md](frameworks/react.md)               | React 19+: direct properties; events through a `ref`                    |
| Angular           | [frameworks/angular.md](frameworks/angular.md)           | `CUSTOM_ELEMENTS_SCHEMA`; Reactive Forms through a small value accessor |
| Vue 3             | [frameworks/vue.md](frameworks/vue.md)                   | `isCustomElement`; events through a `ref`                               |

## Installation

The package is not published to a registry yet. Build the `.tgz` from `src/`:

```bash
npm run build:webcomponents
npm run pack:webcomponents        # → src/packages/polygon-web-components-<version>.tgz
```

Then install it in the consuming project:

```bash
npm install ./path/to/polygon-web-components-0.1.0.tgz
```

## Setup in 3 steps

### 1. Global CSS

The components rely on global CSS for the theme tokens and shared fonts/icons. Import `index.css` once; it includes both themes and follows `prefers-color-scheme` unless `data-theme` explicitly selects one.

| File                            | Contents                                                      | When to include it |
| ------------------------------- | ------------------------------------------------------------- | ------------------ |
| `@polygon/themes-css/index.css` | Shared global styles, fonts/icons and light/dark theme tokens | Include once       |

```html
<link rel="stylesheet" href="node_modules/@polygon/themes-css/index.css" />
```

To override the system preference, set `data-theme="light"` or `data-theme="dark"` on `<html>`. Remove the attribute to follow the system preference again:

```js
// Override the system preference:
document.documentElement.dataset.theme = 'dark'; // or 'light'

// Follow the system preference again:
document.documentElement.removeAttribute('data-theme');
```

### 2. Register the components

Pick **one** of these options:

| Option                        | How                                                                                              | When to use it                                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| **Lazy loader** (recommended) | `import { defineCustomElements } from '@polygon/web-components/loader'; defineCustomElements();` | Apps with a bundler. Registers every tag; each one downloads its own code only when it shows up in the DOM |
| **Script tag / CDN**          | `<script type="module" src=".../dist/po-wc/po-wc.esm.js"></script>`                              | Plain HTML, no bundler                                                                                     |
| **Per component**             | `import '@polygon/web-components/components/po-wc-input.js';`                                    | Tree-shaking bundlers, when only a few components are used. The import registers the tag                   |

### 3. Use the tags

```html
<po-wc-input label="Email" type="email" required></po-wc-input>
```

## Conventions

| Topic                         | Rule                                                                                                                                                                                                            |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Attributes vs. properties** | Simple values (string, number, boolean) can be set as an **attribute** (`icon-side="right"`) or a **property** (`el.iconSide = 'right'`). Attributes are `kebab-case`; properties are `camelCase`               |
| **Complex data**              | Arrays/objects (e.g. the radio group's `items`) are **property-only**: `el.items = [...]`                                                                                                                       |
| **Booleans**                  | The attribute's presence means `true` (`<po-wc-input disabled>`). ⚠️ Stencil quirk: `disabled="false"` results in `false`, unlike native HTML                                                                   |
| **Events**                    | `CustomEvent`s prefixed with `po` (`poChange`, `poInput`, `poBlur`, `poFocus`), with `bubbles: true` and `composed: true`, and data in `event.detail`. Exception: `po-wc-button` uses the native `click`        |
| **Native inner events**       | The inner native elements (`input`, `button`) live in the light DOM (`scoped` encapsulation), so native events such as `input`, `change` and `click` **also** bubble. The official contract is the `po*` events |
| **Methods**                   | They are **asynchronous** (they return a `Promise`): `await el.setFocus()`, `await el.checkValidity()`                                                                                                          |
| **Texts**                     | `label`, `text`, `placeholder` and `description` are passed **already translated** by the host. A component only translates its own internal texts (validation messages, aria-labels)                           |
| **Styling**                   | Customize through the theme's custom properties. The internal classes (`.po-wc-input__field`...) are **not public API** and may change in any version                                                           |

## Language (i18n)

Internal texts follow the language resolved in this order:

1. the component's own `lang` attribute;
2. the `lang` of the nearest ancestor;
3. the `lang` of `<html>` (observed at runtime: changing it updates the components);
4. `navigator.language`;
5. `en-us`.

Supported languages: `ca-es`, `en-us`, `es-es`, `fr-fr`, `it-it`, `pt-pt`, `ro-ro`. Regional variants map to the closest match (`pt-BR` → `pt-pt`, `fr-CA` → `fr-fr`).

To override or add translations:

```js
import { registerTranslations } from '@polygon/web-components';

registerTranslations('en-US', {
	RES_Form_Control_Error_Required: 'This field is required.',
});
```

| Key                                       | Used by                                         |
| ----------------------------------------- | ----------------------------------------------- |
| `RES_Form_Control_Error_Required`         | `po-wc-input`, `po-wc-radio-group` (`required`) |
| `RES_Form_Control_Error_Email`            | `po-wc-input` (`type="email"`)                  |
| `RES_Form_Control_Error_MinLength_String` | `po-wc-input` (`minlength`, placeholder `{0}`)  |
| `RES_Form_Control_Error_MaxLength_String` | `po-wc-input` (`maxlength`, placeholder `{0}`)  |
| `RES_Clear`                               | `po-wc-input` (aria-label of the clear button)  |

## Forms

`po-wc-input` and `po-wc-radio-group` are **form-associated custom elements**. Inside a native `<form>` they behave like an `<input>`:

- they are included in the `FormData` through the `name` attribute;
- they block submission while invalid (`required`, `type="email"`, `minlength`, `pattern`...), with a translated message;
- they go back to their initial value on `form.reset()`;
- they are disabled inside a `<fieldset disabled>`;
- they receive focus from a `<label for="component-id">`.

A `po-wc-button` with `type="submit"` / `type="reset"` triggers the form as usual. For each framework's form library, see the guides.

## Framework compatibility

|                              | HTML/JS            | React 19+                          | React 18        | Angular                    | Vue 3              |
| ---------------------------- | ------------------ | ---------------------------------- | --------------- | -------------------------- | ------------------ |
| Simple attributes            | ✅                 | ✅                                 | ✅              | ✅                         | ✅                 |
| Complex properties (`items`) | ✅                 | ✅ (see guide)                     | Through a `ref` | ✅ `[items]`               | ✅ `:items`        |
| Declarative `po*` events     | ✅                 | ⚠️ Through a `ref`                 | Through a `ref` | ✅ `(poChange)`            | ❌ Through a `ref` |
| Framework form integration   | Native form        | Controlled through `value` + event | Same            | Value accessor (see guide) | `:value` + event   |
| TypeScript typings           | `HTMLPoWc*Element` | Manual declaration (see guide)     | Same            | `CUSTOM_ELEMENTS_SCHEMA`   | Manual declaration |

## Open points

- **Event names.** camelCase events (`poChange`) don't work declaratively in Vue 3 (`@poChange` listens to `po-change`, a behavior Vue intends to keep, see [vuejs/core#5401](https://github.com/vuejs/core/issues/5401)) and are unreliable in React. Options: (a) rename them to kebab-case (`po-change`), which works declaratively in Vue (`@po-change`), React 19 (`onpo-change`) and Angular (`(po-change)`); or (b) keep camelCase and generate React/Vue wrappers with Stencil's output targets. Decision pending.
- **Angular adapter library** (`@polygon/web-components-angular`) with generated value accessors: not available yet. The Angular guide provides a hand-written value accessor in the meantime.
- **Validation errors** are shown as text below the field. The tooltip used by the current `po-form-error` depends on an overlay (Popover API), which hasn't been ported yet.
