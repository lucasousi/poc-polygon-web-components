import { Component, Host, Prop, h } from '@stencil/core';

/**
 * Tab of `po-wc-tab-group`. Equivalent to `po-tab` from @polygon/components.
 * The header data (label, icon...) is read by the group; the content goes in the slot.
 */
@Component({
	tag: 'po-wc-tab',
	styleUrl: 'po-wc-tab.scss',
	scoped: true,
})
export class PoWcTab {
	/** Tab identifier (used in the group's `value`). */
	@Prop({ reflect: true, attribute: 'tab-id' }) tabId!: string;

	@Prop({ reflect: true }) label!: string;

	/** Icon class (e.g. `icon-tune`). */
	@Prop({ reflect: true }) icon?: string;

	@Prop({ reflect: true }) disabled = false;

	@Prop({ reflect: true }) required = false;

	/** Keeps the content in the DOM when the tab is not selected. */
	@Prop({ attribute: 'keep-in-dom' }) keepInDom = false;

	/** Controlled by the group. */
	@Prop({ mutable: true, reflect: true }) selected = false;

	render() {
		return (
			<Host role="tabpanel" hidden={!this.selected}>
				{(this.selected || this.keepInDom) && <slot />}
			</Host>
		);
	}
}
