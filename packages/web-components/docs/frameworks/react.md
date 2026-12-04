# React

Works with **React 19+** (native custom element support) and, with more code, with React 18. There is no generated React wrapper yet (see [Next steps](#next-steps)).

← [Back to index](../README.md)

## Setup

```tsx
// main.tsx
import '@polygon/themes-css/index.css';
import { defineCustomElements } from '@polygon/web-components/loader';
import { createRoot } from 'react-dom/client';
import { App } from './App';

// Register BEFORE the first render: React 19 chooses between property and attribute
// by checking whether the property exists on the element (see "Properties" below).
defineCustomElements();

createRoot(document.getElementById('root')!).render(<App />);
```

## Properties

**React 19** sets a prop as a **property** of the element when the element has that property (`'items' in el`), and as an attribute otherwise. Since `defineCustomElements()` registers the tags (with their properties) before the render, everything can be passed directly, arrays included:

```tsx
<po-wc-input label="Name" placeholder="Your name" clearable />
<po-wc-button text="Save" variant="secondary" iconSide="right" icon="icon-check" />
<po-wc-radio-group label="Plan" items={items} value={plan} />
```

Use the **camelCase** property names (`iconSide`, `accessibleLabel`), not the kebab-case attributes.

> **React 18** passes everything as attributes (strings). Simple values work; `items` has to be set through a `ref` (`ref.current.items = items` in a `useEffect`), and `false` booleans should be omitted instead of passed.

## Events

The `click` of `po-wc-button` is native and works with `onClick` as usual.

The `po*` events (`poChange`, `poInput`...) are `CustomEvent`s with camelCase names. React's declarative support for custom element events in that format **isn't reliable** ([custom-elements-everywhere](https://custom-elements-everywhere.com/libraries/react/results/results.html)), so the recommended pattern is a `ref` + `addEventListener`, wrapped in a hook:

```tsx
// usePoEvent.ts
import { RefObject, useEffect, useRef } from 'react';

/** Listens to an event of a po-wc-* element through addEventListener, keeping the latest handler without re-subscribing. */
export function usePoEvent<E extends Event = CustomEvent>(
	ref: RefObject<HTMLElement | null>,
	eventName: string,
	handler: (event: E) => void,
): void {
	const handlerRef = useRef(handler);
	handlerRef.current = handler;

	useEffect(() => {
		const el = ref.current;
		if (!el) return;

		const listener = (event: Event) => handlerRef.current(event as E);
		el.addEventListener(eventName, listener);
		return () => el.removeEventListener(eventName, listener);
	}, [ref, eventName]);
}
```

## Example: controlled form

```tsx
import { FormEvent, useRef, useState } from 'react';
import type { PoWcInputChangeDetail, PoWcRadioGroupChangeDetail, RadioGroupItem } from '@polygon/web-components';
import { usePoEvent } from './usePoEvent';

const plans: RadioGroupItem[] = [
	{ value: 'free', description: 'Free' },
	{ value: 'pro', description: 'Pro' },
];

export function SignupForm() {
	const [email, setEmail] = useState('');
	const [plan, setPlan] = useState<string>();
	const [saving, setSaving] = useState(false);

	const emailRef = useRef<HTMLPoWcInputElement>(null);
	const planRef = useRef<HTMLPoWcRadioGroupElement>(null);

	usePoEvent<CustomEvent<PoWcInputChangeDetail>>(emailRef, 'poInput', (e) => setEmail(e.detail.value));
	usePoEvent<CustomEvent<PoWcRadioGroupChangeDetail>>(planRef, 'poChange', (e) => setPlan(e.detail.value));

	async function onSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault(); // only reached when native validation passes
		setSaving(true);
		try {
			await fetch('/api/signup', { method: 'POST', body: new FormData(event.currentTarget) });
		} finally {
			setSaving(false);
		}
	}

	return (
		<form onSubmit={onSubmit}>
			<po-wc-input ref={emailRef} name="email" type="email" label="Email" value={email} required />
			<po-wc-radio-group ref={planRef} name="plan" label="Plan" items={plans} value={plan} required />
			<po-wc-button type="submit" text="Sign up" loading={saving} />
		</form>
	);
}
```

There are two possible models:

- **Uncontrolled:** let the native `<form>` handle everything and read the `FormData` on submit. No state and no events needed.
- **Controlled:** `value={state}` + `poInput`/`poChange` to update the state. Native validation still applies.

## Methods

```tsx
const ref = useRef<HTMLPoWcInputElement>(null);

await ref.current?.setFocus();
const valid = await ref.current?.reportValidity();
```

## TypeScript

The package declares the global elements (`HTMLPoWcInputElement`...) but not React's JSX types. Add a declaration to the project:

```ts
// src/po-wc.d.ts
import type { Components } from '@polygon/web-components';
import type { DetailedHTMLProps, HTMLAttributes } from 'react';

type PoWcProps<T, E extends HTMLElement> = Partial<Omit<T, 'setFocus' | 'checkValidity' | 'reportValidity'>> &
	DetailedHTMLProps<HTMLAttributes<E>, E>;

declare module 'react' {
	namespace JSX {
		interface IntrinsicElements {
			'po-wc-button': PoWcProps<Components.PoWcButton, HTMLPoWcButtonElement>;
			'po-wc-input': PoWcProps<Components.PoWcInput, HTMLPoWcInputElement>;
			'po-wc-radio-group': PoWcProps<Components.PoWcRadioGroup, HTMLPoWcRadioGroupElement>;
		}
	}
}
```

## Pitfalls

| Symptom                                                 | Cause                                                                                           | Fix                                                                                    |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `items` doesn't show up / becomes `"[object Object]"`   | The tag wasn't registered yet at render time (React 19 falls back to an attribute), or React 18 | Call `defineCustomElements()` before `createRoot().render()`; on React 18, use a `ref` |
| The `poChange` handler is never called                  | Declarative listener (`onPoChange`)                                                             | Use `usePoEvent` (`ref` + `addEventListener`)                                          |
| `onChange` fires with `event.target` being an `<input>` | The inner input's **native** `change` bubbles (`scoped` encapsulation)                          | Use `poChange`, which carries `event.detail.value`                                     |
| No listeners after SSR hydration                        | Custom elements are client-only in this POC                                                     | Render the `po-wc-*` elements on the client only                                       |

## Next steps

Stencil has an official React output target (`@stencil/react-output-target`) that generates typed wrapper components with working `onPoChange` events. It isn't configured in the package yet, and it depends on the event naming decision ([Open points](../README.md#open-points)).
