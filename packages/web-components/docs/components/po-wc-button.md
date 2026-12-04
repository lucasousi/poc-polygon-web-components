# `<po-wc-button>`

Polygon button with variants, colors, sizes, icon and loading state. It's the counterpart of `po-button` from `@polygon/components`. Sub-actions, badge and count aren't supported in this version.

```html
<po-wc-button text="Save" icon="icon-check"></po-wc-button>
```

← [Back to index](../README.md)

## Properties

| Property          | Attribute    | Type                                               | Default     | Description                                                                                                                              |
| ----------------- | ------------ | -------------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `text`            | `text`       | `string`                                           | —           | Button text (already translated)                                                                                                         |
| `type`            | `type`       | `'button' \| 'submit' \| 'reset'`                  | `'button'`  | Native button type. ⚠️ The default is `button`, not `submit` as in a native `<button>`                                                   |
| `variant`         | `variant`    | `'primary' \| 'secondary' \| 'tertiary' \| 'text'` | `'primary'` | Visual variant (the `type` option of the Angular `po-button`)                                                                            |
| `color`           | `color`      | `'theme' \| 'grey' \| 'error'`                     | `'theme'`   | Color                                                                                                                                    |
| `size`            | `size`       | `'small' \| 'regular' \| 'large'`                  | `'regular'` | Size (28 / 36 / 40 px tall)                                                                                                              |
| `icon`            | `icon`       | `string`                                           | —           | Icon class, e.g. `icon-add`. Available icons are listed in `@polygon/themes/styles/beaterial.scss`                                       |
| `iconSide`        | `icon-side`  | `'left' \| 'right'`                                | `'left'`    | Side of the icon                                                                                                                         |
| `tooltip`         | `tooltip`    | `string`                                           | —           | Hint (`title`) **when the button only has an icon**. In that case it's also used as the accessible name                                  |
| `form`            | `form`       | `string`                                           | —           | ID of the `<form>` that owns the button, when the button is outside of it (native `form` attribute)                                      |
| `disabled`        | `disabled`   | `boolean`                                          | `false`     | Disables the button. Reflected to the attribute                                                                                          |
| `loading`         | `loading`    | `boolean`                                          | `false`     | Shows the spinner and blocks clicks and keyboard activation, but **keeps focus** (the button isn't disabled). Reflected to the attribute |
| `accessibleLabel` | `aria-label` | `string`                                           | —           | Explicit accessible name, forwarded to the inner `<button>`                                                                              |

## Events

| Event   | Detail              | When                                                                                                                                                    |
| ------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `click` | Native `MouseEvent` | Click, Enter or Space. While `disabled` or `loading`, user interaction **doesn't** reach the host (a programmatic `el.click()` on the host still fires) |

## Methods

| Method       | Returns         | Description                  |
| ------------ | --------------- | ---------------------------- |
| `setFocus()` | `Promise<void>` | Focuses the inner `<button>` |

## Form behavior

The inner native `<button>` is a real descendant of the `<form>` (`scoped` encapsulation), so:

- `type="submit"` submits the form, including running the fields' validation;
- `type="reset"` resets the form;
- `form="id"` associates the button with a form outside its hierarchy.

The component is **not** form-associated, because it doesn't need to be.

## Examples

### Variants and colors

```html
<po-wc-button text="Primary"></po-wc-button>
<po-wc-button text="Secondary" variant="secondary"></po-wc-button>
<po-wc-button text="Tertiary" variant="tertiary"></po-wc-button>
<po-wc-button text="Text" variant="text"></po-wc-button>

<po-wc-button text="Grey" color="grey"></po-wc-button>
<po-wc-button text="Delete" color="error" icon="icon-delete"></po-wc-button>
```

### Icon only

Without `text`, the button becomes square. Set `tooltip` (or `aria-label`) to give it an accessible name:

```html
<po-wc-button icon="icon-delete" tooltip="Delete" variant="tertiary" color="error"></po-wc-button>
```

### Loading

```html
<po-wc-button id="save" text="Save"></po-wc-button>

<script type="module">
	const button = document.querySelector('#save');

	button.addEventListener('click', async () => {
		button.loading = true;
		try {
			await fetch('/api/save', { method: 'POST' });
		} finally {
			button.loading = false;
		}
	});
</script>
```

### In a form

```html
<form id="profile">
	<po-wc-input name="name" label="Name" required></po-wc-input>
	<po-wc-button type="submit" text="Submit"></po-wc-button>
	<po-wc-button type="reset" text="Clear" variant="tertiary"></po-wc-button>
</form>

<!-- outside the form, associated through its id -->
<po-wc-button type="submit" form="profile" text="Submit (outside the form)"></po-wc-button>
```

### In frameworks

```jsx
// React
<po-wc-button text="Save" variant="secondary" onClick={save} />;
```

```html
<!-- Angular -->
<po-wc-button text="Save" [loading]="saving()" (click)="save()" />

<!-- Vue -->
<po-wc-button text="Save" :loading="saving" @click="save" />
```

`click` is a native event, so it works declaratively in every framework.

## Accessibility

- The accessible name is `text`. Without `text`, use `aria-label` or `tooltip`.
- `loading` sets `aria-busy="true"` and `aria-disabled="true"` without removing focus from the button.
- The visible focus indicator is a 2px outline in the variant's color.

## Differences from `po-button` (Angular)

| `po-button`                                                                      | `po-wc-button`                                                                                      |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `[options]="{ text, icon, type, color, size, action, iconSide, tooltip, form }"` | Flat attributes: `text`, `icon`, `variant`, `color`, `size`, `type`, `icon-side`, `tooltip`, `form` |
| `options.type` (visual)                                                          | `variant`                                                                                           |
| `options.action` (native)                                                        | `type`                                                                                              |
| `(action)` / `options.onClick`                                                   | Native `click`                                                                                      |
| `subActions`, `badge`, `count`, `extraClasses`                                   | Not supported yet                                                                                   |
| Material tooltip                                                                 | Native `title` (temporary, until there is a Popover API tooltip)                                    |
