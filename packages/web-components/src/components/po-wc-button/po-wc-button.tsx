import { Component, Element, Host, Method, Prop, h } from '@stencil/core';
import { Size } from '../../utils/types';

export type ButtonType = 'button' | 'submit' | 'reset';
export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'text';
export type ButtonColor = 'theme' | 'grey' | 'error';
export type ButtonIconSide = 'left' | 'right';

const B = 'po-wc-button';

/**
 * Polygon button. Equivalent to `po-button` from @polygon/components (without sub-actions, badge and count in this POC).
 *
 * With `scoped`, the internal native `<button>` is a real descendant of the host's `<form>`, so
 * `type="submit"` / `type="reset"` and the `form` attribute work natively, without ElementInternals.
 * The `click` event is the native one, which bubbles from the internal button.
 */
@Component({
	tag: 'po-wc-button',
	styleUrl: 'po-wc-button.scss',
	scoped: true,
})
export class PoWcButton {
	@Element() el!: HTMLElement;

	/** Button text (already translated by the host). */
	@Prop() text?: string;

	/** Native button type. Defaults to `button`, like the current `ButtonOptions.action` (the native default would be `submit`). */
	@Prop() type: ButtonType = 'button';

	/** Visual variant (the `type` of the current `po-button`). */
	@Prop() variant: ButtonVariant = 'primary';

	@Prop() color: ButtonColor = 'theme';

	@Prop() size: Size = 'regular';

	/** Icon font class, e.g. `icon-add`. */
	@Prop() icon?: string;

	@Prop() iconSide: ButtonIconSide = 'left';

	/** Hint shown when the button only has an icon. Also used as the accessible name in that case. */
	@Prop() tooltip?: string;

	/** ID of the `<form>` that owns the button, when it is outside the form (native `form` attribute). */
	@Prop() form?: string;

	@Prop({ reflect: true }) disabled = false;

	/** Shows the spinner and blocks interaction without disabling the button (focus is kept). */
	@Prop({ reflect: true }) loading = false;

	/** Explicit accessible name. Forwarded to the internal `<button>`. */
	@Prop({ attribute: 'aria-label' }) accessibleLabel?: string;

	private buttonEl?: HTMLButtonElement;

	/** Focuses the internal `<button>` (without a shadow root, `delegatesFocus` does not exist). */
	@Method()
	async setFocus(): Promise<void> {
		this.buttonEl?.focus();
	}

	private onClick = (event: MouseEvent) => {
		// `loading` also blocks the keyboard (Enter/Space), not just the pointer
		if (this.loading) {
			event.preventDefault();
			event.stopPropagation();
		}
	};

	private renderIcon() {
		return <i class={`${B}__icon ${this.icon}`} aria-hidden="true" />;
	}

	render() {
		const onlyIcon = !!this.icon && !this.text;

		return (
			<Host>
				<button
					ref={(el) => (this.buttonEl = el)}
					class={{
						[`${B}__native`]: true,
						[`${B}--${this.size}`]: true,
						[`${B}--${this.variant}`]: true,
						[`${B}--${this.color}`]: true,
						[`${B}--only-icon`]: onlyIcon,
						[`${B}--loading`]: this.loading,
					}}
					type={this.type}
					form={this.form}
					disabled={this.disabled}
					title={onlyIcon ? this.tooltip : undefined}
					aria-label={this.accessibleLabel || (onlyIcon ? this.tooltip : undefined)}
					aria-busy={this.loading ? 'true' : undefined}
					aria-disabled={this.loading ? 'true' : undefined}
					onClick={this.onClick}
				>
					<span class={`${B}__content`}>
						{this.icon && this.iconSide === 'left' && this.renderIcon()}
						{this.text && <span class={`${B}__label`}>{this.text}</span>}
						{this.icon && this.iconSide === 'right' && this.renderIcon()}
					</span>

					{this.loading && (
						<span class={`${B}__spinner`} aria-hidden="true">
							<span class={`${B}__dot`} />
							<span class={`${B}__dot`} />
						</span>
					)}
				</button>
			</Host>
		);
	}
}
