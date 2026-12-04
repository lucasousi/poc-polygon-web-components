# `<po-wc-input>`

Polygon text field with label, icon, tag, clear button and native validation. It's the counterpart of the base `po-input` + `po-form-label` from `@polygon/components`. Masks, the detail label and the date/number wrappers aren't supported in this version.

```html
<po-wc-input label="Email" type="email" name="email" required></po-wc-input>
```

← [Back to index](../README.md)

## Properties

| Property          | Attribute      | Type                                                                        | Default     | Description                                                                                                              |
| ----------------- | -------------- | --------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------ |
| `value`           | `value`        | `string`                                                                    | `''`        | Value. The attribute sets the **initial** value (used by `form.reset()`); the property holds the current value           |
| `name`            | `name`         | `string`                                                                    | —           | Field name in the `FormData`                                                                                             |
| `type`            | `type`         | `'text' \| 'email' \| 'password' \| 'search' \| 'tel' \| 'url' \| 'number'` | `'text'`    | Type of the inner native `<input>`                                                                                       |
| `label`           | `label`        | `string`                                                                    | —           | Visible label (already translated). Shows `*` when `required`                                                            |
| `placeholder`     | `placeholder`  | `string`                                                                    | —           | Placeholder. Hidden while `disabled`                                                                                     |
| `size`            | `size`         | `'small' \| 'regular' \| 'large'`                                           | `'regular'` | Height of 28 / 36 / 40 px                                                                                                |
| `icon`            | `icon`         | `string`                                                                    | —           | Class of the icon shown on the left, e.g. `icon-search`                                                                  |
| `tag`             | `tag`          | `string`                                                                    | —           | Short text shown before the value (unit, prefix), e.g. `EUR`                                                             |
| `clearable`       | `clearable`    | `boolean`                                                                   | `false`     | Shows the clear button when there is a value and the field has focus. ⚠️ The default is `true` in the Angular `po-input` |
| `autocomplete`    | `autocomplete` | `string`                                                                    | —           | Native `autocomplete` attribute                                                                                          |
| `maxlength`       | `maxlength`    | `number`                                                                    | —           | Maximum length (prevents typing beyond it)                                                                               |
| `minlength`       | `minlength`    | `number`                                                                    | —           | Minimum length (validation)                                                                                              |
| `pattern`         | `pattern`      | `string`                                                                    | —           | Validation regular expression (native `pattern` syntax)                                                                  |
| `required`        | `required`     | `boolean`                                                                   | `false`     | Required. Reflected to the attribute                                                                                     |
| `disabled`        | `disabled`     | `boolean`                                                                   | `false`     | Disabled (also by a `<fieldset disabled>`). Reflected to the attribute                                                   |
| `readonly`        | `readonly`     | `boolean`                                                                   | `false`     | Read-only. Reflected to the attribute                                                                                    |
| `accessibleLabel` | `aria-label`   | `string`                                                                    | —           | Accessible name when there is **no** `label`                                                                             |

## Events

| Event      | `event.detail`      | When                                                                |
| ---------- | ------------------- | ------------------------------------------------------------------- |
| `poInput`  | `{ value: string }` | On every change made by the user (typing, clearing)                 |
| `poChange` | `{ value: string }` | When the user commits the change (blur / Enter) or clears the field |
| `poFocus`  | —                   | The field gains focus                                               |
| `poBlur`   | —                   | The field loses focus                                               |

**Programmatic** changes to `value` don't fire events, just like a native `<input>`.

## Methods

| Method             | Returns            | Description                                                                           |
| ------------------ | ------------------ | ------------------------------------------------------------------------------------- |
| `setFocus()`       | `Promise<void>`    | Focuses the inner `<input>`                                                           |
| `checkValidity()`  | `Promise<boolean>` | `true` when valid                                                                     |
| `reportValidity()` | `Promise<boolean>` | Validates, shows the error message on the field and shows the browser's native bubble |

## Validation

Validation uses the browser's **native** rules (`required`, `type="email"`/`url`, `minlength`, `maxlength`, `pattern`), with translated Polygon messages when one exists (see [i18n](../README.md#language-i18n)).

The message is shown below the field **after interaction**: either the user changed the value and left the field (the equivalent of `ng-dirty` + `ng-touched`), or a submission was attempted. Until then the field isn't marked as invalid.

| Rule                            | Message                                                  |
| ------------------------------- | -------------------------------------------------------- |
| Empty `required`                | `RES_Form_Control_Error_Required`                        |
| Invalid `type="email"`          | `RES_Form_Control_Error_Email`                           |
| `minlength`                     | `RES_Form_Control_Error_MinLength_String`                |
| `maxlength`                     | `RES_Form_Control_Error_MaxLength_String`                |
| `pattern`, `type="url"`, others | The browser's native message (in the browser's language) |

## Examples

### Variations

```html
<po-wc-input label="Name" placeholder="Your name" clearable></po-wc-input>
<po-wc-input label="Search" icon="icon-search" placeholder="Search..." size="small"></po-wc-input>
<po-wc-input label="Amount" tag="EUR" value="1500" size="large"></po-wc-input>
<po-wc-input label="Read-only" value="Read-only value" readonly></po-wc-input>
<po-wc-input label="Disabled" value="Disabled value" disabled></po-wc-input>
<po-wc-input aria-label="Search" icon="icon-search"></po-wc-input>
```

### Events and value

```html
<po-wc-input id="search" label="Search" clearable></po-wc-input>

<script type="module">
	const search = document.querySelector('#search');

	search.addEventListener('poInput', (event) => console.log('typing:', event.detail.value));
	search.addEventListener('poChange', (event) => console.log('committed:', event.detail.value));

	search.value = 'initial value set from JS'; // doesn't fire events
</script>
```

### Form with validation

```html
<form id="signup">
	<po-wc-input name="email" type="email" label="Email" required></po-wc-input>
	<po-wc-input name="code" label="Code" minlength="3" maxlength="6" pattern="[A-Za-z]+"></po-wc-input>
	<po-wc-button type="submit" text="Submit"></po-wc-button>
</form>

<script type="module">
	document.querySelector('#signup').addEventListener('submit', (event) => {
		event.preventDefault(); // only reached when every field is valid
		console.log(Object.fromEntries(new FormData(event.target))); // { email: '...', code: '...' }
	});
</script>
```

### External label

```html
<label for="phone">Phone</label>
<po-wc-input id="phone" type="tel"></po-wc-input>
```

Clicking the `<label>` focuses the inner input.

### In frameworks

See each guide for details ([React](../frameworks/react.md), [Angular](../frameworks/angular.md), [Vue](../frameworks/vue.md)).

```jsx
// React (with the usePoEvent hook from the React guide)
const ref = useRef(null);
usePoEvent(ref, 'poInput', (e) => setName(e.detail.value));
<po-wc-input ref={ref} label="Name" value={name} />;
```

```html
<!-- Angular, Reactive Forms with the PoWcValueAccessor from the Angular guide -->
<po-wc-input label="Name" formControlName="name" />

<!-- Vue (with the usePoEvent composable from the Vue guide) -->
<po-wc-input ref="nameEl" label="Name" :value="name" />
```

## Accessibility

- `label` renders a `<label for>` linked to the inner `<input>`.
- Without `label`, use `aria-label`, which is forwarded to the `<input>`.
- Validation errors set `aria-invalid="true"` plus `aria-describedby` pointing to the message.
- The clear button has a translated `aria-label` (`RES_Clear`) and is left out of the Tab order (as in the current `po-input`).

## Differences from `po-input` (Angular)

| `po-input`                                                                                                       | `po-wc-input`                                                                    |
| ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `[options]="{ type, placeholder, icon, tag, maxLength, size, hasClearButton, ... }"`                             | Flat attributes                                                                  |
| `hasClearButton` defaults to `true`                                                                              | `clearable` defaults to `false`                                                  |
| Separate `po-form-label`                                                                                         | Built-in `label`                                                                 |
| `ControlValueAccessor`                                                                                           | Form-associated (native forms). Angular Forms through an external value accessor |
| Error shown as an icon with a tooltip (`po-form-error`)                                                          | Text below the field                                                             |
| Masks (`ngx-mask`), `detailLabel`, `iconClick`, immutable `email`/`url` links, wrappers (date, number, money...) | Not supported yet                                                                |
