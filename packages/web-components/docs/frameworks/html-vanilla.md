# HTML / Vanilla JS

The components are native HTML elements: there's nothing to configure besides loading the CSS and the script.

← [Back to index](../README.md)

## Setup

### Without a bundler (script tag)

Serve the package folder (CDN, product assets or `node_modules`) and include:

```html
<!doctype html>
<html lang="en-US">
	<head>
		<link rel="stylesheet" href="/vendor/@polygon/themes-css/index.css" />
		<script type="module" src="/vendor/@polygon/web-components/dist/po-wc/po-wc.esm.js"></script>
	</head>
	<body>
		<po-wc-button text="Hello"></po-wc-button>
	</body>
</html>
```

`po-wc.esm.js` registers every tag and loads each component's code **only when its tag appears** on the page. Chunks are resolved relative to the script itself, so the whole `dist/po-wc/` folder must be served. `index.css` references `./assets/icons/`, so serve the complete `@polygon/themes-css` package layout, including `index.css` and `assets/`.

### With a bundler (Vite, webpack...)

```js
// main.js
import '@polygon/themes-css/index.css';
import { defineCustomElements } from '@polygon/web-components/loader';

defineCustomElements();
```

Or register only what you use (the import defines the tag):

```js
import '@polygon/web-components/components/po-wc-button.js';
import '@polygon/web-components/components/po-wc-input.js';
```

## Attributes and properties

```html
<po-wc-input id="name" label="Name" size="small" clearable></po-wc-input>

<script type="module">
	const input = document.querySelector('#name');

	// properties: camelCase, any type
	input.placeholder = 'Your name';
	input.disabled = true;

	// attributes: kebab-case, always strings
	input.setAttribute('aria-label', 'Full name');
	input.removeAttribute('disabled');

	// complex data: property ONLY
	document.querySelector('po-wc-radio-group').items = [{ value: 'a', description: 'A' }];
</script>
```

Properties set **before** the component has loaded (lazily) are kept and applied when it hydrates. To wait for it to load:

```js
await customElements.whenDefined('po-wc-input');
await document.querySelector('po-wc-input').componentOnReady();
```

## Events

```js
const input = document.querySelector('#name');

input.addEventListener('poInput', (event) => console.log(event.detail.value));
input.addEventListener('poChange', (event) => console.log(event.detail.value));

// Events bubble, so you can delegate on the form or on the document
document.querySelector('form').addEventListener('poChange', (event) => {
	console.log(event.target.name, event.detail.value);
});
```

## Native forms

```html
<form id="contact" novalidate>
	<po-wc-input name="email" type="email" label="Email" required></po-wc-input>
	<po-wc-radio-group id="topic" name="topic" label="Topic" required></po-wc-radio-group>
	<po-wc-button type="submit" text="Send"></po-wc-button>
</form>

<script type="module">
	const form = document.querySelector('#contact');

	document.querySelector('#topic').items = [
		{ value: 'sales', description: 'Sales' },
		{ value: 'support', description: 'Support' }
	];

	form.addEventListener('submit', (event) => {
		event.preventDefault();

		// with `novalidate`, validation is up to your code (no native bubble):
		if (!form.checkValidity()) {
			form.querySelectorAll('po-wc-input, po-wc-radio-group').forEach((field) => field.reportValidity());
			return;
		}

		fetch('/api/contact', { method: 'POST', body: new FormData(form) });
	});
</script>
```

| Native feature                                                       | Support                                                                                                               |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `FormData` / submission                                              | ✅ through `name`                                                                                                     |
| Validation (`required`, `type`, `minlength`, `maxlength`, `pattern`) | ✅ blocks submission, translated message                                                                              |
| `form.checkValidity()` / `form.reportValidity()`                     | ✅                                                                                                                    |
| `form.reset()`                                                       | ✅ restores the `value` attribute                                                                                     |
| `<fieldset disabled>`                                                | ✅                                                                                                                    |
| `<label for>`                                                        | ✅                                                                                                                    |
| `form.elements`                                                      | ✅ the components are listed under their `name` (the inner `<input>` of `po-wc-input` is also listed, without a name) |

## Theme and language at runtime

```js
// Choose an explicit theme:
document.documentElement.dataset.theme = 'dark';
// Or use 'light'. Remove the attribute to follow the system preference:
document.documentElement.removeAttribute('data-theme');

// Language: the components observe <html lang>
document.documentElement.lang = 'fr-FR';

// Language for one area only
document.querySelector('#panel').setAttribute('lang', 'es-ES'); // applies to components rendered afterwards
```

> A `lang` change on ancestors **other than `<html>`** is only applied on the component's next render. Real-time observation only covers `<html>`.

## TypeScript

The package declares the elements globally (`HTMLPoWcInputElement`, `HTMLElementTagNameMap`...):

```ts
import type {} from '@polygon/web-components'; // loads the global declarations

const input = document.querySelector('po-wc-input'); // HTMLPoWcInputElement | null

// addEventListener is typed per event: event is PoWcInputCustomEvent<PoWcInputChangeDetail>
input?.addEventListener('poChange', (event) => console.log(event.detail.value));
```

## Demo

The full demo (every variation, a form, theme/language switching and the "hostile CSS" test) lives in [demo/index.html](../../demo/index.html). Run it from the repository root:

```bash
npm start
```
