import { angularOutputTarget } from "@stencil/angular-output-target";
import { Config } from "@stencil/core";
import { reactOutputTarget } from "@stencil/react-output-target";
import { sass } from "@stencil/sass";
import { vueOutputTarget } from "@stencil/vue-output-target";
import { resolve } from "node:path";

/** Theme CSS and assets are built by @polygon/themes-css. */
const demoDir = resolve(__dirname, "demo");
const demoCopyTasks = [
  {
    src: resolve(__dirname, "../../node_modules/@polygon/themes-css/index.css"),
    dest: "index.css",
  },
  {
    src: resolve(__dirname, "../../node_modules/@polygon/themes-css/assets"),
    dest: "assets",
  },
  { src: resolve(demoDir, "assets/frameworks"), dest: "assets/frameworks" },
  { src: resolve(demoDir, "i18n"), dest: "i18n" },
];

export const config: Config = {
  namespace: "po-wc",
  srcIndexHtml: "demo/index.html",
  // Watch demo files outside srcDir so edits to srcIndexHtml trigger a rebuild.
  watchExternalDirs: [demoDir],
  // One lazy chunk per tag: whoever only uses po-wc-button does not download input or radio-group.
  // (Without this, Stencil grouped the 3 components into a single chunk.)
  bundles: [
    { components: ["po-wc-button"] },
    { components: ["po-wc-input"] },
    { components: ["po-wc-radio-group"] },
    { components: ["po-wc-segmented-control"] },
    { components: ["po-wc-switch"] },
    { components: ["po-wc-tab"] },
    { components: ["po-wc-tab-group"] },
    { components: ["po-wc-single-select-box"] },
  ],
  plugins: [
    sass({
      // Resolve shared theme SCSS modules from node_modules.
      includePaths: [resolve(__dirname, "../../node_modules")],
    }),
  ],
  outputTargets: [
    // Lazy loader: <script type="module" src=".../po-wc.esm.js"> or defineCustomElements() from /loader
    { type: "dist", esmLoaderPath: "../loader" },
    // One module per component, tree-shakable, for bundler users
    {
      type: "dist-custom-elements",
      customElementsExportBehavior: "auto-define-custom-elements",
      externalRuntime: false,
    },
    // Angular wrappers (standalone components) generated in packages/angular
    angularOutputTarget({
      outputType: "standalone",
      componentCorePackage: "@polygon/web-components",
      directivesProxyFile: "../angular/src/proxies.ts",
      customElementsDir: "dist/components",
      // ngModel / Reactive Forms
      valueAccessorConfigs: [
        {
          elementSelectors: [
            "po-wc-input",
            "po-wc-radio-group",
            "po-wc-segmented-control",
            "po-wc-single-select-box",
          ],
          event: "poChange",
          targetAttr: "value",
          type: "text",
        },
        {
          elementSelectors: ["po-wc-switch"],
          event: "poChange",
          targetAttr: "checked",
          type: "boolean",
        },
      ],
    }),
    // React and Vue wrappers generated in packages/react and packages/vue
    reactOutputTarget({
      outDir: "../react/src/",
    }),
    vueOutputTarget({
      componentCorePackage: "@polygon/web-components",
      proxiesFile: "../vue/src/components.ts",
      includeImportCustomElements: true,
      customElementsDir: "dist/components",
      // v-model
      componentModels: [
        {
          elements: [
            "po-wc-input",
            "po-wc-radio-group",
            "po-wc-segmented-control",
            "po-wc-tab-group",
            "po-wc-single-select-box",
          ],
          event: "poChange",
          targetAttr: "value",
        },
        {
          elements: ["po-wc-switch"],
          event: "poChange",
          targetAttr: "checked",
        },
      ],
    }),
    { type: "docs-json", file: "dist/docs.json" },
    { type: "docs-vscode", file: "dist/vscode-data.json" },
    // Demo site, served by the dev server on `npm start`
    { type: "www", serviceWorker: null, copy: demoCopyTasks },
  ],
  devServer: {
    openBrowser: false,
    reloadStrategy: "hmr",
  },
};
