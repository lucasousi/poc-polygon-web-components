/* eslint-disable */
/* tslint:disable */
/* auto-generated vue proxies */
import { defineContainer, type StencilVueComponent } from '@stencil/vue-output-target/runtime';

import type { JSX } from '@polygon/web-components/dist/components';

import { defineCustomElement as definePoWcButton } from '@polygon/web-components/dist/components/po-wc-button.js';
import { defineCustomElement as definePoWcInput } from '@polygon/web-components/dist/components/po-wc-input.js';
import { defineCustomElement as definePoWcRadioGroup } from '@polygon/web-components/dist/components/po-wc-radio-group.js';
import { defineCustomElement as definePoWcSegmentedControl } from '@polygon/web-components/dist/components/po-wc-segmented-control.js';
import { defineCustomElement as definePoWcSingleSelectBox } from '@polygon/web-components/dist/components/po-wc-single-select-box.js';
import { defineCustomElement as definePoWcSwitch } from '@polygon/web-components/dist/components/po-wc-switch.js';
import { defineCustomElement as definePoWcTab } from '@polygon/web-components/dist/components/po-wc-tab.js';
import { defineCustomElement as definePoWcTabGroup } from '@polygon/web-components/dist/components/po-wc-tab-group.js';



export const PoWcButton: StencilVueComponent<JSX.PoWcButton> = /*@__PURE__*/ defineContainer<JSX.PoWcButton>('po-wc-button', definePoWcButton, [
  'text',
  'type',
  'variant',
  'color',
  'size',
  'icon',
  'iconSide',
  'tooltip',
  'form',
  'disabled',
  'loading',
  'accessibleLabel'
]);


export const PoWcInput: StencilVueComponent<JSX.PoWcInput, JSX.PoWcInput["value"]> = /*@__PURE__*/ defineContainer<JSX.PoWcInput, JSX.PoWcInput["value"]>('po-wc-input', definePoWcInput, [
  'name',
  'value',
  'type',
  'label',
  'placeholder',
  'size',
  'icon',
  'tag',
  'clearable',
  'autocomplete',
  'maxlength',
  'minlength',
  'pattern',
  'disabled',
  'readonly',
  'required',
  'accessibleLabel',
  'poInput',
  'poChange',
  'poBlur',
  'poFocus'
], [
  'poInput',
  'poChange',
  'poBlur',
  'poFocus'
],
'value', 'poChange', undefined);


export const PoWcRadioGroup: StencilVueComponent<JSX.PoWcRadioGroup, JSX.PoWcRadioGroup["value"]> = /*@__PURE__*/ defineContainer<JSX.PoWcRadioGroup, JSX.PoWcRadioGroup["value"]>('po-wc-radio-group', definePoWcRadioGroup, [
  'name',
  'value',
  'items',
  'label',
  'size',
  'layout',
  'disabled',
  'readonly',
  'required',
  'accessibleLabel',
  'poChange',
  'poBlur'
], [
  'poChange',
  'poBlur'
],
'value', 'poChange', undefined);


export const PoWcSegmentedControl: StencilVueComponent<JSX.PoWcSegmentedControl, JSX.PoWcSegmentedControl["value"]> = /*@__PURE__*/ defineContainer<JSX.PoWcSegmentedControl, JSX.PoWcSegmentedControl["value"]>('po-wc-segmented-control', definePoWcSegmentedControl, [
  'name',
  'value',
  'items',
  'label',
  'size',
  'disabled',
  'readonly',
  'fill',
  'accessibleLabel',
  'poChange'
], [
  'poChange'
],
'value', 'poChange', undefined);


export const PoWcSingleSelectBox: StencilVueComponent<JSX.PoWcSingleSelectBox, JSX.PoWcSingleSelectBox["value"]> = /*@__PURE__*/ defineContainer<JSX.PoWcSingleSelectBox, JSX.PoWcSingleSelectBox["value"]>('po-wc-single-select-box', definePoWcSingleSelectBox, [
  'name',
  'value',
  'items',
  'placeholder',
  'size',
  'disabled',
  'readonly',
  'accessibleLabel',
  'panelMinWidth',
  'poChange',
  'poBlur'
], [
  'poChange',
  'poBlur'
],
'value', 'poChange', undefined);


export const PoWcSwitch: StencilVueComponent<JSX.PoWcSwitch, JSX.PoWcSwitch["checked"]> = /*@__PURE__*/ defineContainer<JSX.PoWcSwitch, JSX.PoWcSwitch["checked"]>('po-wc-switch', definePoWcSwitch, [
  'checked',
  'name',
  'value',
  'label',
  'labelPosition',
  'distant',
  'size',
  'disabled',
  'readonly',
  'accessibleLabel',
  'poChange',
  'poBlur'
], [
  'poChange',
  'poBlur'
],
'checked', 'poChange', undefined);


export const PoWcTab: StencilVueComponent<JSX.PoWcTab> = /*@__PURE__*/ defineContainer<JSX.PoWcTab>('po-wc-tab', definePoWcTab, [
  'tabId',
  'label',
  'icon',
  'disabled',
  'required',
  'keepInDom',
  'selected'
]);


export const PoWcTabGroup: StencilVueComponent<JSX.PoWcTabGroup, JSX.PoWcTabGroup["value"]> = /*@__PURE__*/ defineContainer<JSX.PoWcTabGroup, JSX.PoWcTabGroup["value"]>('po-wc-tab-group', definePoWcTabGroup, [
  'value',
  'poChange'
], [
  'poChange'
],
'value', 'poChange', undefined);


