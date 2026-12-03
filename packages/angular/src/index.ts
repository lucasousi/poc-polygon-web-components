import { BooleanValueAccessor } from './boolean-value-accessor';
import { TextValueAccessor } from './text-value-accessor';

export * from './proxies';
export { BooleanValueAccessor, TextValueAccessor };

/** Add next to the components to use them with ngModel, formControl and formControlName. */
export const PO_WC_VALUE_ACCESSORS = [TextValueAccessor, BooleanValueAccessor] as const;
