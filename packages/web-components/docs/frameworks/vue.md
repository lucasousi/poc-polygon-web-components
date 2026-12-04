# Vue 3

Works with Vue 3 once the compiler is configured to treat the `po-wc-*` tags as custom elements. There is no generated Vue wrapper yet (see [Next steps](#next-steps)).

← [Back to index](../README.md)

## Setup

### 1. Compiler: treat `po-wc-*` as custom elements

Without this, Vue tries to resolve `po-wc-input` as a Vue component and logs a warning.

```ts
// vite.config.ts
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		vue({
			template: {
				compilerOptions: {
					isCustomElement: (tag) => tag.startsWith('po-wc-'),
				},
			},
		}),
	],
});
```

### 2. CSS and registration

```ts
// main.ts
import '@polygon/themes-css/index.css';
import { defineCustomElements } from '@polygon/web-components/loader';
import { createApp } from 'vue';
import App from './App.vue';

defineCustomElements();

createApp(App).mount('#app');
```

## Properties

Vue 3 sets a binding as a **property** when the element has that property (`key in el`), and as an attribute otherwise. With the tags registered before mounting, arrays and booleans work directly:

```vue
<po-wc-input label="Name" :disabled="isLocked" clearable />
<po-wc-radio-group label="Plan" :items="plans" :value="plan" />
```

To force a property, use the `.prop` modifier: `:items.prop="plans"`.

## Events

The `click` of `po-wc-button` is native and works with `@click`.

The `po*` events hit a Vue limitation: **`@poChange` doesn't work**. Vue converts camelCase event names to kebab-case (`po-change`), while the dispatched event is `poChange`, and DOM event names are case-sensitive. Vue intends to keep this behavior ([vuejs/core#5401](https://github.com/vuejs/core/issues/5401)). The recommended pattern is a `ref` + `addEventListener`, wrapped in a composable:

```ts
// usePoEvent.ts
import { onBeforeUnmount, onMounted, Ref } from 'vue';

/** Listens to an event of a po-wc-* element through addEventListener (works around v-on's camelCase → kebab-case conversion). */
export function usePoEvent<E extends Event = CustomEvent>(
	el: Ref<HTMLElement | null | undefined>,
	eventName: string,
	handler: (event: E) => void,
): void {
	const listener = (event: Event) => handler(event as E);

	onMounted(() => el.value?.addEventListener(eventName, listener));
	onBeforeUnmount(() => el.value?.removeEventListener(eventName, listener));
}
```

## Example: form

```vue
<script setup lang="ts">
import { ref } from 'vue';
import type { PoWcInputChangeDetail, PoWcRadioGroupChangeDetail, RadioGroupItem } from '@polygon/web-components';
import { usePoEvent } from './usePoEvent';

const plans: RadioGroupItem[] = [
	{ value: 'free', description: 'Free' },
	{ value: 'pro', description: 'Pro' }
];

const email = ref('');
const plan = ref<string>();
const saving = ref(false);

const emailEl = ref<HTMLPoWcInputElement | null>(null);
const planEl = ref<HTMLPoWcRadioGroupElement | null>(null);

usePoEvent<CustomEvent<PoWcInputChangeDetail>>(emailEl, 'poInput', (e) => (email.value = e.detail.value));
usePoEvent<CustomEvent<PoWcRadioGroupChangeDetail>>(planEl, 'poChange', (e) => (plan.value = e.detail.value));

async function onSubmit(event: Event) {
	saving.value = true;
	try {
		await fetch('/api/signup', { method: 'POST', body: new FormData(event.target as HTMLFormElement) });
	} finally {
		saving.value = false;
	}
}
</script>

<template>
	<!-- @submit.prevent is only called when native validation passes -->
	<form @submit.prevent="onSubmit">
		<po-wc-input ref="emailEl" name="email" type="email" label="Email" :value="email" required />
		<po-wc-radio-group ref="planEl" name="plan" label="Plan" :items="plans" :value="plan" required />
		<po-wc-button type="submit" text="Sign up" :loading="saving" />
	</form>
</template>
```

### `v-model`

`v-model` doesn't work on custom elements (it is specific to `<input>` and Vue components). Use `:value` + the event, as above, or let the native `<form>` handle the value and read the `FormData` on submit.

## Methods

```ts
await emailEl.value?.setFocus();
const valid = await emailEl.value?.reportValidity();
```

## TypeScript

To get autocompletion and prop checking in templates (Volar), declare the elements:

```ts
// src/po-wc.d.ts
import type { Components } from '@polygon/web-components';
import type { DefineComponent } from 'vue';

type PoWc<T> = DefineComponent<Partial<Omit<T, 'setFocus' | 'checkValidity' | 'reportValidity'>>>;

declare module 'vue' {
	interface GlobalComponents {
		'po-wc-button': PoWc<Components.PoWcButton>;
		'po-wc-input': PoWc<Components.PoWcInput>;
		'po-wc-radio-group': PoWc<Components.PoWcRadioGroup>;
	}
}
```

## Pitfalls

| Symptom                                                | Cause                                                                  | Fix                                                                              |
| ------------------------------------------------------ | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `Failed to resolve component: po-wc-input` warning     | `isCustomElement` not configured                                       | See [Setup](#1-compiler-treat-po-wc--as-custom-elements)                         |
| `@poChange` never fires                                | Vue listens to `po-change`                                             | `usePoEvent` (`ref` + `addEventListener`)                                        |
| `@change` fires with `event.target` being an `<input>` | The inner input's **native** `change` bubbles (`scoped` encapsulation) | Use `poChange`, which carries `event.detail.value`                               |
| `items` becomes `"[object Object]"`                    | Tag not registered before mounting                                     | Call `defineCustomElements()` before `createApp().mount()`, or use `:items.prop` |

## Next steps

Stencil has an official Vue output target (`@stencil/vue-output-target`) that generates wrappers with working events and `v-model`. Another option, which fixes Vue without wrappers, is renaming the events to kebab-case (`po-change`), which `@po-change` listens to correctly. Decision pending ([Open points](../README.md#open-points)).
