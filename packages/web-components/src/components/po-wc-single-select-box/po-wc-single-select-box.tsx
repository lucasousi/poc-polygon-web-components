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
	Watch,
	h,
} from '@stencil/core';
import { createId, Size } from '../../utils/types';

export interface SingleSelectBoxItem {
	/** Value sent in FormData. */
	value: string;
	/** Displayed text (already translated by the host). */
	label: string;
	/** Optional second line in the panel. */
	description?: string;
	disabled?: boolean;
}

export interface PoWcSingleSelectBoxChangeDetail {
	value: string | undefined;
}

const B = 'po-wc-single-select-box';

/**
 * Polygon select box (simplified version). Equivalent to `po-single-select` from @polygon/components.
 *
 * Intentional differences from the Angular component:
 * - single selection only; no filter, async/load more, drill down, multi-select, adornments or actions;
 * - `items` are `{ value, label, description?, disabled? }` (no `valueKey`/`labelKey`);
 * - simple panel below the field, with no position flipping or tooltips.
 */
@Component({
	tag: 'po-wc-single-select-box',
	styleUrl: 'po-wc-single-select-box.scss',
	scoped: true,
	formAssociated: true,
})
export class PoWcSingleSelectBox {
	@Element() el!: HTMLElement;
	@AttachInternals() internals!: ElementInternals;

	// #region Public contract
	/** Field name in the `<form>`'s FormData. */
	@Prop() name?: string;

	/** Value of the selected item. */
	@Prop({ mutable: true, reflect: true }) value?: string;

	/** Options. Complex data: property only (`el.items = [...]`). */
	@Prop() items: SingleSelectBoxItem[] = [];

	@Prop() placeholder?: string;

	@Prop() size: Size = 'regular';

	@Prop({ reflect: true }) disabled = false;

	@Prop({ reflect: true }) readonly = false;

	/** Accessible name of the field. */
	@Prop({ attribute: 'aria-label' }) accessibleLabel?: string;

	/** Minimum panel width (e.g. `12rem`). Defaults to the field's width. */
	@Prop({ attribute: 'panel-min-width' }) panelMinWidth?: string;
	// #endregion

	/** Fired when the user picks an item. */
	@Event({ eventName: 'poChange', bubbles: true, composed: true })
	poChange!: EventEmitter<PoWcSingleSelectBoxChangeDetail>;

	@Event({ eventName: 'poBlur', bubbles: true, composed: true }) poBlur!: EventEmitter<void>;

	@State() private open = false;
	@State() private activeIndex = -1;
	@State() private disabledByForm = false;

	private defaultValue?: string;
	private readonly listId = createId(`${B}-list`);
	private triggerEl?: HTMLButtonElement;

	componentWillLoad() {
		this.defaultValue = this.value;
	}

	componentDidRender() {
		this.internals.setFormValue(this.value ?? null);
	}

	@Watch('items')
	onItemsChange() {
		this.activeIndex = this.open ? this.selectedIndex : -1;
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

	@Method()
	async setFocus(): Promise<void> {
		this.triggerEl?.focus();
	}

	@Listen('click', { target: 'document' })
	onDocumentClick(event: MouseEvent) {
		if (this.open && !event.composedPath().includes(this.el)) {
			this.close();
		}
	}

	private get isDisabled(): boolean {
		return this.disabled || this.disabledByForm;
	}

	private get selectedIndex(): number {
		return this.items.findIndex((item) => item.value === this.value);
	}

	private get selectedItem(): SingleSelectBoxItem | undefined {
		return this.items[this.selectedIndex];
	}

	private openPanel() {
		if (this.isDisabled || this.readonly || this.open) {
			return;
		}

		this.open = true;
		this.activeIndex = this.selectedIndex >= 0 ? this.selectedIndex : this.nextEnabled(-1, 1);
	}

	private close() {
		this.open = false;
		this.activeIndex = -1;
	}

	/** Next enabled index from `from` in direction `step`, without wrapping around. */
	private nextEnabled(from: number, step: 1 | -1): number {
		for (let i = from + step; i >= 0 && i < this.items.length; i += step) {
			if (!this.items[i].disabled) {
				return i;
			}
		}

		return from >= 0 && from < this.items.length ? from : -1;
	}

	private select(item: SingleSelectBoxItem) {
		if (item.disabled) {
			return;
		}

		const changed = item.value !== this.value;

		this.value = item.value;
		this.close();
		this.triggerEl?.focus();

		if (changed) {
			this.poChange.emit({ value: this.value });
		}
	}

	private onKeyDown = (event: KeyboardEvent) => {
		switch (event.key) {
			case 'ArrowDown':
			case 'ArrowUp': {
				event.preventDefault();

				if (!this.open) {
					this.openPanel();
					break;
				}

				this.activeIndex = this.nextEnabled(this.activeIndex, event.key === 'ArrowDown' ? 1 : -1);
				break;
			}
			case 'Home':
			case 'End':
				if (this.open) {
					event.preventDefault();
					this.activeIndex = event.key === 'Home' ? this.nextEnabled(-1, 1) : this.nextEnabled(this.items.length, -1);
				}
				break;
			case 'Enter':
			case ' ': {
				event.preventDefault();

				if (!this.open) {
					this.openPanel();
				} else if (this.items[this.activeIndex]) {
					this.select(this.items[this.activeIndex]);
				}
				break;
			}
			case 'Escape':
				if (this.open) {
					event.preventDefault();
					this.close();
				}
				break;
			case 'Tab':
				this.close();
				break;
		}
	};

	render() {
		const disabled = this.isDisabled;
		const selected = this.selectedItem;

		return (
			<Host>
				<div
					class={{
						[B]: true,
						[`${B}--${this.size}`]: true,
						[`${B}--open`]: this.open,
						[`${B}--disabled`]: disabled,
						[`${B}--readonly`]: this.readonly,
					}}
				>
					<button
						ref={(el) => (this.triggerEl = el)}
						type="button"
						class={`${B}__trigger`}
						role="combobox"
						aria-haspopup="listbox"
						aria-expanded={this.open ? 'true' : 'false'}
						aria-controls={this.listId}
						aria-label={this.accessibleLabel || undefined}
						aria-readonly={this.readonly ? 'true' : undefined}
						disabled={disabled}
						onClick={() => (this.open ? this.close() : this.openPanel())}
						onKeyDown={this.onKeyDown}
						onBlur={() => this.poBlur.emit()}
					>
						<span class={{ [`${B}__value`]: true, [`${B}__value--placeholder`]: !selected }}>
							{selected ? selected.label : (this.placeholder ?? '')}
						</span>
						{!this.readonly && <i class={`${B}__arrow icon-expand_more`} aria-hidden="true" />}
					</button>

					{this.open && (
						<ul
							id={this.listId}
							class={`${B}__panel`}
							role="listbox"
							style={this.panelMinWidth ? { minWidth: this.panelMinWidth } : undefined}
						>
							{this.items.map((item, index) => (
								<li
									role="option"
									aria-selected={item.value === this.value ? 'true' : 'false'}
									aria-disabled={item.disabled ? 'true' : undefined}
									class={{
										[`${B}__item`]: true,
										[`${B}__item--selected`]: item.value === this.value,
										[`${B}__item--active`]: index === this.activeIndex,
										[`${B}__item--disabled`]: !!item.disabled,
									}}
									// mousedown prevents the trigger from losing focus before the click
									onMouseDown={(e) => e.preventDefault()}
									onMouseEnter={() => !item.disabled && (this.activeIndex = index)}
									onClick={() => this.select(item)}
								>
									<span class={`${B}__item-label`}>{item.label}</span>
									{item.description && <span class={`${B}__item-description`}>{item.description}</span>}
								</li>
							))}
						</ul>
					)}
				</div>
			</Host>
		);
	}
}
