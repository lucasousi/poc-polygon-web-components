/** Size common to all components (equivalent to SizeEnum from @polygon/components, without the `size-` prefix). */
export type Size = 'small' | 'regular' | 'large';

/** ValidityState keys that can be forwarded to `ElementInternals.setValidity`. */
export const VALIDITY_FLAGS = [
	'badInput',
	'customError',
	'patternMismatch',
	'rangeOverflow',
	'rangeUnderflow',
	'stepMismatch',
	'tooLong',
	'tooShort',
	'typeMismatch',
	'valueMissing',
] as const;

/** Copies the active flags of a ValidityState (which is not serializable) into a plain object. */
export function toValidityFlags(validity: ValidityState): ValidityStateFlags {
	const flags: ValidityStateFlags = {};

	for (const flag of VALIDITY_FLAGS) {
		if (validity[flag]) {
			flags[flag] = true;
		}
	}

	return flags;
}

/**
 * ID of a `<form>` that does not exist. Internal native controls that must NOT participate in the host's form
 * (e.g. the radios of po-wc-radio-group, whose `name` is internal) point to it and end up with no form owner.
 * Needed because, with `scoped`, the internal elements are in the light DOM, inside the host's <form>.
 */
export const DETACHED_FORM_ID = 'po-wc-detached-form';

let uid = 0;

/** Unique IDs per instance (labels, aria-labelledby, aria-describedby). */
export function createId(prefix: string): string {
	return `${prefix}-${uid++}`;
}
