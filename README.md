# poc-polygon-web-components

An npm workspaces monorepo for Polygon Web Components and their framework wrappers.

| Package                   | Name                              | Role                                                               |
| ------------------------- | --------------------------------- | ------------------------------------------------------------------ |
| `packages/themes-css`     | `@polygon/themes-css`             | Builds the shared theme CSS and icon assets from `@polygon/themes` |
| `packages/web-components` | `@polygon/web-components`         | Stencil components, loader, and localized demo/docs                |
| `packages/angular`        | `@polygon/web-components-angular` | Angular standalone wrappers (published as `.ts` source)            |
| `packages/react`          | `@polygon/web-components-react`   | React wrappers (compiled with `tsc`)                               |
| `packages/vue`            | `@polygon/web-components-vue`     | Vue wrappers (compiled with `tsc`)                                 |

`@polygon/themes` is an existing published package, not part of this repository. It is used at build time for component SCSS and by `@polygon/themes-css`, which compiles the unified `index.css` and copies the icon assets. The compiled CSS and assets are provided by `@polygon/themes-css`; they are not generated into the Web Components package's `dist/`.

The Stencil build generates wrapper sources and component declarations: `packages/angular/src/proxies.ts`, `packages/react/src/components.ts`, `packages/vue/src/components.ts`, and `packages/web-components/src/components.d.ts`. Do not edit these generated files directly.

## Development

```sh
npm install
npm start                 # Demo and docs at http://localhost:3333
npm run build              # Clean outputs, build the core, then build React and Vue wrappers
npm run build:core         # Build the Web Components package
npm run build:wrappers     # Build the React and Vue wrappers
```

## Formatting

This repository uses [Biome](https://biomejs.dev/) to format supported source and documentation files, including JavaScript/TypeScript, HTML, CSS/SCSS, JSON/JSONC, and Markdown.

```sh
npm run format             # Format supported files
npm run format:check       # Check formatting without writing changes
```

`biome.jsonc` excludes `dist/`, build output directories, and Stencil-generated wrapper/type files from formatting.
