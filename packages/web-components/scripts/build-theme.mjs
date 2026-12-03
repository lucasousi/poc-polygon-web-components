/**
 * Generates the global CSS consumed by the web components from the SOURCE of @polygon/themes:
 *
 *   theme/po-wc-light.css  ← themes/po-light.scss (custom properties)
 *   theme/po-wc-dark.css   ← themes/po-dark.scss  (custom properties)
 *   theme/po-wc-base.css   ← fonts (Roboto/Poppins) + Beaterial (@font-face + classes icon-*) + anti-FOUC
 *   assets/icons/*         ← themes/assets/icons (referenced by ../assets/icons in po-wc-base.css)
 *
 * TODO: when @polygon/themes publishes compiled CSS (see TO DO in STENCIL-WEB-COMPONENTS.md),
 * this script will only copy the files from there.
 */
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as sass from 'sass';

const pkgDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const themesDir = dirname(createRequire(import.meta.url).resolve('@polygon/themes/package.json'));
const themeOut = join(pkgDir, 'theme');
const assetsOut = join(pkgDir, 'assets');

const TAGS = ['po-wc-button', 'po-wc-input', 'po-wc-radio-group', 'po-wc-segmented-control', 'po-wc-switch', 'po-wc-tab', 'po-wc-tab-group', 'po-wc-single-select-box'];

rmSync(themeOut, { recursive: true, force: true });
rmSync(assetsOut, { recursive: true, force: true });
mkdirSync(themeOut, { recursive: true });

const compile = (file) => sass.compile(join(themesDir, file), { style: 'compressed' }).css;

writeFileSync(join(themeOut, 'po-wc-light.css'), compile('po-light.scss'));
writeFileSync(join(themeOut, 'po-wc-dark.css'), compile('po-dark.scss'));

const base = sass.compileString(
	`
	@use 'styles/fonts';
	@use 'styles/beaterial';

	// Avoids the "jump" while the component chunk has not arrived yet
	${TAGS.join(':not(:defined),\n')}:not(:defined) {
		visibility: hidden;
	}
	`,
	{ loadPaths: [themesDir], style: 'compressed' }
).css;
writeFileSync(join(themeOut, 'po-wc-base.css'), base);

cpSync(join(themesDir, 'assets/icons'), join(assetsOut, 'icons'), { recursive: true });

console.log('[web-components] theme: po-wc-light.css, po-wc-dark.css, po-wc-base.css + assets/icons');
