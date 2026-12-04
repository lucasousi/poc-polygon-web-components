import { cpSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as sass from 'sass';

const pkgDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const themesDir = dirname(createRequire(import.meta.url).resolve('@polygon/themes/package.json'));
const legacyCssDir = join(pkgDir, 'css');
const cssOut = join(pkgDir, 'index.css');
const assetsOut = join(pkgDir, 'assets');

rmSync(legacyCssDir, { recursive: true, force: true });
rmSync(assetsOut, { recursive: true, force: true });
rmSync(cssOut, { force: true });

const compile = (file) => sass.compile(join(themesDir, file), { style: 'compressed' }).css;
const themeTokens = (file) => {
	const match = compile(file).match(/^:root\{([^}]*)\}$/);
	if (!match) throw new Error(`Expected ${file} to compile to a single :root rule.`);
	return match[1];
};

const lightTokens = themeTokens('po-light.scss');
const darkTokens = themeTokens('po-dark.scss');
const themes = [
	`:root,[data-theme='light']{color-scheme:light;${lightTokens}}`,
	`[data-theme='dark']{color-scheme:dark;${darkTokens}}`,
	`@media (prefers-color-scheme: dark){:root:not([data-theme]){color-scheme:dark;${darkTokens}}}`,
].join('\n');

const globalStyles = compile('index.scss').replaceAll('../assets/', './assets/');
writeFileSync(cssOut, `${globalStyles}\n${themes}\n`);

cpSync(join(themesDir, 'assets/icons'), join(assetsOut, 'icons'), { recursive: true });

console.log('[themes-css] Generated unified index.css and icon assets.');
