import { Component, Element, Event, EventEmitter, Prop, State, Watch, h } from '@stencil/core';

export interface PoWcTabGroupChangeDetail {
	value: string;
}

interface TabEl extends HTMLElement {
	tabId: string;
	label: string;
	icon?: string;
	disabled: boolean;
	required: boolean;
	selected: boolean;
}

const B = 'po-wc-tab-group';

/**
 * Polygon tab group. Equivalent to `po-tab-group` from @polygon/components.
 *
 * Intentional differences from the Angular component:
 * - tabs are `<po-wc-tab>` children; `selectedTabId` becomes `value`; `tabSelected` becomes `poChange`;
 * - no "More options" overflow, hiding/adding tabs, `hidable` or `persistFragment`.
 */
@Component({
	tag: 'po-wc-tab-group',
	styleUrl: 'po-wc-tab-group.scss',
	scoped: true,
})
export class PoWcTabGroup {
	@Element() el!: HTMLElement;

	/** `tab-id` of the selected tab. With no value, selects the first enabled tab. */
	@Prop({ mutable: true, reflect: true }) value?: string;

	@Event({ eventName: 'poChange', bubbles: true, composed: true }) poChange!: EventEmitter<PoWcTabGroupChangeDetail>;

	@State() private tabs: TabEl[] = [];

	private observer?: MutationObserver;

	@Watch('value')
	onValueChange(): void {
		this.sync();
	}

	componentWillLoad(): void {
		this.sync();
	}

	connectedCallback(): void {
		this.observer = new MutationObserver(() => this.sync());
		this.observer.observe(this.el, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: ['label', 'icon', 'disabled', 'required', 'tab-id'],
		});
	}

	disconnectedCallback(): void {
		this.observer?.disconnect();
	}

	private sync(): void {
		const tabs = Array.from(this.el.querySelectorAll<TabEl>('po-wc-tab')).filter(
			(tab) => tab.closest('po-wc-tab-group') === this.el,
		);
		const current = tabs.find((tab) => tab.tabId === this.value && !tab.disabled);
		const selected = current ?? tabs.find((tab) => !tab.disabled);

		tabs.forEach((tab) => (tab.selected = tab === selected));

		if (selected && selected.tabId !== this.value) {
			this.value = selected.tabId;
		}

		this.tabs = tabs;
	}

	private select(tab: TabEl): void {
		if (tab.disabled || tab.tabId === this.value) {
			return;
		}

		this.value = tab.tabId;
		this.poChange.emit({ value: tab.tabId });
	}

	private onKeyDown(event: KeyboardEvent): void {
		const enabled = this.tabs.filter((tab) => !tab.disabled);
		const index = enabled.findIndex((tab) => tab.tabId === this.value);
		let next: number | undefined;

		if (event.key === 'ArrowRight') next = index + 1;
		if (event.key === 'ArrowLeft') next = index - 1;
		if (event.key === 'Home') next = 0;
		if (event.key === 'End') next = enabled.length - 1;
		if (next === undefined || !enabled.length) {
			return;
		}

		event.preventDefault();
		const tab = enabled[(next + enabled.length) % enabled.length];

		this.select(tab);
		this.el.querySelector<HTMLElement>(`[data-tab-id="${tab.tabId}"]`)?.focus();
	}

	render() {
		return (
			<div>
				<div class={`${B}__header`} role="tablist" onKeyDown={(e) => this.onKeyDown(e)}>
					{this.tabs.map((tab) => {
						const selected = tab.tabId === this.value;

						return (
							<button
								type="button"
								role="tab"
								class={`${B}__item`}
								data-tab-id={tab.tabId}
								aria-selected={selected ? 'true' : 'false'}
								tabindex={selected ? 0 : -1}
								disabled={tab.disabled}
								onClick={() => this.select(tab)}
							>
								{tab.icon && <span class={tab.icon} aria-hidden="true" />}
								<span class={`${B}__label`}>{tab.label}</span>
								{tab.required && (
									<span class={`${B}__required`} aria-hidden="true">
										*
									</span>
								)}
							</button>
						);
					})}
				</div>
				<slot />
			</div>
		);
	}
}
