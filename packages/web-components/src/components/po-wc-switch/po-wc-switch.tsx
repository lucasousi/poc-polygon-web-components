import { AttachInternals, Component, Element, Event, EventEmitter, Host, Method, Prop, State, h } from '@stencil/core';
import { createId, Size } from '../../utils/types';

export type SwitchLabelPosition = 'left' | 'right';

export interface PoWcSwitchChangeDetail {
	checked: boolean;
}

const B = 'po-wc-switch';

/**
 * Polygon switch. Equivalent to `po-switch` from @polygon/components.
 *
 * Form-associated like a native checkbox: sends `value` (default `on`) in FormData when on.
 *
 * Intentional differences from the Angular component:
 * - `active`/`options` become flat props (`checked`, `label`, `label-position`, `size`, `distant`);
 * - the console warning for a missing accessible name was not ported;
 * - no tooltip on the truncated label.
 */
@Component({
	tag: 'po-wc-switch',
	styleUrl: 'po-wc-switch.scss',
	scoped: true,
	formAssociated: true,
})
export class PoWcSwitch {
	@Element() el!: HTMLElement;
	@AttachInternals() internals!: ElementInternals;

	// #region Public contract
	/** On/off state. */
	@Prop({ mutable: true, reflect: true }) checked = false;

	/** Field name in the `<form>`'s FormData. */
	@Prop() name?: string;

	/** Value sent in FormData when on. */
	@Prop() value = 'on';

	/** Label (already translated by the host). */
	@Prop() label?: string;

	@Prop({ attribute: 'label-position' }) labelPosition: SwitchLabelPosition = 'right';

	/** Pushes label and switch to the container's edges (requires `label`). */
	@Prop({ reflect: true }) distant = false;

	@Prop() size: Size = 'regular';

	@Prop({ reflect: true }) disabled = false;

	@Prop({ reflect: true }) readonly = false;

	/** Accessible name when there is no `label`. */
	@Prop({ attribute: 'aria-label' }) accessibleLabel?: string;
	// #endregion

	/** Fired when the user toggles the switch. */
	@Event({ eventName: 'poChange', bubbles: true, composed: true }) poChange!: EventEmitter<PoWcSwitchChangeDetail>;

	@Event({ eventName: 'poBlur', bubbles: true, composed: true }) poBlur!: EventEmitter<void>;

	@State() private disabledByForm = false;

	private defaultChecked = false;
	private readonly labelId = createId(`${B}-label`);
	private trackEl?: HTMLButtonElement;

	componentWillLoad() {
		this.defaultChecked = this.checked;
	}

	componentDidRender() {
		this.internals.setFormValue(this.checked ? this.value : null);
	}

	formResetCallback() {
		this.checked = this.defaultChecked;
	}

	formDisabledCallback(disabled: boolean) {
		this.disabledByForm = disabled;
	}

	formStateRestoreCallback(state: string | null) {
		this.checked = state !== null;
	}

	@Method()
	async setFocus(): Promise<void> {
		this.trackEl?.focus();
	}

	private get isDisabled(): boolean {
		return this.disabled || this.disabledByForm;
	}

	private toggle = () => {
		if (this.isDisabled || this.readonly) {
			return;
		}

		this.checked = !this.checked;
		this.poChange.emit({ checked: this.checked });
	};

	render() {
		const disabled = this.isDisabled;
		const manualLabel = this.accessibleLabel;

		return (
			<Host>
				<div
					class={{
						[B]: true,
						[`${B}--${this.size}`]: true,
						[`${B}--${this.labelPosition}`]: true,
						[`${B}--distant`]: this.distant && !!this.label,
						[`${B}--disabled`]: disabled,
						[`${B}--readonly`]: this.readonly,
					}}
					onClick={this.toggle}
				>
					<button
						ref={(el) => (this.trackEl = el)}
						type="button"
						class={{ [`${B}__track`]: true, [`${B}__track--active`]: this.checked }}
						role="switch"
						tabindex={disabled ? -1 : 0}
						aria-checked={this.checked ? 'true' : 'false'}
						aria-disabled={disabled ? 'true' : undefined}
						aria-readonly={this.readonly ? 'true' : undefined}
						aria-label={manualLabel || undefined}
						aria-labelledby={!manualLabel && this.label ? this.labelId : undefined}
						onBlur={() => this.poBlur.emit()}
					>
						{disabled && <i class={`${B}__lock icon-lock`} aria-hidden="true" />}
						<span class={`${B}__dot`}>
							{this.checked && !disabled && <i class={`${B}__check icon-check`} aria-hidden="true" />}
						</span>
					</button>

					{this.label && (
						<span class={`${B}__label`} id={this.labelId}>
							{this.label}
						</span>
					)}
				</div>
			</Host>
		);
	}
}
