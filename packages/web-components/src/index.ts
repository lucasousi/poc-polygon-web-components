/**
 * JS entry point of @polygon/web-components (types + i18n API).
 * Components are registered by the loader (`/loader` or `dist/po-wc/po-wc.esm.js`)
 * or individually via `@polygon/web-components/components/<tag>.js`.
 */
export type * from './components';
export { getLocale, onLocaleChange, registerTranslations, SUPPORTED_LOCALES, t } from './i18n/i18n';
export type { Dictionary, SupportedLocale } from './i18n/i18n';
export type { Size } from './utils/types';
export type { ButtonColor, ButtonIconSide, ButtonType, ButtonVariant } from './components/po-wc-button/po-wc-button';
export type { PoWcInputChangeDetail, InputType } from './components/po-wc-input/po-wc-input';
export type {
	PoWcRadioGroupChangeDetail,
	RadioGroupItem,
	RadioGroupLayout,
} from './components/po-wc-radio-group/po-wc-radio-group';
export type {
	PoWcSegmentedControlChangeDetail,
	SegmentedControlItem,
} from './components/po-wc-segmented-control/po-wc-segmented-control';
export type { PoWcSwitchChangeDetail, SwitchLabelPosition } from './components/po-wc-switch/po-wc-switch';
export type { PoWcTabGroupChangeDetail } from './components/po-wc-tab-group/po-wc-tab-group';
export type {
	PoWcSingleSelectBoxChangeDetail,
	SingleSelectBoxItem,
} from './components/po-wc-single-select-box/po-wc-single-select-box';
