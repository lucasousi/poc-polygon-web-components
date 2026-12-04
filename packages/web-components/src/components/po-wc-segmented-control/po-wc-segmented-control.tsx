import { AttachInternals, Component, Element, Event, EventEmitter, Host, Method, Prop, State, h } from '@stencil/core';
import { createId, DETACHED_FORM_ID, Size } from '../../utils/types';

export interface SegmentedControlItem {
	/** Value sent in FormData. Always a string, like a native `<input type="radio">`. */
	value: string;
	/** Segment text (already translated by the host). Optional when there is an `icon`/`image`: in that case use `tooltip`. */
	description?: string;
	/** Accessible name and hint for segments without text. */
	tooltip?: string;
	disabled?: boolean;
	/** Icon font class, e.g. `icon-star_outline`. */
	icon?: string;
	/** URL of an image shown before the text. */
	image?: string;
}

export interface PoWcSegmentedControlChangeDetail {
	value: string;
}

const B = 'po-wc-segmented-control';

/**
 * Polygon segmented control: a group of buttons in which exactly one is selected.
 *
 * Uses native (invisible) radios underneath, which provide arrow-key navigation and `radiogroup` semantics
 * with no extra code. Like `po-wc-radio-group`, it is form-associated and the internal radios are detached from the `<form>`.
 */
@Component({
	tag: 'po-wc-segmented-control',
	styleUrl: 'po-wc-segmented-control.scss',
	scoped: true,
	formAssociated: true,
})
export class PoWcSegmentedControl {
	@Element() el!: HTMLElement;
	@AttachInternals() internals!: ElementInternals;

	// #region Public contract
	/** Field name in the `<form>`'s FormData. */
	@Prop() name?: string;

	/** Value of the selected segment. */
	@Prop({ mutable: true }) value?: string;

	/** Segments. Complex data: property only (`el.items = [...]`). */
	@Prop() items: SegmentedControlItem[] = [];

	/** Group label (already translated by the host). */
	@Prop() label?: string;

	@Prop() size: Size = 'regular';

	@Prop({ reflect: true }) disabled = false;

	@Prop({ reflect: true }) readonly = false;

	/** Takes the full available width, distributing the segments evenly. */
	@Prop({ reflect: true }) fill = false;
	/** Accessible name of the group when there is no `label`. */
	@Prop({ attribute: 'aria-label' }) accessibleLabel?: string;
	// #endregion

	/** Fired when the user selects a segment. */
	@Event({ eventName: 'poChange', bubbles: true, composed: true })
	poChange!: EventEmitter<PoWcSegmentedControlChangeDetail>;

	@State() private disabledByForm = false;

	private defaultValue?: string;
	private readonly uid = createId(B);
	private readonly labelId = `${this.uid}-label`;
	private radioEls: HTMLInputElement[] = [];

	componentWillLoad() {
		this.defaultValue = this.value;
	}

	componentDidRender() {
		this.syncChecked();
		this.internals.setFormValue(this.value ?? null);
	}

	formResetCallback() {
		this.value = this.defaultValue;
	}

	formDisabledCallback(disabled: boolean) {
		this.disabledByForm = disabled;
	}

	formStateRestoreCallback(state: string | null) {
		this.value = state ?? undefined;
	}

	/** Focuses the selected segment (or the first enabled one), as Tab would. */
	@Method()
	async setFocus(): Promise<void> {
		(this.radioEls.find((radio) => radio.checked) ?? this.radioEls.find((radio) => !radio.disabled))?.focus();
	}

	private get isDisabled(): boolean {
		return this.disabled || this.disabledByForm;
	}

	/** The vDOM only updates `checked` when the rendered value changes: the component state is the source of truth. */
	private syncChecked(): void {
		this.radioEls.forEach((radio) => (radio.checked = radio.value === this.value));
	}

	private onRadioChange = (item: SegmentedControlItem) => {
		if (this.readonly) {
			this.syncChecked();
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

	render() {
		const groupDisabled = this.isDisabled;

		this.radioEls = [];

		return (
			<Host>
				<div
					class={B}
					role="radiogroup"
					aria-labelledby={this.label ? this.labelId : undefined}
					aria-label={this.label ? undefined : this.accessibleLabel}
					aria-disabled={groupDisabled ? 'true' : undefined}
					aria-readonly={this.readonly ? 'true' : undefined}
				>
					{this.label && (
						<span class={`${B}__label`} id={this.labelId}>
							{this.label}
						</span>
					)}

					<div class={{ [`${B}__items`]: true, [`${B}--${this.size}`]: true }}>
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
										aria-label={item.description ? undefined : item.tooltip}
										onClick={this.onRadioClick}
										onChange={() => this.onRadioChange(item)}
									/>
									<label
										class={{
											[`${B}__segment`]: true,
											[`${B}__segment--checked`]: checked,
											[`${B}__segment--disabled`]: disabled,
											[`${B}__segment--readonly`]: this.readonly,
										}}
										htmlFor={id}
										title={item.tooltip}
									>
										{item.icon && <i class={`${B}__icon ${item.icon}`} aria-hidden="true" />}
										{item.image && <img class={`${B}__image`} src={item.image} alt="" />}
										{item.description && <span class={`${B}__description`}>{item.description}</span>}
									</label>
								</div>
							);
						})}
					</div>
				</div>
			</Host>
		);
	}
}
