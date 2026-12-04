import {
	AttachInternals,
	Component,
	Element,
	Event,
	EventEmitter,
	Host,
	Listen,
	Method,
	Prop,
	State,
	h,
} from '@stencil/core';
import { t } from '../../i18n/i18n';
import { createId, Size, toValidityFlags } from '../../utils/types';

export type InputType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number';

export interface PoWcInputChangeDetail {
	value: string;
}

const B = 'po-wc-input';

/**
 * Polygon text field. Equivalent to the base `po-input` from @polygon/components + `po-form-label`
 * (without mask, detail label and date/number wrappers in this POC).
 *
 * Form-associated: participates in a native `<form>` (FormData, reset, validation, `<fieldset disabled>`).
 * Validation is DELEGATED to the internal native `<input>` (required, minlength, maxlength, pattern, type) and
 * mirrored on the host via ElementInternals, replacing the browser message with the Polygon translation when one exists.
 */
@Component({
	tag: 'po-wc-input',
	styleUrl: 'po-wc-input.scss',
	scoped: true,
	formAssociated: true,
})
export class PoWcInput {
	@Element() el!: HTMLElement;
	@AttachInternals() internals!: ElementInternals;

	// #region Public contract
	/** Field name in the `<form>`'s FormData. */
	@Prop() name?: string;

	@Prop({ mutable: true }) value = '';

	@Prop() type: InputType = 'text';

	/** Visible label (already translated by the host). */
	@Prop() label?: string;

	@Prop() placeholder?: string;

	@Prop() size: Size = 'regular';

	/** Icon font class shown on the left, e.g. `icon-search`. */
	@Prop() icon?: string;

	/** Short text shown as a tag to the left of the value (e.g. unit, prefix). */
	@Prop() tag?: string;

	/** Shows the clear button when there is a value and the field has focus. In the current `po-input` the default is `true`. */
	@Prop() clearable = false;

	@Prop() autocomplete?: string;

	@Prop() maxlength?: number;

	@Prop() minlength?: number;

	@Prop() pattern?: string;

	@Prop({ reflect: true }) disabled = false;

	@Prop({ reflect: true }) readonly = false;

	@Prop({ reflect: true }) required = false;

	/** Accessible name when there is no `label`. Forwarded to the internal `<input>`. */
	@Prop({ attribute: 'aria-label' }) accessibleLabel?: string;
	// #endregion

	/** Fired on every value change by the user. */
	@Event({ eventName: 'poInput', bubbles: true, composed: true }) poInput!: EventEmitter<PoWcInputChangeDetail>;

	/** Fired when the user commits the change (blur / Enter) or clears the field. */
	@Event({ eventName: 'poChange', bubbles: true, composed: true }) poChange!: EventEmitter<PoWcInputChangeDetail>;

	@Event({ eventName: 'poBlur', bubbles: true, composed: true }) poBlur!: EventEmitter<void>;

	@Event({ eventName: 'poFocus', bubbles: true, composed: true }) poFocus!: EventEmitter<void>;

	/** `disabled` inherited from a `<fieldset disabled>`. */
	@State() private disabledByForm = false;

	/** Equivalent to `ng-dirty` + `ng-touched`: only shows the error after interaction or a submit attempt. */
	@State() private showValidation = false;

	private dirty = false;
	private defaultValue = '';
	private inputEl?: HTMLInputElement;
	private readonly inputId = createId(B);
	private readonly errorId = `${this.inputId}-error`;

	// #region Lifecycle
	componentWillLoad() {
		this.defaultValue = this.value ?? '';
	}

	componentWillRender() {
		// Programmatic change of `value`: updates the <input> before render reads `validity`,
		// otherwise the error message would be one render behind.
		if (this.inputEl && this.inputEl.value !== (this.value ?? '')) {
			this.inputEl.value = this.value ?? '';
		}
	}

	componentDidRender() {
		this.syncForm();
	}
	// #endregion

	// #region Form-associated callbacks
	formResetCallback() {
		this.value = this.defaultValue;
		this.dirty = false;
		this.showValidation = false;

		if (this.inputEl) {
			// the form reset also clears the internal <input>: ensures the default value even without a re-render
			this.inputEl.value = this.defaultValue;
		}
	}

	formDisabledCallback(disabled: boolean) {
		this.disabledByForm = disabled;
	}

	formStateRestoreCallback(state: string | null) {
		this.value = state ?? '';
	}
	// #endregion

	// #region Public API
	/** Focuses the internal `<input>` (without a shadow root, `delegatesFocus` does not exist). */
	@Method()
	async setFocus(): Promise<void> {
		this.inputEl?.focus();
	}

	@Method()
	async checkValidity(): Promise<boolean> {
		return this.internals.checkValidity();
	}

	@Method()
	async reportValidity(): Promise<boolean> {
		this.showValidation = true;
		return this.internals.reportValidity();
	}
	// #endregion

	/** Submit attempt with an invalid field: starts showing the error, like Angular's `markAllAsTouched`. */
	@Listen('invalid')
	protected onInvalid() {
		this.showValidation = true;
	}

	/** A click on an external `<label for>` is delivered to the host: forwards focus to the internal `<input>`. */
	@Listen('click')
	protected onHostClick(event: MouseEvent) {
		if (event.target === this.el) {
			this.inputEl?.focus();
		}
	}

	private get isDisabled(): boolean {
		return this.disabled || this.disabledByForm;
	}

	private syncForm(): void {
		const input = this.inputEl;

		this.internals.setFormValue(this.value ?? '');

		if (!input || input.validity.valid) {
			this.internals.setValidity({});
			return;
		}

		this.internals.setValidity(toValidityFlags(input.validity), this.validationMessage(input), input);
	}

	/** Translated Polygon message when one exists; otherwise, the browser's native message. */
	private validationMessage(input: HTMLInputElement): string {
		const { validity } = input;

		if (validity.valueMissing) {
			return t('RES_Common_Error_Required');
		}

		if (validity.typeMismatch && this.type === 'email') {
			return t('RES_Common_Error_Email');
		}

		if (validity.tooShort && this.minlength) {
			return t('RES_Common_Error_MinLength', this.minlength);
		}

		if (validity.tooLong && this.maxlength) {
			return t('RES_Common_Error_MaxLength', this.maxlength);
		}

		return input.validationMessage;
	}

	private onInput = (event: Event) => {
		this.value = (event.target as HTMLInputElement).value;
		this.dirty = true;
		this.poInput.emit({ value: this.value });
	};

	private onChange = () => {
		this.poChange.emit({ value: this.value });
	};

	private onBlur = () => {
		if (this.dirty) {
			this.showValidation = true;
		}

		this.poBlur.emit();
	};

	private onFocus = () => {
		this.poFocus.emit();
	};

	private clear = () => {
		this.value = '';
		this.dirty = true;
		this.poInput.emit({ value: '' });
		this.poChange.emit({ value: '' });
		this.inputEl?.focus();
	};

	render() {
		const disabled = this.isDisabled;
		const hasValue = !!this.value;
		const invalid = this.showValidation && !!this.inputEl && !this.inputEl.validity.valid;
		const message = invalid && this.inputEl ? this.validationMessage(this.inputEl) : '';

		return (
			<Host>
				{this.label && (
					<div class={`${B}__label-container`}>
						<label class={`${B}__label`} htmlFor={this.inputId}>
							{this.label}
						</label>
						{this.required && (
							<span class={`${B}__required`} aria-hidden="true">
								*
							</span>
						)}
					</div>
				)}

				<div
					class={{
						[`${B}__field`]: true,
						[`${B}--${this.size}`]: true,
						[`${B}--disabled`]: disabled,
						[`${B}--readonly`]: this.readonly,
						[`${B}--invalid`]: invalid,
					}}
				>
					{this.icon && (
						<span class={`${B}__icon`}>
							<i class={this.icon} aria-hidden="true" />
						</span>
					)}

					{this.tag && <span class={{ [`${B}__tag`]: true, [`${B}__tag--disabled`]: disabled }}>{this.tag}</span>}

					<input
						ref={(el) => (this.inputEl = el)}
						class={`${B}__native`}
						id={this.inputId}
						type={this.type}
						value={this.value}
						placeholder={disabled ? undefined : this.placeholder}
						autocomplete={this.autocomplete}
						minLength={this.minlength}
						maxLength={this.maxlength}
						pattern={this.pattern}
						required={this.required}
						disabled={disabled}
						readOnly={this.readonly}
						aria-label={this.label ? undefined : this.accessibleLabel}
						aria-invalid={invalid ? 'true' : undefined}
						aria-describedby={invalid ? this.errorId : undefined}
						onInput={this.onInput}
						onChange={this.onChange}
						onBlur={this.onBlur}
						onFocus={this.onFocus}
					/>

					{this.clearable && hasValue && !disabled && !this.readonly && (
						<button
							type="button"
							class={`${B}__clear icon-close`}
							tabindex={-1}
							aria-label={t('RES_Common_Clear')}
							// keeps focus on the input: the button only appears with :focus-within
							onMouseDown={(event) => event.preventDefault()}
							onClick={this.clear}
						/>
					)}
				</div>

				{invalid && (
					<div class={`${B}__error`} id={this.errorId}>
						{message}
					</div>
				)}
			</Host>
		);
	}
}
