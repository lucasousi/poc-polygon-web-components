# `<po-wc-radio-group>`

Group of mutually exclusive options (radio buttons), horizontal or vertical. It's the counterpart of `po-radio-button-group` from `@polygon/components`. The **group** is the form unit: it has its own `name`, `value` and validation.

```html
<po-wc-radio-group id="plan" name="plan" label="Plan" required></po-wc-radio-group>

<script type="module">
	document.querySelector('#plan').items = [
		{ value: 'free', description: 'Free' },
		{ value: 'pro', description: 'Pro' }
	];
</script>
```

← [Back to index](../README.md)

## Properties

| Property          | Attribute             | Type                              | Default        | Description                                                                                     |
| ----------------- | --------------------- | --------------------------------- | -------------- | ----------------------------------------------------------------------------------------------- |
| `items`           | — (**property only**) | `RadioGroupItem[]`                | `[]`           | Options of the group. See [`RadioGroupItem`](#radiogroupitem)                                   |
| `value`           | `value`               | `string`                          | —              | Value of the selected item. The attribute sets the **initial** value (used by `form.reset()`)   |
| `name`            | `name`                | `string`                          | —              | Field name in the `FormData`                                                                    |
| `label`           | `label`               | `string`                          | —              | Group label (already translated). Shows `*` when `required`                                     |
| `layout`          | `layout`              | `'horizontal' \| 'vertical'`      | `'horizontal'` | Item layout                                                                                     |
| `size`            | `size`                | `'small' \| 'regular' \| 'large'` | `'regular'`    | Size of the circle and the text                                                                 |
| `required`        | `required`            | `boolean`                         | `false`        | Requires a selection. Reflected to the attribute                                                |
| `disabled`        | `disabled`            | `boolean`                         | `false`        | Disables the whole group (also by a `<fieldset disabled>`). Reflected to the attribute          |
| `readonly`        | `readonly`            | `boolean`                         | `false`        | Shows the selection but prevents changing it (click and arrow keys). Reflected to the attribute |
| `accessibleLabel` | `aria-label`          | `string`                          | —              | Accessible name of the group when there is **no** `label`                                       |

### `RadioGroupItem`

```ts
interface RadioGroupItem {
	value: string; // value sent in the FormData (always a string)
	description: string; // item text (already translated)
	disabled?: boolean; // disables only this item
	icon?: string; // icon class, e.g. 'icon-star_outline'
	image?: string; // URL of an image shown before the text
}
```

The type is exported by the package: `import type { RadioGroupItem } from '@polygon/web-components';`

## Events

| Event      | `event.detail`      | When                                                                                 |
| ---------- | ------------------- | ------------------------------------------------------------------------------------ |
| `poChange` | `{ value: string }` | The user selects an item (click, label or arrow keys)                                |
| `poBlur`   | —                   | Focus **leaves the group**. Moving between items with the arrow keys doesn't fire it |

**Programmatic** changes to `value` don't fire events.

## Methods

| Method             | Returns            | Description                                         |
| ------------------ | ------------------ | --------------------------------------------------- |
| `setFocus()`       | `Promise<void>`    | Focuses the selected item, or the first enabled one |
| `checkValidity()`  | `Promise<boolean>` | `true` when valid                                   |
| `reportValidity()` | `Promise<boolean>` | Validates and shows the error message               |

## Behavior

- **Keyboard:** Tab moves into the group (onto the selected item) and the arrow keys change the selection, like native radios.
- **Without an initial value**, no item is selected (native semantics). ⚠️ The Angular component selected the first item.
- **`value` is always a string.** For numbers/booleans, convert it in the host (`Number(e.detail.value)`).
- **Validation:** when `required` and nothing is selected, the group blocks submission and shows `RES_Form_Control_Error_Required` after interaction (focus leaves the group) or after a submission attempt.

## Examples

### Horizontal, vertical and sizes

```html
<po-wc-radio-group class="options" label="Horizontal" value="b"></po-wc-radio-group>
<po-wc-radio-group class="options" label="Vertical" layout="vertical" size="small"></po-wc-radio-group>

<script type="module">
	const items = [
		{ value: 'a', description: 'Option A' },
		{ value: 'b', description: 'Option B', icon: 'icon-star_outline' },
		{ value: 'c', description: 'Option C' },
		{ value: 'd', description: 'Unavailable', disabled: true }
	];

	document.querySelectorAll('.options').forEach((group) => (group.items = items));
</script>
```

### Events

```js
const plan = document.querySelector('#plan');

plan.addEventListener('poChange', (event) => console.log('selected:', event.detail.value));
plan.value = 'pro'; // programmatic selection, doesn't fire poChange
```

### Form

```html
<form id="order">
	<po-wc-radio-group id="shipping" name="shipping" label="Shipping" required></po-wc-radio-group>
	<po-wc-button type="submit" text="Continue"></po-wc-button>
</form>

<script type="module">
	document.querySelector('#shipping').items = [
		{ value: 'standard', description: 'Standard' },
		{ value: 'express', description: 'Express' }
	];

	document.querySelector('#order').addEventListener('submit', (event) => {
		event.preventDefault();
		console.log(Object.fromEntries(new FormData(event.target))); // { shipping: 'express' }
	});
</script>
```

### In frameworks

`items` is complex data, so it has to be set as a **property**. See each guide for details ([React](../frameworks/react.md), [Angular](../frameworks/angular.md), [Vue](../frameworks/vue.md)).

```jsx
// React 19
<po-wc-radio-group ref={ref} label="Plan" items={items} value={plan} />;
```

```html
<!-- Angular -->
<po-wc-radio-group label="Plan" [items]="items" formControlName="plan" />

<!-- Vue -->
<po-wc-radio-group ref="planEl" label="Plan" :items="items" :value="plan" />
```

## Accessibility

- The wrapper has `role="radiogroup"` and `aria-labelledby` pointing to the `label` (or `aria-label`).
- The group gets `aria-required`, `aria-disabled`, `aria-readonly` and `aria-invalid`; the error message is linked through `aria-describedby`.
- The inner native radios (visually hidden) provide keyboard navigation and screen reader semantics.
- Items with `image`: the image is decorative (`alt=""`); the item's name is its `description`.

## Differences from `po-radio-button-group` (Angular)

| `po-radio-button-group`                                       | `po-wc-radio-group`                          |
| ------------------------------------------------------------- | -------------------------------------------- |
| `[options]="{ size, layout }"`                                | `size` and `layout` attributes               |
| `IRadioButtonGroupItem<TValue>` (string/number/boolean value) | `RadioGroupItem` (string value)              |
| Selects the first item when `value` is `null`                 | No item selected                             |
| `description` translated by `poI18n`                          | `description` already translated by the host |
| Error shown in a tooltip (`priFormErrorTooltip`)              | Text below the group                         |
| External label (`po-form-label`)                              | Built-in `label`                             |
