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
import { createId, DETACHED_FORM_ID, Size } from '../../utils/types';

export interface RadioGroupItem {
	/** Value sent in FormData. Always a string, like a native `<input type="radio">`. */
	value: string;
	/** Item text (already translated by the host). */
	description: string;
	disabled?: boolean;
	/** Icon font class, e.g. `icon-star_outline`. */
	icon?: string;
	/** URL of an image shown before the text. */
	image?: string;
}

export type RadioGroupLayout = 'horizontal' | 'vertical';

export interface PoWcRadioGroupChangeDetail {
	value: string;
}

const B = 'po-wc-radio-group';

/**
 * Polygon radio button group. Equivalent to `po-radio-button-group` from @polygon/components.
 *
 * The group is the form unit (form-associated, with its own `name`). The internal native radios
 * use a generated `name` and are detached from the host's `<form>` (`form="po-wc-detached-form"`):
 * this keeps native arrow-key navigation without appearing in FormData.
 *
 * Intentional differences from the Angular component:
 * - `value` is always a string (Angular accepted number/boolean);
 * - with no initial value, no item is selected (Angular selected the first one), as in native HTML.
 */
@Component({
	tag: 'po-wc-radio-group',
	styleUrl: 'po-wc-radio-group.scss',
	scoped: true,
	formAssociated: true,
})
export class PoWcRadioGroup {
	@Element() el!: HTMLElement;
	@AttachInternals() internals!: ElementInternals;

	// #region Public contract
	/** Field name in the `<form>`'s FormData. */
	@Prop() name?: string;

	/** Value of the selected item. */
	@Prop({ mutable: true }) value?: string;

	/** Group items. Complex data: property only (`el.items = [...]`). */
	@Prop() items: RadioGroupItem[] = [];

	/** Group label (already translated by the host). */
	@Prop() label?: string;

	@Prop() size: Size = 'regular';

	@Prop() layout: RadioGroupLayout = 'horizontal';

	@Prop({ reflect: true }) disabled = false;

	@Prop({ reflect: true }) readonly = false;

	@Prop({ reflect: true }) required = false;

	/** Accessible name of the group when there is no `label`. */
	@Prop({ attribute: 'aria-label' }) accessibleLabel?: string;
	// #endregion

	/** Fired when the user selects an item. */
	@Event({ eventName: 'poChange', bubbles: true, composed: true }) poChange!: EventEmitter<PoWcRadioGroupChangeDetail>;

	@Event({ eventName: 'poBlur', bubbles: true, composed: true }) poBlur!: EventEmitter<void>;

	@State() private disabledByForm = false;

	@State() private showValidation = false;

	private defaultValue?: string;
	private readonly uid = createId(B);
	private readonly labelId = `${this.uid}-label`;
	private readonly errorId = `${this.uid}-error`;
	private radioEls: HTMLInputElement[] = [];

	// #region Lifecycle
	componentWillLoad() {
		this.defaultValue = this.value;
	}

	componentDidRender() {
		this.syncChecked();
		this.syncForm();
	}
	// #endregion

	// #region Form-associated callbacks
	formResetCallback() {
		this.value = this.defaultValue;
		this.showValidation = false;
	}

	formDisabledCallback(disabled: boolean) {
		this.disabledByForm = disabled;
	}

	formStateRestoreCallback(state: string | null) {
		this.value = state ?? undefined;
	}
	// #endregion

	// #region Public API
	/** Focuses the selected radio (or the first enabled one), as Tab would. */
	@Method()
	async setFocus(): Promise<void> {
		this.focusTarget()?.focus();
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

	@Listen('invalid')
	protected onInvalid() {
		this.showValidation = true;
	}

	/** A click on an external `<label for>` is delivered to the host: forwards focus to the radio. */
	@Listen('click')
	protected onHostClick(event: MouseEvent) {
		if (event.target === this.el) {
			this.focusTarget()?.focus();
		}
	}

	private get isDisabled(): boolean {
		return this.disabled || this.disabledByForm;
	}

	private get isInvalid(): boolean {
		return this.required && !this.isDisabled && !this.value;
	}

	private focusTarget(): HTMLInputElement | undefined {
		return this.radioEls.find((radio) => radio.checked) ?? this.radioEls.find((radio) => !radio.disabled);
	}

	/**
	 * The vDOM only updates `checked` when the rendered value changes. Clicking in readonly, form reset
	 * and programmatic changes can leave the DOM out of sync: the component state is the source of truth.
	 */
	private syncChecked(): void {
		this.radioEls.forEach((radio) => (radio.checked = radio.value === this.value));
	}

	private syncForm(): void {
		this.internals.setFormValue(this.value ?? null);

		if (this.isInvalid) {
			this.internals.setValidity({ valueMissing: true }, t('RES_Common_Error_Required'), this.focusTarget());
		} else {
			this.internals.setValidity({});
		}
	}

	private onRadioChange = (item: RadioGroupItem) => {
		if (this.readonly) {
			this.syncChecked(); // undoes the selection made by the user (click or arrows)
			return;
		}

		this.value = item.value;
		this.poChange.emit({ value: item.value });
	};

	private onRadioClick = (event: MouseEvent) => {
		if (this.readonly) {
			event.preventDefault();
		}
	};

	private onFocusOut = (event: FocusEvent) => {
		// only emits when focus leaves the group (not when navigating between radios)
		if (!this.el.contains(event.relatedTarget as Node | null)) {
			this.showValidation = true;
			this.poBlur.emit();
		}
	};

	render() {
		const groupDisabled = this.isDisabled;
		const invalid = this.showValidation && this.isInvalid;

		this.radioEls = [];

		return (
			<Host>
				<div
					class={`${B}`}
					role="radiogroup"
					aria-labelledby={this.label ? this.labelId : undefined}
					aria-label={this.label ? undefined : this.accessibleLabel}
					aria-required={this.required ? 'true' : undefined}
					aria-disabled={groupDisabled ? 'true' : undefined}
					aria-readonly={this.readonly ? 'true' : undefined}
					aria-invalid={invalid ? 'true' : undefined}
					aria-describedby={invalid ? this.errorId : undefined}
					onFocusout={this.onFocusOut}
				>
					{this.label && (
						<div class={`${B}__label-container`}>
							<span class={`${B}__label`} id={this.labelId}>
								{this.label}
							</span>
							{this.required && (
								<span class={`${B}__required`} aria-hidden="true">
									*
								</span>
							)}
						</div>
					)}

					<div
						class={{
							[`${B}__items`]: true,
							[`${B}--${this.layout}`]: true,
							[`${B}--${this.size}`]: true,
							[`${B}--invalid`]: invalid,
						}}
					>
						{this.items.map((item, index) => {
							const id = `${this.uid}-${index}`;
							const checked = item.value === this.value;
							const disabled = groupDisabled || !!item.disabled;

							return (
								<div class={`${B}__item`} key={item.value}>
									<input
										ref={(el) => el && this.radioEls.push(el)}
										class={{ [`${B}__native`]: true, [`${B}__native--readonly`]: this.readonly }}
										type="radio"
										id={id}
										name={this.uid}
										form={DETACHED_FORM_ID}
										value={item.value}
										checked={checked}
										disabled={disabled}
										onClick={this.onRadioClick}
										onChange={() => this.onRadioChange(item)}
									/>
									<label
										class={{
											[`${B}__radio-label`]: true,
											[`${B}__radio-label--checked`]: checked,
											[`${B}__radio-label--disabled`]: disabled,
											[`${B}__radio-label--readonly`]: this.readonly,
										}}
										htmlFor={id}
									>
										{item.icon && <i class={`${B}__item-icon ${item.icon}`} aria-hidden="true" />}
										{item.image && <img class={`${B}__item-image`} src={item.image} alt="" />}
										<span class={`${B}__description`}>{item.description}</span>
									</label>
								</div>
							);
						})}
					</div>

					{invalid && (
						<div class={`${B}__error`} id={this.errorId}>
							{t('RES_Common_Error_Required')}
						</div>
					)}
				</div>
			</Host>
		);
	}
}
