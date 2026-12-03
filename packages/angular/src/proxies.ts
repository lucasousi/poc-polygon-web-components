/* tslint:disable */
/* auto-generated angular directive proxies */
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, EventEmitter, Output, NgZone } from '@angular/core';

import { ProxyCmp } from './angular-component-lib/utils';

import type { Components } from '@polygon/web-components/dist/components';

import { defineCustomElement as definePoWcButton } from '@polygon/web-components/dist/components/po-wc-button.js';
import { defineCustomElement as definePoWcInput } from '@polygon/web-components/dist/components/po-wc-input.js';
import { defineCustomElement as definePoWcRadioGroup } from '@polygon/web-components/dist/components/po-wc-radio-group.js';
import { defineCustomElement as definePoWcSegmentedControl } from '@polygon/web-components/dist/components/po-wc-segmented-control.js';
import { defineCustomElement as definePoWcSingleSelectBox } from '@polygon/web-components/dist/components/po-wc-single-select-box.js';
import { defineCustomElement as definePoWcSwitch } from '@polygon/web-components/dist/components/po-wc-switch.js';
import { defineCustomElement as definePoWcTab } from '@polygon/web-components/dist/components/po-wc-tab.js';
import { defineCustomElement as definePoWcTabGroup } from '@polygon/web-components/dist/components/po-wc-tab-group.js';
@ProxyCmp({
  defineCustomElementFn: definePoWcButton,
  inputs: ['accessibleLabel', 'color', 'disabled', 'form', 'icon', 'iconSide', 'loading', 'size', 'text', 'tooltip', 'type', 'variant'],
  methods: ['setFocus']
})
@Component({
  selector: 'po-wc-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['accessibleLabel', 'color', 'disabled', 'form', 'icon', 'iconSide', 'loading', 'size', 'text', 'tooltip', 'type', 'variant'],
})
export class PoWcButton {
  protected el: HTMLPoWcButtonElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface PoWcButton extends Components.PoWcButton {}


@ProxyCmp({
  defineCustomElementFn: definePoWcInput,
  inputs: ['accessibleLabel', 'autocomplete', 'clearable', 'disabled', 'icon', 'label', 'maxlength', 'minlength', 'name', 'pattern', 'placeholder', 'readonly', 'required', 'size', 'tag', 'type', 'value'],
  methods: ['setFocus', 'checkValidity', 'reportValidity']
})
@Component({
  selector: 'po-wc-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['accessibleLabel', 'autocomplete', 'clearable', 'disabled', 'icon', 'label', 'maxlength', 'minlength', 'name', 'pattern', 'placeholder', 'readonly', 'required', 'size', 'tag', 'type', 'value'],
  outputs: ['poInput', 'poChange', 'poBlur', 'poFocus'],
})
export class PoWcInput {
  protected el: HTMLPoWcInputElement;
  @Output() poInput = new EventEmitter<PoWcInputCustomEvent<IPoWcInputPoWcInputChangeDetail>>();
  @Output() poChange = new EventEmitter<PoWcInputCustomEvent<IPoWcInputPoWcInputChangeDetail>>();
  @Output() poBlur = new EventEmitter<PoWcInputCustomEvent<void>>();
  @Output() poFocus = new EventEmitter<PoWcInputCustomEvent<void>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { PoWcInputCustomEvent } from '@polygon/web-components/dist/components';
import type { PoWcInputChangeDetail as IPoWcInputPoWcInputChangeDetail } from '@polygon/web-components/dist/components';

export declare interface PoWcInput extends Components.PoWcInput {
  /**
   * Fired on every value change by the user.
   */
  poInput: EventEmitter<PoWcInputCustomEvent<IPoWcInputPoWcInputChangeDetail>>;
  /**
   * Fired when the user commits the change (blur / Enter) or clears the field.
   */
  poChange: EventEmitter<PoWcInputCustomEvent<IPoWcInputPoWcInputChangeDetail>>;

  poBlur: EventEmitter<PoWcInputCustomEvent<void>>;

  poFocus: EventEmitter<PoWcInputCustomEvent<void>>;
}


@ProxyCmp({
  defineCustomElementFn: definePoWcRadioGroup,
  inputs: ['accessibleLabel', 'disabled', 'items', 'label', 'layout', 'name', 'readonly', 'required', 'size', 'value'],
  methods: ['setFocus', 'checkValidity', 'reportValidity']
})
@Component({
  selector: 'po-wc-radio-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['accessibleLabel', 'disabled', 'items', 'label', 'layout', 'name', 'readonly', 'required', 'size', 'value'],
  outputs: ['poChange', 'poBlur'],
})
export class PoWcRadioGroup {
  protected el: HTMLPoWcRadioGroupElement;
  @Output() poChange = new EventEmitter<PoWcRadioGroupCustomEvent<IPoWcRadioGroupPoWcRadioGroupChangeDetail>>();
  @Output() poBlur = new EventEmitter<PoWcRadioGroupCustomEvent<void>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { PoWcRadioGroupCustomEvent } from '@polygon/web-components/dist/components';
import type { PoWcRadioGroupChangeDetail as IPoWcRadioGroupPoWcRadioGroupChangeDetail } from '@polygon/web-components/dist/components';

export declare interface PoWcRadioGroup extends Components.PoWcRadioGroup {
  /**
   * Fired when the user selects an item.
   */
  poChange: EventEmitter<PoWcRadioGroupCustomEvent<IPoWcRadioGroupPoWcRadioGroupChangeDetail>>;

  poBlur: EventEmitter<PoWcRadioGroupCustomEvent<void>>;
}


@ProxyCmp({
  defineCustomElementFn: definePoWcSegmentedControl,
  inputs: ['accessibleLabel', 'disabled', 'fill', 'items', 'label', 'name', 'readonly', 'size', 'value'],
  methods: ['setFocus']
})
@Component({
  selector: 'po-wc-segmented-control',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['accessibleLabel', 'disabled', 'fill', 'items', 'label', 'name', 'readonly', 'size', 'value'],
  outputs: ['poChange'],
})
export class PoWcSegmentedControl {
  protected el: HTMLPoWcSegmentedControlElement;
  @Output() poChange = new EventEmitter<PoWcSegmentedControlCustomEvent<IPoWcSegmentedControlPoWcSegmentedControlChangeDetail>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { PoWcSegmentedControlCustomEvent } from '@polygon/web-components/dist/components';
import type { PoWcSegmentedControlChangeDetail as IPoWcSegmentedControlPoWcSegmentedControlChangeDetail } from '@polygon/web-components/dist/components';

export declare interface PoWcSegmentedControl extends Components.PoWcSegmentedControl {
  /**
   * Fired when the user selects a segment.
   */
  poChange: EventEmitter<PoWcSegmentedControlCustomEvent<IPoWcSegmentedControlPoWcSegmentedControlChangeDetail>>;
}


@ProxyCmp({
  defineCustomElementFn: definePoWcSingleSelectBox,
  inputs: ['accessibleLabel', 'disabled', 'items', 'name', 'panelMinWidth', 'placeholder', 'readonly', 'size', 'value'],
  methods: ['setFocus']
})
@Component({
  selector: 'po-wc-single-select-box',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['accessibleLabel', 'disabled', 'items', 'name', 'panelMinWidth', 'placeholder', 'readonly', 'size', 'value'],
  outputs: ['poChange', 'poBlur'],
})
export class PoWcSingleSelectBox {
  protected el: HTMLPoWcSingleSelectBoxElement;
  @Output() poChange = new EventEmitter<PoWcSingleSelectBoxCustomEvent<IPoWcSingleSelectBoxPoWcSingleSelectBoxChangeDetail>>();
  @Output() poBlur = new EventEmitter<PoWcSingleSelectBoxCustomEvent<void>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { PoWcSingleSelectBoxCustomEvent } from '@polygon/web-components/dist/components';
import type { PoWcSingleSelectBoxChangeDetail as IPoWcSingleSelectBoxPoWcSingleSelectBoxChangeDetail } from '@polygon/web-components/dist/components';

export declare interface PoWcSingleSelectBox extends Components.PoWcSingleSelectBox {
  /**
   * Fired when the user picks an item.
   */
  poChange: EventEmitter<PoWcSingleSelectBoxCustomEvent<IPoWcSingleSelectBoxPoWcSingleSelectBoxChangeDetail>>;

  poBlur: EventEmitter<PoWcSingleSelectBoxCustomEvent<void>>;
}


@ProxyCmp({
  defineCustomElementFn: definePoWcSwitch,
  inputs: ['accessibleLabel', 'checked', 'disabled', 'distant', 'label', 'labelPosition', 'name', 'readonly', 'size', 'value'],
  methods: ['setFocus']
})
@Component({
  selector: 'po-wc-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['accessibleLabel', 'checked', 'disabled', 'distant', 'label', 'labelPosition', 'name', 'readonly', 'size', 'value'],
  outputs: ['poChange', 'poBlur'],
})
export class PoWcSwitch {
  protected el: HTMLPoWcSwitchElement;
  @Output() poChange = new EventEmitter<PoWcSwitchCustomEvent<IPoWcSwitchPoWcSwitchChangeDetail>>();
  @Output() poBlur = new EventEmitter<PoWcSwitchCustomEvent<void>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { PoWcSwitchCustomEvent } from '@polygon/web-components/dist/components';
import type { PoWcSwitchChangeDetail as IPoWcSwitchPoWcSwitchChangeDetail } from '@polygon/web-components/dist/components';

export declare interface PoWcSwitch extends Components.PoWcSwitch {
  /**
   * Fired when the user toggles the switch.
   */
  poChange: EventEmitter<PoWcSwitchCustomEvent<IPoWcSwitchPoWcSwitchChangeDetail>>;

  poBlur: EventEmitter<PoWcSwitchCustomEvent<void>>;
}


@ProxyCmp({
  defineCustomElementFn: definePoWcTab,
  inputs: ['disabled', 'icon', 'keepInDom', 'label', 'required', 'selected', 'tabId']
})
@Component({
  selector: 'po-wc-tab',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['disabled', 'icon', 'keepInDom', { name: 'label', required: true }, 'required', 'selected', { name: 'tabId', required: true }],
})
export class PoWcTab {
  protected el: HTMLPoWcTabElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface PoWcTab extends Components.PoWcTab {}


@ProxyCmp({
  defineCustomElementFn: definePoWcTabGroup,
  inputs: ['value']
})
@Component({
  selector: 'po-wc-tab-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['value'],
  outputs: ['poChange'],
})
export class PoWcTabGroup {
  protected el: HTMLPoWcTabGroupElement;
  @Output() poChange = new EventEmitter<PoWcTabGroupCustomEvent<IPoWcTabGroupPoWcTabGroupChangeDetail>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { PoWcTabGroupCustomEvent } from '@polygon/web-components/dist/components';
import type { PoWcTabGroupChangeDetail as IPoWcTabGroupPoWcTabGroupChangeDetail } from '@polygon/web-components/dist/components';

export declare interface PoWcTabGroup extends Components.PoWcTabGroup {

  poChange: EventEmitter<PoWcTabGroupCustomEvent<IPoWcTabGroupPoWcTabGroupChangeDetail>>;
}


