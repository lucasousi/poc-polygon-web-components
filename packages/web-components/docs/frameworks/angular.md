# Angular

Works with any Angular version that supports custom elements (`CUSTOM_ELEMENTS_SCHEMA`). Property bindings and `po*` events work **declaratively**. Reactive Forms / `ngModel` need a value accessor: until the `@polygon/web-components-angular` adapter library exists, this guide provides a hand-written one ([Forms](#forms-reactive-forms-and-ngmodel)).

← [Back to index](../README.md)

## Setup

### 1. Global CSS (`angular.json`)

```jsonc
"styles": [
	"node_modules/@polygon/themes-css/index.css",  // leave out inside the Polygon shell (already provided by @polygon/themes)
	"src/styles.scss"
]
```

### 2. Registration (`main.ts`)

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { defineCustomElements } from '@polygon/web-components/loader';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

defineCustomElements();

bootstrapApplication(AppComponent, appConfig);
```

### 3. Schema in the components that use the tags

```ts
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

@Component({
	selector: 'app-profile',
	schemas: [CUSTOM_ELEMENTS_SCHEMA],
	templateUrl: './profile.component.html',
})
export class ProfileComponent {}
```

## Properties and events

```html
<po-wc-button text="Save" variant="secondary" [loading]="saving()" (click)="save()" />

<po-wc-input label="Search" icon="icon-search" [value]="term()" (poInput)="onSearch($event)" />

<po-wc-radio-group label="Plan" [items]="plans" [value]="plan()" (poChange)="onPlan($event)" />
```

- `[prop]="..."` sets the element's **property**, arrays included (`[items]`).
- Static attributes can use kebab-case (`icon-side="right"`) or the property binding (`[iconSide]="'right'"`).
- `(poChange)`, `(poInput)`, `(poBlur)` and `(poFocus)` work directly, because Angular uses the event name exactly as written.

With `CUSTOM_ELEMENTS_SCHEMA`, `$event` is typed as `Event`. Cast it in the handler:

```ts
import type { PoWcInputChangeDetail, PoWcRadioGroupChangeDetail, RadioGroupItem } from '@polygon/web-components';

export class SearchComponent {
	protected readonly term = signal('');
	protected readonly plan = signal<string | undefined>(undefined);
	protected readonly plans: RadioGroupItem[] = [
		{ value: 'free', description: 'Free' },
		{ value: 'pro', description: 'Pro' },
	];

	protected onSearch(event: Event): void {
		this.term.set((event as CustomEvent<PoWcInputChangeDetail>).detail.value);
	}

	protected onPlan(event: Event): void {
		this.plan.set((event as CustomEvent<PoWcRadioGroupChangeDetail>).detail.value);
	}
}
```

## Forms (Reactive Forms and `ngModel`)

The components **don't** implement `ControlValueAccessor` (they don't know about Angular). The bridge is a directive on the app side:

```ts
// po-wc-value-accessor.directive.ts
import { Directive, ElementRef, forwardRef, inject } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

type PoWcFormElement = HTMLElement & { value?: string; disabled: boolean };

/**
 * Connects po-wc-input and po-wc-radio-group to formControlName / formControl / ngModel.
 * Temporary: to be replaced by the value accessors generated in @polygon/web-components-angular.
 */
@Directive({
	selector: `
		po-wc-input[formControlName], po-wc-input[formControl], po-wc-input[ngModel],
		po-wc-radio-group[formControlName], po-wc-radio-group[formControl], po-wc-radio-group[ngModel]
	`,
	providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PoWcValueAccessor), multi: true }],
	host: {
		'(poInput)': 'handleValue($event)',
		'(poChange)': 'handleValue($event)',
		'(poBlur)': 'onTouched()',
	},
})
export class PoWcValueAccessor implements ControlValueAccessor {
	private readonly el = inject<ElementRef<PoWcFormElement>>(ElementRef).nativeElement;

	private onChange: (value: string | undefined) => void = () => {};
	protected onTouched: () => void = () => {};

	writeValue(value: string | null | undefined): void {
		this.el.value = value ?? (this.el.localName === 'po-wc-input' ? '' : undefined);
	}

	registerOnChange(fn: (value: string | undefined) => void): void {
		this.onChange = fn;
	}

	registerOnTouched(fn: () => void): void {
		this.onTouched = fn;
	}

	setDisabledState(disabled: boolean): void {
		this.el.disabled = disabled;
	}

	protected handleValue(event: Event): void {
		this.onChange((event as CustomEvent<{ value: string }>).detail.value);
	}
}
```

Usage:

```ts
@Component({
	selector: 'app-signup',
	imports: [ReactiveFormsModule, PoWcValueAccessor],
	schemas: [CUSTOM_ELEMENTS_SCHEMA],
	template: `
		<form [formGroup]="form" (ngSubmit)="submit()">
			<po-wc-input formControlName="email" type="email" label="Email" required />
			<po-wc-radio-group formControlName="plan" label="Plan" [items]="plans" required />
			<po-wc-button type="submit" text="Sign up" />
		</form>
	`,
})
export class SignupComponent {
	protected readonly plans: RadioGroupItem[] = [
		{ value: 'free', description: 'Free' },
		{ value: 'pro', description: 'Pro' },
	];

	protected readonly form = new FormGroup({
		email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
		plan: new FormControl<string | undefined>(undefined, Validators.required),
	});

	protected submit(): void {
		if (this.form.invalid) {
			this.form.markAllAsTouched();
			return;
		}
		console.log(this.form.getRawValue());
	}
}
```

What works with the value accessor:

| Feature                                                  | Support                                                                                                                                                                                  |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `setValue` / `patchValue` → component                    | ✅                                                                                                                                                                                       |
| Typing / selecting → `FormControl`                       | ✅ (`poInput` / `poChange`)                                                                                                                                                              |
| `touched`                                                | ✅ (`poBlur`)                                                                                                                                                                            |
| `disable()` / `enable()`                                 | ✅                                                                                                                                                                                       |
| `reset()`                                                | ✅ (`writeValue` clears the component)                                                                                                                                                   |
| Angular validators (`Validators.required`...)            | ✅ On the `FormControl`. A `required` attribute in the template also registers Angular's `RequiredValidator`                                                                             |
| The component's error styling reflecting Angular's state | ⚠️ **No**. The component shows errors from its **own** native validation (after the user types and leaves the field). `markAllAsTouched()` doesn't turn the error styling on (see below) |

### Error styling on submit

`FormsModule`/`ReactiveFormsModule` add `novalidate` to `<form>` elements. As a result, native validation **doesn't** block submission and the components never get the "submission attempted" signal. Two options:

```ts
// (a) ask the components to show their own errors
private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

protected submit(): void {
	if (this.form.invalid) {
		this.form.markAllAsTouched();
		this.host.nativeElement
			.querySelectorAll<HTMLPoWcInputElement | HTMLPoWcRadioGroupElement>('po-wc-input, po-wc-radio-group')
			.forEach((field) => field.reportValidity());
		return;
	}
}
```

```html
<!-- (b) keep the browser's native validation: the form only submits when everything is valid -->
<form [formGroup]="form" (ngSubmit)="submit()" ngNativeValidate>
```

Reflecting Angular's state (`ng-invalid` + `ng-touched`) directly in the component's styling is one of the goals of the adapter library.

### Why not `ngDefaultControl`?

`<po-wc-input ngDefaultControl formControlName="x">` uses Angular's `DefaultValueAccessor`, which listens to the **native** `input` event (bubbling up from the inner `<input>`) and writes `.value`. The value works, but:

- touched is set on the **host's** `(blur)`, and `blur` doesn't bubble, so the control **never becomes touched**;
- it doesn't work for `po-wc-radio-group` in `readonly` mode: with arrow-key navigation, the radio's native `input` event reaches Angular before the component reverts the selection.

That's why the `PoWcValueAccessor` above is the recommended approach.

## Methods

```ts
private readonly email = viewChild.required<ElementRef<HTMLPoWcInputElement>>('email');

protected async focusEmail(): Promise<void> {
	await this.email().nativeElement.setFocus();
}
```

```html
<po-wc-input #email label="Email" />
```

## Inside the Polygon shell

- **Don't** include `@polygon/themes-css/index.css` inside the Polygon shell: its global styles are already provided by `@polygon/themes`.
- **Language**: the components follow `<html lang>`. If the shell doesn't keep that attribute in sync with the user's language, an initializer can do it. This example hasn't been validated against the shell's `I18nService` yet:

```ts
// app.config.ts
import { inject, provideAppInitializer } from '@angular/core';
import { I18nService } from '@polygon/core';
import { filter } from 'rxjs';

export const appConfig: ApplicationConfig = {
	providers: [
		provideAppInitializer(() => {
			inject(I18nService)
				.currentLocale$.pipe(filter(Boolean))
				.subscribe((locale) => document.documentElement.setAttribute('lang', locale));
		}),
	],
};
```

- **Coexistence** with `po-input`, `po-button`... from `@polygon/components` on the same page: the tags are different (`po-wc-*`) and the styles are scoped, so there's no conflict.

## Pitfalls

| Symptom                                                              | Cause                                                                  | Fix                                                             |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------- |
| `'po-wc-input' is not a known element`                               | `CUSTOM_ELEMENTS_SCHEMA` is missing                                    | Add `schemas: [CUSTOM_ELEMENTS_SCHEMA]` to the component        |
| `No value accessor for form control`                                 | `formControlName` without a value accessor                             | Import `PoWcValueAccessor`                                      |
| `Property 'detail' does not exist on type 'Event'` (strictTemplates) | `$event` is an `Event` under the schema                                | Accept `Event` in the handler and cast it to `CustomEvent<...>` |
| `(change)` fires with `event.target` being an `<input>`              | The inner input's **native** `change` bubbles (`scoped` encapsulation) | Use `(poChange)`                                                |
| Error styling doesn't show on submit                                 | `novalidate` added by Angular                                          | See [Error styling on submit](#error-styling-on-submit)         |

## Next steps

The `@polygon/web-components-angular` adapter library, generated by `@stencil/angular-output-target`, will provide:

- typed standalone proxy components (no `CUSTOM_ELEMENTS_SCHEMA`, and a typed `$event`);
- generated value accessors, replacing the hand-written `PoWcValueAccessor`;
- (optionally) the bridge with `I18nService`.
