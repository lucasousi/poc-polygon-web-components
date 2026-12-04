import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as sass from 'sass';

const pkgDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const themesDir = dirname(createRequire(import.meta.url).resolve('@polygon/themes/package.json'));
const cssOut = join(pkgDir, 'css');
const assetsOut = join(pkgDir, 'assets');

rmSync(cssOut, { recursive: true, force: true });
rmSync(assetsOut, { recursive: true, force: true });
mkdirSync(cssOut, { recursive: true });

const compile = (file) => sass.compile(join(themesDir, file), { style: 'compressed' }).css;

writeFileSync(join(cssOut, 'index.css'), compile('index.scss'));
writeFileSync(join(cssOut, 'po-light.css'), compile('po-light.scss'));
writeFileSync(join(cssOut, 'po-dark.css'), compile('po-dark.scss'));
writeFileSync(
	join(cssOut, 'base.css'),
	sass.compileString(
		`
		@use 'styles/fonts';
		@use 'styles/beaterial';
		`,
		{ loadPaths: [themesDir], style: 'compressed' }
	).css
);

cpSync(join(themesDir, 'assets/icons'), join(assetsOut, 'icons'), { recursive: true });

console.log('[themes-css] Generated index, light/dark themes, base CSS, and icon assets.');
