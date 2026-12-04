# @polygon/web-components (Stencil)

> Status: **proposta / POC** · 2026-11-30
>
> Reimplementar componentes pontuais de `@polygon/components` como **Web Components agnósticos de framework** usando **[Stencil](https://stenciljs.com/)**, num package novo e isolado, **sem alterar as libs existentes**.
>
> Documento irmão de [NG-WEB-COMPONENTS.md](NG-WEB-COMPONENTS.md) (abordagem com `@angular/elements`). O **escopo** e o **contrato público** são os mesmos nos dois, para que a comparação seja justa (ver [seção 10](#10-comparação-com-a-abordagem-angularelements)).

---

## 1. Objetivo

O objetivo é o mesmo da POC com `@angular/elements`: entregar componentes Polygon que qualquer aplicação (React, Vue, Angular de outra versão, HTML puro, legado) consiga usar com uma tag HTML, **sem configurar nada**:

```html
<link rel="stylesheet" href="https://cdn.../@polygon/themes-css/index.css" />
<script type="module" src="https://cdn.../@polygon/web-components/po-wc/po-wc.esm.js"></script>

<form>
  <po-wc-input name="email" label="E-mail" required></po-wc-input>
  <po-wc-switch name="newsletter" label="Receber novidades" checked></po-wc-switch>
  <po-wc-button type="submit" text="Enviar"></po-wc-button>
</form>
```

Há um objetivo a mais: **integrar com Angular Forms como um input nativo** (`formControlName`, `ngModel`), sem que o componente implemente `ControlValueAccessor`. Essa integração vem de uma **lib adaptadora gerada** pelo Stencil (ver [seção 7.2](#72-angular-forms-value-accessors-gerados)).

## 2. Decisões propostas

| Tema                   | Proposta                                                                                                                                                                                                   |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tecnologia             | **Stencil 4.x** (compilador próprio, JSX + decorators, sem runtime de framework)                                                                                                                           |
| Package                | `@polygon/web-components` (novo projeto em `src/projects/web-components`, **fora** do `angular.json`)                                                                                                      |
| Lib adaptadora Angular | `@polygon/web-components-angular` (gerada via `@stencil/angular-output-target`, empacotada com ng-packagr)                                                                                                 |
| Prefixo de tag         | `po-wc-`, igual à proposta NG, para não colidir com `po-*` do `@polygon/components`                                                                                                                        |
| Consumidores           | Qualquer app. Angular, React e Vue com bindings gerados; os demais usam a tag direto                                                                                                                       |
| Reuso                  | **Reescrita** dos componentes. Reaproveita SCSS (`@polygon/themes`), dicionários de i18n e o desenho de UX/ARIA, mas não código TS/template                                                                |
| Carregamento           | **Lazy nativo do Stencil** (output `dist`): `po-wc.esm.js` registra todas as tags e cada uma baixa sua implementação ao aparecer                                                                           |
| CSS                    | **`scoped: true`** (encapsulamento emulado, sem shadow root) como padrão. Shadow DOM fica como opção **por componente**, quando houver motivo (ver [seção 6](#6-css-tema-e-encapsulamento))                |
| Classes internas       | Prefixadas por componente (`po-wc-switch__track`, `po-wc-switch--small`). **Não são API pública**                                                                                                          |
| CSS global             | `@polygon/themes-css`: `index.css` inclui estilos globais, fontes, ícones e ambos os temas; segue `prefers-color-scheme` sem `data-theme`. Dentro da shell Polygon, os estilos já vêm de `@polygon/themes` |
| Formulários            | **Form-associated** (`formAssociated: true` + `@AttachInternals()`) + value accessors **gerados** para Angular                                                                                             |
| i18n                   | Dicionários embutidos por locale em `@stencil/store`; idioma via atributo `lang` (igual à proposta NG)                                                                                                     |
| Eventos                | Prefixados (`poChange`, `poInput`, `poBlur`) para não colidir com eventos nativos (ver [seção 3.1](#31-contrato-público-proposta))                                                                         |
| Isolamento do repo     | Nada muda em `core`, `components`, `themes` etc. Entra um projeto novo, scripts novos e a lib adaptadora                                                                                                   |

## 3. Escopo inicial

Mesmo escopo da POC NG:

| Tag                        | Componente de referência    | Observação                                                                                     |
| -------------------------- | --------------------------- | ---------------------------------------------------------------------------------------------- |
| `po-wc-button`             | `ButtonComponent`           | `type="submit"` / `"reset"` acionam o form via `ElementInternals`                              |
| `po-wc-switch`             | `SwitchComponent`           | Ver exemplo na [seção 3.2](#32-exemplo-po-wc-switch-em-stencil)                                |
| `po-wc-checkbox`           | `CheckboxComponent`         |                                                                                                |
| `po-wc-radio-button-group` | `RadioButtonGroupComponent` | O grupo é a unidade de formulário                                                              |
| `po-wc-input`              | `InputComponent` (base)     | Só o input base. A máscara (`ngx-mask`) **não** vem junto e precisa de alternativa sem Angular |

### 3.1 Contrato público (proposta)

Os atributos e propriedades são os mesmos da [proposta NG, seção 3.1](NG-WEB-COMPONENTS.md#31-contrato-público-proposta). A diferença está nos **eventos**:

| Tag                              | Eventos                                                     |
| -------------------------------- | ----------------------------------------------------------- |
| `po-wc-switch`, `po-wc-checkbox` | `poChange` → `{ checked, value }`, `poBlur`                 |
| `po-wc-radio-button-group`       | `poChange` → `{ value }`, `poBlur`                          |
| `po-wc-input`                    | `poInput` → `{ value }`, `poChange` → `{ value }`, `poBlur` |
| `po-wc-button`                   | `click` (nativo)                                            |

> **Por que prefixar?** Com `scoped` não há shadow root, então os eventos nativos dos elementos internos (`change` e `input` do `<input>`, `click` do `<button>`) **borbulham normalmente** até o host e além. Um `CustomEvent('change')` próprio conviveria com o `change` nativo do `<input>` interno: quem escuta receberia o evento duplicado, um deles com `event.detail` indefinido. O prefixo elimina a ambiguidade e é o padrão do Ionic (`ionChange`) e do Shoelace (`sl-change`). Os bindings gerados (Angular/React/Vue) expõem os eventos com o nome certo de cada framework.
>
> **Decisão a alinhar com a proposta NG**: o contrato precisa ser o mesmo nas duas POCs, ou a comparação deixa de ser justa.

Regras gerais:

- **Atributos booleanos**: presença = `true`. ⚠️ O Stencil converte a string `"false"` em `false` (`<po-wc-switch disabled="false">` fica habilitado), o que é **diferente do HTML nativo**. Documentar esse comportamento.
- **Dados complexos** (`items` do radio group) entram **só por propriedade** (`el.items = [...]`), igual à proposta NG.
- **Eventos**: `bubbles: true, composed: true`, payload em `event.detail`.

### 3.2 Exemplo: `po-wc-switch` em Stencil

> Exemplo ilustrativo, que ainda precisa ser validado no spike. Ele espelha o comportamento do `SwitchComponent` atual ([switch.component.ts](projects/components/src/components/switch/switch.component.ts)): role `switch`, `aria-checked`, lock quando desabilitado, check quando ativo, label com `aria-labelledby`.

```tsx
// src/projects/web-components/src/components/switch/po-wc-switch.tsx
import {
	AttachInternals,
	Component,
	Element,
	Event,
	EventEmitter,
	Host,
	Method,
	Prop,
	State,
	Watch,
	h,
} from '@stencil/core';
import { i18n } from '../../i18n/i18n-store';

export interface PoWcSwitchChangeDetail {
	checked: boolean;
	value: string;
}

let nextId = 0;

@Component({
	tag: 'po-wc-switch',
	styleUrl: 'po-wc-switch.scss', // reaproveita o SCSS do po-switch, com classes prefixadas (ver seção 6)
	scoped: true, // sem shadow root: classes globais (icon-*, line-clamp) e ARIA entre elementos funcionam
	formAssociated: true, // ElementInternals não depende de shadow root
})
export class PoWcSwitch {
	@Element() el!: HTMLElement;
	@AttachInternals() internals!: ElementInternals;

	/** Sem shadow root não existe delegatesFocus: o foco é repassado à mão para o botão interno. */
	private trackEl?: HTMLButtonElement;

	// #region Contrato público: cada @Prop vira propriedade + atributo dash-case
	@Prop() name?: string;
	@Prop() value = 'on'; // mesmo default do <input type="checkbox"> nativo
	@Prop({ mutable: true, reflect: true }) checked = false;
	@Prop() label?: string;
	@Prop() size: 'small' | 'regular' = 'regular';
	@Prop() labelPosition: 'left' | 'right' = 'right';
	@Prop() distant = false;
	@Prop() disabled = false;
	@Prop() readonly = false;
	@Prop() required = false;
	// #endregion

	@Event({ eventName: 'poChange', bubbles: true, composed: true }) poChange!: EventEmitter<PoWcSwitchChangeDetail>;
	@Event({ eventName: 'poBlur', bubbles: true, composed: true }) poBlur!: EventEmitter<void>;

	/** `disabled` herdado de um <fieldset disabled>. */
	@State() disabledByForm = false;

	private readonly labelId = `po-wc-switch-label-${nextId++}`;
	private defaultChecked = false;

	componentWillLoad() {
		this.defaultChecked = this.checked; // valor do atributo, usado no form.reset()
		this.syncForm();
	}

	componentDidLoad() {
		this.syncForm(); // de novo, agora com o botão interno renderizado para servir de âncora da validação
	}

	@Watch('checked')
	@Watch('required')
	@Watch('value')
	syncForm() {
		this.internals.setFormValue(this.checked ? this.value : null); // desmarcado = não vai no submit
		this.internals.setValidity(
			this.required && !this.checked ? { valueMissing: true } : {},
			i18n.t('RES_Required_Field'),
			this.trackEl, // âncora: reportValidity() foca e posiciona a mensagem no botão interno
		);
	}

	@Method()
	async setFocus() {
		this.trackEl?.focus();
	}

	// #region Callbacks nativos de form-associated (o Stencil liga direto na classe)
	formResetCallback() {
		this.checked = this.defaultChecked;
	}

	formDisabledCallback(disabled: boolean) {
		this.disabledByForm = disabled;
	}

	formStateRestoreCallback(state: string | null) {
		this.checked = state !== null;
	}
	// #endregion

	private get isDisabled() {
		return this.disabled || this.disabledByForm;
	}

	private toggle = () => {
		if (this.isDisabled || this.readonly) {
			return;
		}

		this.checked = !this.checked;
		this.poChange.emit({ checked: this.checked, value: this.value });
	};

	render() {
		const disabled = this.isDisabled;
		const b = 'po-wc-switch'; // prefixo: evita colisão com .active/.disabled/.small do host (ex.: Bootstrap)

		return (
			<Host>
				<div
					class={{
						[`${b}__wrapper`]: true,
						[`${b}--${this.size}`]: true,
						[`${b}--label-${this.labelPosition}`]: true,
						[`${b}--distant`]: this.distant && !!this.label,
						[`${b}--disabled`]: disabled,
						[`${b}--readonly`]: this.readonly,
					}}
					onClick={this.toggle}
				>
					<button
						type="button"
						ref={(el) => (this.trackEl = el)}
						class={{ [`${b}__track`]: true, [`${b}__track--active`]: this.checked }}
						role="switch"
						tabindex={disabled ? -1 : 0}
						aria-checked={String(this.checked)}
						aria-disabled={disabled ? 'true' : null}
						aria-readonly={this.readonly ? 'true' : null}
						aria-labelledby={this.label ? this.labelId : null}
						onBlur={() => this.poBlur.emit()}
					>
						{/* icon-lock / icon-check são as classes globais da Beaterial: funcionam porque não há shadow root */}
						{disabled && <i class={`${b}__lock icon-lock`} aria-hidden="true" />}
						<span class={`${b}__dot`}>
							{this.checked && !disabled && <i class={`${b}__check icon-check`} aria-hidden="true" />}
						</span>
					</button>

					{this.label && (
						<span class={`${b}__label line-clamp`} id={this.labelId}>
							{this.label}
						</span>
					)}
				</div>
			</Host>
		);
	}
}
```

Uso pelo host (HTML puro):

```html
<form>
	<po-wc-switch name="newsletter" value="yes" label="Receber novidades" required></po-wc-switch>
</form>
<script>
	document.querySelector('po-wc-switch').addEventListener('poChange', (e) => console.log(e.detail)); // { checked, value }
</script>
```

Uso pelo host (Angular, com a lib adaptadora):

```ts
import { PoWcSwitch, BooleanValueAccessor } from '@polygon/web-components-angular';

@Component({
	imports: [ReactiveFormsModule, PoWcSwitch, BooleanValueAccessor],
	template: `<po-wc-switch formControlName="newsletter" label="Receber novidades" />`
})
```

Comparado com o exemplo NG (seção 3.2 de lá), aqui **não há wrapper em volta de outro componente**: o switch é o componente. Não há `options` para converter, `hostDirectives` nem `I18nPipe`. Os callbacks de form ficam direto na classe, sem o helper `createFormAssociatedElement`.

Consequências de usar `scoped` em vez de shadow, visíveis no exemplo:

- `icon-lock`, `icon-check` e `line-clamp` são as **classes globais** de hoje e funcionam sem portar CSS.
- As classes próprias são **prefixadas** (`po-wc-switch__track`), porque o CSS do host alcança o markup interno.
- O foco é repassado à mão (`setFocus()` + âncora no `setValidity`), já que `delegatesFocus` só existe com shadow root.
- Não há `part=`: sem shadow root não existe `::part()`.

## 4. Arquitetura

### 4.1 Estrutura

```
src/projects/web-components/                 # projeto Stencil (fora do angular.json)
├── package.json                             # @polygon/web-components (sem peerDeps de framework)
├── stencil.config.ts                        # output targets: dist, dist-custom-elements, angular, (react, vue)
├── tsconfig.json
└── src/
    ├── components/
    │   ├── button/
    │   │   ├── po-wc-button.tsx
    │   │   └── po-wc-button.scss
    │   ├── checkbox/
    │   ├── input/
    │   ├── radio-button-group/
    │   └── switch/
    │       ├── po-wc-switch.tsx             # ver seção 3.2
    │       ├── po-wc-switch.scss
    │       └── po-wc-switch.spec.ts
    ├── i18n/
    │   ├── i18n-store.ts                    # @stencil/store: locale atual + dicionários + t()
    │   ├── resolve-locale.ts                # lang do elemento → ancestral → <html> → navigator → en-us
    │   └── locales/                         # gerado no build a partir de components/src/i18n/*
    ├── global/
    │   ├── po-wc-base.scss                  # @font-face + classes icon-* + helpers (line-clamp...)
    │   ├── po-wc-light.scss                 # custom properties (tokens) do tema light
    │   └── po-wc-dark.scss                  # custom properties (tokens) do tema dark
    ├── utils/
    │   └── form-associated.ts               # helpers de validade/mensagens comuns
    └── index.html                           # demo vanilla (dev server do Stencil)

src/projects/web-components-angular/         # lib ng-packagr (no angular.json)
├── ng-package.json
├── package.json                             # @polygon/web-components-angular (peerDep: @angular/core, @angular/forms)
└── src/
    ├── lib/
    │   ├── proxies.ts                       # GERADO: componentes standalone por tag
    │   └── value-accessors/                 # GERADO: Text/Boolean/Select/Radio value accessors
    ├── provide-polygon-wc.ts                # MANUAL: ponte I18nService → i18n-store (ver seção 5.3)
    └── public-api.ts
```

### 4.2 Build

O Stencil tem **compilador próprio** (Rollup por baixo), então o projeto não usa o builder do Angular.

```ts
// stencil.config.ts (resumo)
import { Config } from '@stencil/core';
import { sass } from '@stencil/sass';
import { angularOutputTarget } from '@stencil/angular-output-target';

export const config: Config = {
	namespace: 'po-wc',
	plugins: [sass({ includePaths: ['../'] })], // permite @use '@polygon/themes/po-theme' (validar resolução)
	outputTargets: [
		{ type: 'dist', esmLoaderPath: '../loader' }, // lazy loader para CDN / <script>
		{ type: 'dist-custom-elements', externalRuntime: false }, // tree-shakable, para bundlers
		{ type: 'docs-vscode', file: 'dist/vscode-data.json' }, // autocomplete de HTML no VS Code
		{ type: 'docs-json', file: 'dist/docs.json' },
		angularOutputTarget({
			componentCorePackage: '@polygon/web-components',
			outputType: 'standalone',
			directivesProxyFile: '../web-components-angular/src/lib/proxies.ts',
			valueAccessorConfigs: [
				/* ver seção 7.2 */
			],
		}),
	],
};
```

Scripts novos, sem mudar os existentes:

- `build:webcomponents`: `stencil build` (gera também os proxies Angular).
- `build:webcomponents-angular`: `ng build web-components-angular` (ng-packagr), **depois** do anterior.
- `debug:webcomponents`: `stencil build --dev --watch --serve`.
- `pack:webcomponents`.

### 4.3 Saída e carregamento lazy

```
dist/@polygon/web-components/
  loader/                     ← defineCustomElements() para quem usa bundler
  dist/po-wc/po-wc.esm.js     ← entry de CDN: registra TODAS as tags com classes proxy (poucos KB)
  dist/po-wc/p-[hash].js      ← um chunk por componente (ou por bundle configurado)
  components/                 ← dist-custom-elements: import individual, tree-shakable
  docs.json · vscode-data.json
  package.json
```

O CSS partilhado é distribuído separadamente por `@polygon/themes-css` (`index.css`), com estilos globais e tokens dos dois temas. `prefers-color-scheme` seleciona o tema por padrão; `data-theme="light"` ou `"dark"` força uma escolha.

Fluxo (output `dist`):

1. O host carrega `po-wc.esm.js`.
2. O runtime chama `customElements.define()` para **todas** as tags `po-wc-*`, com classes proxy leves.
3. Quando um elemento é conectado ao DOM (inclusive **dentro de shadow roots de terceiros**), o proxy baixa o chunk do componente e hidrata.
4. Tags que nunca aparecem **nunca têm a implementação baixada**.

Diferenças em relação à proposta NG:

- **Não precisa de loader próprio nem de `MutationObserver`.** Como o registro é feito no `customElements` global, ele funciona em qualquer shadow root. Isso resolve o ponto "Lazy + shadow roots de terceiros" da proposta NG.
- **Não há "runtime Angular compartilhado"**: o runtime do Stencil é pequeno e o custo fixo cai bastante. Medir no spike.
- Quem usa bundler pode preferir `dist-custom-elements` e importar só o que usa: `import { defineCustomElement } from '@polygon/web-components/components/po-wc-switch.js'`.

## 5. Configuração pelo host

O princípio é o mesmo da proposta NG: **o host não configura nada** para o componente funcionar. Tudo é deduzido por padrões da web. Como não existe DI no Stencil, as dependências transversais viram **stores** internos, alimentados pelo ambiente.

### 5.1 O que os componentes exigem hoje e como cada item é resolvido

| Dependência real (hoje)                                                                                                                       | Em Stencil                                                                                                                                                   |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `I18nPipe` → `I18nService` (HTTP para `config-sources.json`, `SettingsService`, `CacheHelperService`, `USER`…)                                | `i18n-store` com dicionários **embutidos** por locale (gerados de `components/src/i18n/<locale>/components.components.lang.json`), carregados via `import()` |
| `USER.culture`                                                                                                                                | Atributo `lang` (ver 5.2)                                                                                                                                    |
| `HttpClient`                                                                                                                                  | Não existe. Se algum componente precisar de HTTP, usa `fetch`                                                                                                |
| `LOCALE_ID` / `registerLocaleData` / `date-fns`                                                                                               | APIs `Intl` (`Intl.NumberFormat`, `Intl.DateTimeFormat`) com o locale resolvido                                                                              |
| Diretivas transversais (`AccessibleElementDirective`, `FormElementBehaviorDirective`, `KeyboardNavigationDirective`, `TooltipHoverDirective`) | **Reescritas** como funções utilitárias ou componentes funcionais. Não há equivalente a `hostDirectives`                                                     |
| URLs de assets                                                                                                                                | `getAssetPath()` do Stencil + `assetsDirs`, resolvidos relativos ao bundle                                                                                   |

### 5.2 O que o host _pode_ ajustar

Igual à [proposta NG, seção 5.2](NG-WEB-COMPONENTS.md#52-o-que-o-host-pode-ajustar-tudo-declarativo-por-padrões-da-web): `lang`, CSS de tema e textos pelos atributos. A ordem de resolução do idioma e os locales suportados também são os mesmos.

A customização visual oficial passa a ser **só por custom properties**:

| Necessidade            | Como o host faz                                            | Exemplo                                              |
| ---------------------- | ---------------------------------------------------------- | ---------------------------------------------------- |
| Ajustes por componente | Custom properties específicas, documentadas por componente | `po-wc-switch { --po-wc-switch-track-width: 40px; }` |
| Ajustes globais        | Tokens do tema                                             | `:root { --theme-100: #123456; }`                    |

> Com `scoped`, o host **consegue** estilizar as classes internas (`.po-wc-switch__track`), mas isso **não é suportado**: o markup interno pode mudar em qualquer versão. Isso precisa estar explícito na documentação de cada componente.

### 5.3 Ponte para apps Angular Polygon (opcional)

Dentro da shell Polygon, o ideal é que os `po-wc-*` usem **a mesma fonte de traduções** que o resto da app, incluindo traduções customizadas por cliente (`custom-config-sources.json`). A lib adaptadora pode oferecer:

```ts
// @polygon/web-components-angular
export function providePolygonWc(): EnvironmentProviders {
	return makeEnvironmentProviders([
		provideAppInitializer(() => {
			const i18nService = inject(I18nService); // de @polygon/core, opcional
			i18nService.currentLocale$.subscribe((locale) => wcI18n.setLocale(locale));
			wcI18n.setResolver((key) => i18nService.get(key)); // override das chaves RES_*
		}),
	]);
}
```

Fora da shell, nada disso é necessário. ⚠️ Isso cria uma dependência opcional da lib adaptadora com `@polygon/core`. Avaliar se ela fica num entry point secundário (`@polygon/web-components-angular/polygon`) para não arrastar o core para apps Angular de fora.

## 6. CSS, tema e encapsulamento

### 6.1 Decisão: `scoped` como padrão

O Stencil oferece dois modos de encapsulamento:

- **`shadow`**: Shadow DOM real.
- **`scoped`**: encapsulamento emulado. O Stencil reescreve os seletores com classes `sc-*` e injeta o CSS uma única vez no documento, como o `ViewEncapsulation.Emulated` do Angular.

A escolha é **`scoped` como padrão**, com shadow **por componente** quando houver motivo concreto.

|                                                                             | `scoped` (escolhido)                                                                        | `shadow`                                                            |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Classes globais do tema (`icon-*`, `line-clamp`, mixins)                    | **Funcionam** sem portar CSS                                                                | Não entram no shadow root; cada componente precisa trazer o que usa |
| ARIA entre elementos (`aria-labelledby`, `aria-describedby`, `<label for>`) | **Funciona** com IDs de qualquer lugar da página                                            | IDs não atravessam a fronteira do shadow                            |
| Nosso CSS vazando **para fora**                                             | Não vaza (seletores escopados)                                                              | Não vaza                                                            |
| CSS do host entrando **para dentro**                                        | ⚠️ **Entra** (`button {}`, Bootstrap, resets)                                               | Bloqueado, exceto propriedades herdadas e custom properties         |
| `::part()`                                                                  | Não existe                                                                                  | Existe                                                              |
| `delegatesFocus`                                                            | Não existe; o foco é repassado à mão                                                        | Existe                                                              |
| `<slot>`                                                                    | **Emulado** pelo Stencil, com bugs conhecidos quando o framework do host manipula os filhos | Nativo                                                              |
| Familiaridade                                                               | Igual aos componentes atuais (`ViewEncapsulation.None`) e aos testes com `querySelector`    | Modelo novo                                                         |

**Por que `scoped` vence nesta POC:**

1. **Consumidores de curto prazo controlados**: shell Polygon e chatbot, onde o CSS do host é conhecido. O principal ganho do shadow, a proteção contra hosts "hostis", ainda não está em jogo.
2. **Elimina o maior custo da migração.** Os templates atuais dependem de classes globais de `@polygon/themes` (571 classes `.icon-*` em [beaterial.scss](projects/themes/styles/beaterial.scss), `line-clamp`, mixins de `styles/global/buttons.scss` / `fields.scss`). Com shadow, tudo isso teria de ser portado para dentro de cada componente.
3. **Acessibilidade sem truques**: relações ARIA funcionam como em qualquer HTML.
4. **O risco do slot emulado é baixo no escopo**: nos 5 componentes, o texto entra por prop (`label`, `text`), sem slots.

**Quando usar `shadow` num componente:**

- se ele depende de `<slot>` com conteúdo arbitrário do host (cards, dialogs, layouts);
- ou se ele vai ser consumido por um host cujo CSS não controlamos e que comprovadamente o quebra.

**Critério de reavaliação do padrão:** o primeiro consumidor externo fora do controle do time (por exemplo, uma app React de outro time).

### 6.2 Mitigação: CSS do host entrando

Como o `scoped` não impede o CSS do host de alcançar o markup interno, cada componente aplica três defesas:

1. **Classes internas prefixadas** (`po-wc-switch__track`, `po-wc-switch--small`). Classes genéricas como `.active`, `.disabled` e `.small` (todas existem no Bootstrap) não são usadas.
2. **`all: unset` como 1ª declaração da regra de cada elemento nativo interno** (`button`, `input`, `label`). As declarações seguintes da mesma regra voltam a valer:

   ```scss
   .po-wc-button__native {
   	all: unset; // neutraliza `button {}`, resets e Bootstrap do host

   	box-sizing: border-box;
   	display: flex;
   	height: po-theme.$control-regular;
   	// ...
   }
   ```

   > ⚠️ Corrigido pelo spike: a versão anterior deste documento propunha `:where(.classe) { all: unset }`. **Não funciona**: `:where()` tem especificidade zero e perde para o `button {}` do host (0,0,1). A classe escopada pelo Stencil (`.po-wc-button__native.sc-po-wc-button`, 0,2,0) vence.
3. **Reset escopado de propriedades herdadas** ([_host-reset.scss](projects/web-components/src/styles/_host-reset.scss)): o `all: unset` não cobre propriedades **herdadas** (o host aplica `text-transform` no próprio `po-wc-*` ou acima) nem seletores genéricos (`* {}`, `span {}`) que acertam elementos internos sem reset. Todos os componentes incluem um reset de `:host, *`, que o Stencil reescreve para `*.sc-<tag>` (vale só para o markup do componente, com especificidade acima de `* {}`).
4. **Smoke test visual em host "sujo"**: a demo tem um toggle "CSS hostil do host" (`* { margin; letter-spacing; text-transform }`, `button {}` / `input {}` / `label {}` agressivos e `.active, .disabled, .small`).

**Resultado no spike:** com as defesas 1–3, seletores de tag, seletores genéricos, propriedades herdadas e classes genéricas do host **não afetaram** os componentes. O que **passou**: regras do host com `!important` (ex.: `button { background: hotpink !important }`). Esse é o limite estrutural do `scoped`: só Shadow DOM (ou `!important` nosso, o que não é desejável) resolve.

### 6.3 Tema e tokens

- **CSS custom properties**: `po-light.scss` / `po-dark.scss` fornecem os tokens usados no `index.css` unificado. `data-theme="light"` / `"dark"` seleciona uma escolha explícita; sem esse atributo, o tema segue `prefers-color-scheme`.
- **Variáveis e mixins SCSS** (`po-theme.$size-8`, `px-to-rem`, `po-media`) são usados direto via `@stencil/sass`, consumindo `@polygon/themes` **como fonte SCSS**. Não há dependência Angular nisso.
- **CSS global**: `@polygon/themes-css/index.css` compila o `index.scss` de `@polygon/themes`, incluindo fontes e ícones. Dentro da shell Polygon, não é necessário porque `@polygon/themes` já carrega esses estilos.

### ⚠️ Pontos de atenção de CSS

1. **Seletores pela tag.** O SCSS atual usa `po-switch { ... }` com `ViewEncapsulation.None`. Na migração, o seletor raiz vira `:host` (o Stencil traduz para a classe escopada) e os modificadores viram classes prefixadas (`&:has(.switch-wrapper.distant)` → `:host(:has(.po-wc-switch--distant))` ou um atributo refletido).
2. **Helpers globais em hosts externos.** O `@polygon/themes-css/index.css` publica classes globais (`.icon-*`) no documento do host. Em hosts externos elas podem colidir com classes homônimas. Avaliar gerar versões prefixadas (`.po-wc-icon-lock`) se isso acontecer.
3. **Namespace dos tokens.** Nomes como `--grey-1` e `--theme-100` são genéricos e podem colidir com variáveis do host. Proposta: consumir com fallback, `var(--po-grey-1, var(--grey-1))`, para migrar sem quebrar.
4. **Overlays.** Tooltip e dropdown não podem usar CDK Overlay. Usar a Popover API nativa (`popover` + top layer, que resolve z-index e overflow) + `@floating-ui/dom` para posicionamento. O popover fica no DOM do próprio componente, então os estilos escopados se aplicam sem CSS global extra.
5. **FOUC.** O pacote não impõe uma regra global para ocultar tags não definidas; o host pode adicioná-la se a aplicação precisar desse comportamento.
6. **Fonte única de tokens (médio prazo).** Extrair os tokens para JSON (Style Dictionary, por exemplo) e gerar o SCSS de `@polygon/themes` e o CSS dos WCs a partir da mesma fonte, para evitar divergência entre as duas suítes.

## 7. Formulários

### 7.1 Formulários nativos (form-associated)

O Stencil suporta form-associated diretamente: `formAssociated: true` no `@Component` + `@AttachInternals()`. Os callbacks (`formResetCallback`, `formDisabledCallback`, `formStateRestoreCallback`) são métodos da própria classe.

| Responsabilidade                    | API                                                                                                                                                                                                                                                               |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Enviar valor no submit / `FormData` | `this.internals.setFormValue(value)` (`null` quando desmarcado)                                                                                                                                                                                                   |
| Validação                           | `this.internals.setValidity(flags, msg, anchor)`. Expor `checkValidity()` / `reportValidity()` com `@Method()`                                                                                                                                                    |
| `form.reset()`                      | `formResetCallback()`                                                                                                                                                                                                                                             |
| `<fieldset disabled>`               | `formDisabledCallback(disabled)`                                                                                                                                                                                                                                  |
| Restauração do browser              | `formStateRestoreCallback(state)`                                                                                                                                                                                                                                 |
| `<label for="...">`                 | Funciona com form-associated. O clique no label foca o **host**, que precisa repassar para o elemento interno                                                                                                                                                     |
| `po-wc-button type="submit"`        | `this.internals.form?.requestSubmit()`                                                                                                                                                                                                                            |
| Foco                                | Sem shadow não há `delegatesFocus`. O componente expõe `setFocus()`, passa o elemento interno como âncora em `setValidity()` (o `reportValidity()` foca nele) e repassa o `focus` do host. Tab funciona naturalmente, porque o elemento focável está no light DOM |

⚠️ `@Method()` no Stencil é **sempre assíncrono** (retorna `Promise`). Para manter `el.checkValidity()` síncrono como no `<input>`, expor um getter via `internals` ou definir os métodos manualmente no elemento. Validar no spike.

### 7.2 Angular Forms: value accessors gerados

O componente **não** implementa `ControlValueAccessor`. O `@stencil/angular-output-target` **gera** value accessors na lib adaptadora a partir de configuração:

```ts
valueAccessorConfigs: [
	{ elementSelectors: ['po-wc-input'], event: 'poInput', targetAttr: 'value', type: 'text' },
	{ elementSelectors: ['po-wc-switch', 'po-wc-checkbox'], event: 'poChange', targetAttr: 'checked', type: 'boolean' },
	{ elementSelectors: ['po-wc-radio-button-group'], event: 'poChange', targetAttr: 'value', type: 'select' },
];
```

Resultado: `<po-wc-switch formControlName="newsletter">` e `[(ngModel)]` funcionam como num `<input type="checkbox">`. É o mesmo mecanismo do Ionic (`ion-input`, `ion-toggle`).

| Ponto                         | Detalhe                                                                                                                                                                                                                                                                                                                   |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `touched`                     | O accessor gerado marca como touched no blur. Confirmar que ele escuta o evento certo (`poBlur`) ou o `focusout` nativo                                                                                                                                                                                                   |
| `setDisabledState`            | O accessor escreve `el.disabled`, então o `formControl.disable()` funciona                                                                                                                                                                                                                                                |
| Estado de validação no visual | Angular é a fonte de verdade (`Validators.required`). O componente precisa **refletir** `ng-invalid` / `ng-touched` no visual. Avaliar se o output target sincroniza essas classes no host; se não, criar uma diretiva manual na lib adaptadora que espelhe `control.invalid && control.touched` num atributo (`invalid`) |
| Dupla validação               | Se o host usa Angular Forms, a validação nativa (`setValidity`) fica redundante. Garantir que ela não bloqueie o submit (`novalidate` no `<form>` Angular já cobre)                                                                                                                                                       |
| Signal Forms                  | Verificar se o output target já gera adaptadores para as Signal Forms do Angular. Se não gerar, criar uma diretiva manual na lib adaptadora                                                                                                                                                                               |
| Sem a lib adaptadora          | `ngDefaultControl` faz o `DefaultValueAccessor` do Angular funcionar com `po-wc-input` (escreve `.value`, escuta `input`), mas **só** para controles de valor textual. Para isso, o componente teria que emitir também um `input` nativo                                                                                  |

### 7.3 React e Vue

- **React 19+** suporta custom elements nativamente (propriedades e eventos). O `@stencil/react-output-target` ainda vale pela tipagem e pelos nomes de evento (`onPoChange`).
- **Vue**: o `@stencil/vue-output-target` gera wrappers com suporte a `v-model` (`componentModels`).

Os dois são opcionais na POC; o foco é HTML puro e Angular.

## 8. Outros pontos importantes

| Ponto                            | Detalhe                                                                                                                                                                                                                                             |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Custo fixo**                   | Runtime do Stencil na ordem de poucos KB gz, contra ~100–150 KB do runtime Angular na proposta NG. Medir no spike                                                                                                                                   |
| **Reescrita de dependências**    | `ngx-mask` (input), `date-fns` (datas), `ngx-bootstrap` e Material tooltip não vêm junto. Precisam de alternativa agnóstica: `Intl`, máscara própria ou lib vanilla (ex.: `imask`), Popover API                                                     |
| **Testes**                       | O Stencil tem spec tests próprios (Jest) e recomenda **WebdriverIO** para testes de componente no browser. O repo usa **Vitest** (e já tem `@wdio` em `node_modules`). Decidir se a suíte WC usa Vitest + browser mode ou o tooling do Stencil      |
| **Lint/estilo**                  | O ESLint do repo é focado em Angular. Precisa de config própria para TSX/Stencil (`@stencil-community/eslint-plugin`)                                                                                                                               |
| **Duas versões na mesma página** | Mesmo problema da proposta NG: o registry de custom elements é global. Mitigação futura: tags versionadas ou _scoped custom element registries_                                                                                                     |
| **Tipagem para consumidores**    | Já vem pronta: o Stencil gera `components.d.ts` com `HTMLElementTagNameMap` e JSX types. `docs-vscode` dá autocomplete de HTML                                                                                                                      |
| **SSR**                          | Possível com `dist-hydrate-script` (fora do escopo da POC, mas disponível, ao contrário da proposta NG)                                                                                                                                             |
| **Acessibilidade**               | Com `scoped`, as relações ARIA (`aria-labelledby`, `aria-describedby`) funcionam com IDs de qualquer lugar da página. O `aria-label` no host continua precisando ser repassado ao elemento interno com `role`, para não haver dois nomes acessíveis |
| **Slots**                        | Em `scoped`, o `<slot>` é emulado pelo Stencil. Evitar slots nos componentes do escopo (texto por prop); componentes que dependem de slot avaliam `shadow` (ver [seção 6.1](#61-decisão-scoped-como-padrão))                                        |
| **Versão do Stencil**            | Acompanhar o roadmap (próxima major) e o suporte das output targets à versão do Angular usada no repo (v21)                                                                                                                                         |
| **Documentação / showcase**      | O showcase atual é Angular. Os WCs podem ser exibidos nele via a lib adaptadora, o que já serve como teste de integração                                                                                                                            |

## 9. Prós, contras e desafios

### 9.1 Prós

| #   | Pró                                             | Por quê                                                                                                                                                         |
| --- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1  | **Acoplamento zero por construção**             | Não existe DI, `I18nService`, `USER` nem `SettingsService` para vazar: o que não é portado não existe no bundle                                                 |
| P2  | **Bundle pequeno**                              | Sem runtime Angular, zone ou RxJS. O custo fixo é o runtime do Stencil (poucos KB)                                                                              |
| P3  | **Lazy loading pronto**                         | O output `dist` já faz registro global + carregamento por componente, sem loader próprio nem `MutationObserver`, e funciona dentro de shadow roots de terceiros |
| P4  | **Integração com Angular Forms gerada**         | Value accessors gerados pelo output target: `formControlName` / `ngModel` sem CVA no componente                                                                 |
| P5  | **Bindings oficiais para Angular, React e Vue** | Output targets mantidos pelo time do Stencil, com tipagem                                                                                                       |
| P6  | **Form-associated de primeira classe**          | `formAssociated` + `@AttachInternals` + callbacks direto na classe, sem subclassing manual                                                                      |
| P7  | **Tema atual reaproveitado quase sem mudanças** | Com `scoped`, as classes globais de `@polygon/themes` (`icon-*`, `line-clamp`) funcionam. Os tokens, o SCSS e a fonte de ícones são os mesmos                   |
| P8  | **Overlays sem CSS global extra**               | Com Popover API, tooltip e dropdown ficam no DOM do próprio componente e recebem os estilos escopados                                                           |
| P12 | **Encapsulamento escolhido por componente**     | `scoped` como padrão, `shadow` onde fizer sentido (slots, hosts hostis), sem mudar de ferramenta                                                                |
| P13 | **Acessibilidade sem fronteira de shadow**      | `aria-labelledby` / `aria-describedby` e `<label for>` funcionam como em HTML comum                                                                             |
| P9  | **Tipagem e docs gerados**                      | `components.d.ts`, `docs-json`, `docs-vscode`, readmes por componente                                                                                           |
| P10 | **Caminho para uma implementação única**        | Permite o modelo Ionic: no futuro, `@polygon/components` pode virar wrapper dos WCs e acabar com a duplicação                                                   |
| P11 | **SSR viável**                                  | `dist-hydrate-script`, se algum consumidor precisar                                                                                                             |

### 9.2 Contras

| #   | Contra                                                             | Impacto                                                                                                                                                                                                          |
| --- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C1  | **Reescrita total**                                                | Template, lógica e diretivas transversais precisam ser reescritos. O reuso fica restrito a SCSS, dicionários e desenho de UX/ARIA                                                                                |
| C2  | **Duas implementações em paralelo**                                | Enquanto `@polygon/components` não consumir os WCs, todo bug e toda feature são feitos duas vezes, com risco de divergência visual e comportamental                                                              |
| C3  | **Nova stack para o time**                                         | JSX/TSX, decorators do Stencil, ciclo de vida diferente (`componentWillLoad`, `@Watch`), sem signals nem DI. Curva de aprendizado e menos especialistas internos                                                 |
| C4  | **Tooling paralelo no repo**                                       | Compilador, testes, lint e scripts separados do workspace Angular. Mais coisas para manter na CI                                                                                                                 |
| C5  | **Dependências Angular sem equivalente direto**                    | `ngx-mask`, Material tooltip, CDK (overlay, a11y, virtual scroll), `ngx-bootstrap`: cada uma exige alternativa ou implementação própria                                                                          |
| C6  | **Dependência de um terceiro**                                     | O ritmo do Stencil e das output targets passa a ditar parte do roadmap, incluindo a compatibilidade com novas versões do Angular                                                                                 |
| C7  | **Peculiaridades do Stencil**                                      | `@Method()` sempre async, `"false"` vira `false` em booleanos, sem herança de componentes (composição só via funções/componentes funcionais)                                                                     |
| C8  | **CSS do host alcança o componente** (consequência do `scoped`)    | Estilos globais do host (`button {}`, Bootstrap, resets) podem quebrar o visual. Mitigado com prefixo, reset local e smoke tests ([seção 6.2](#62-mitigação-css-do-host-entrando)), mas sem a garantia do shadow |
| C9  | **Sem `::part()` nem `delegatesFocus`** (consequência do `scoped`) | A customização oficial fica restrita a custom properties, e o foco é repassado à mão em cada componente                                                                                                          |
| C10 | **Markup interno exposto** (consequência do `scoped`)              | O host consegue estilizar classes internas. Se fizer isso, mudanças de markup viram breaking changes de fato, mesmo sem serem API pública                                                                        |

### 9.3 Desafios (a validar no spike)

| #   | Desafio                                                                                                                       | Como validar                                                                                |
| --- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| D1  | **Angular Forms completo**: value, touched, disabled, validação refletida no visual, Signal Forms                             | Formulário reativo + template-driven na demo Angular com `required`, `disable()`, `reset()` |
| D2  | **Robustez do `scoped` contra o CSS do host**                                                                                 | Página de demo com Bootstrap + reset agressivo; comparar screenshots com a demo limpa       |
| D3  | **Resolução de `@use '@polygon/themes/...'` pelo `@stencil/sass`** dentro do monorepo, com o mesmo resultado visual           | Comparar screenshot `po-switch` vs `po-wc-switch` em light e dark                           |
| D4  | **i18n**: geração dos dicionários por componente, troca de `lang` em runtime e ponte com o `I18nService` na shell             | Trocar `<html lang>` em runtime na demo; usar `providePolygonWc()` no showcase              |
| D5  | **Overlays com Popover API + floating-ui** (tooltip do label truncado)                                                        | Portar o `TooltipHoverDirective` usado pelo switch                                          |
| D6  | **Contrato idêntico ao da POC NG** (nomes de eventos, booleanos)                                                              | Alinhar a decisão de `poChange` vs `change` antes do spike                                  |
| D7  | **Paridade de acessibilidade** com os componentes atuais                                                                      | Rodar os mesmos checks (axe) nos dois                                                       |
| D8  | **Integração na CI e no release** (versionamento junto com as libs 21.x?)                                                     | Pipeline com `build:webcomponents` + `build:webcomponents-angular`                          |
| D9  | **Estratégia de longo prazo** (coexistir ou o Angular virar wrapper)                                                          | Decisão de produto/arquitetura. Define se C2 é temporário ou permanente                     |
| D10 | **Coexistência com `@polygon/components` na mesma página** (estilos globais de `@polygon/themes` + estilos escopados dos WCs) | Demo dentro do showcase Angular com `po-switch` e `po-wc-switch` lado a lado                |

## 10. Comparação com a abordagem `@angular/elements`

| Critério                | `@angular/elements` ([NG-WEB-COMPONENTS.md](NG-WEB-COMPONENTS.md))                    | Stencil (este documento)                                                         |
| ----------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Reuso de código         | Alto: embrulha os componentes existentes                                              | Baixo: reescrita, reaproveitando SCSS e i18n                                     |
| Acoplamento             | Vem junto; precisa de substitutos (`WcI18nService`) e o tree-shaking não elimina tudo | Eliminado por construção                                                         |
| Custo fixo (bundle)     | Runtime Angular (~100–150 KB gz, estimado)                                            | Runtime Stencil: **7,5 KB gz** + 2–3 KB gz por tag (medido no spike, seção 11.2) |
| Lazy loading            | Loader próprio + `MutationObserver` (não vê shadow roots de terceiros)                | Nativo do Stencil, funciona em qualquer shadow root                              |
| Encapsulamento          | `ViewEncapsulation.ShadowDom` nos wrappers                                            | `scoped` por padrão, `shadow` por componente                                     |
| CSS vazando para fora   | Risco: o Angular injeta estilos no `<head>` (validar `ExperimentalIsolatedShadowDom`) | Não vaza (seletores escopados)                                                   |
| CSS do host entrando    | Bloqueado pelo shadow                                                                 | ⚠️ Entra; mitigado com prefixo + reset local                                     |
| Classes globais do tema | Não entram no shadow (mascarado pelo vazamento acima)                                 | Funcionam                                                                        |
| Overlays                | CDK Overlay no `<body>`, fora do shadow, com CSS global                               | Popover API no DOM do componente                                                 |
| Form nativo             | Subclasse manual do `NgElement` + `ElementInternals`                                  | `formAssociated` + `@AttachInternals` nativos                                    |
| Angular Forms           | CVA manual em cada wrapper, ou nenhum                                                 | Value accessors **gerados**                                                      |
| React / Vue             | Manual                                                                                | Output targets oficiais                                                          |
| Duplicação de lógica    | Nenhuma (wrapper)                                                                     | Total, até o Angular virar wrapper dos WCs                                       |
| Stack do time           | Angular (conhecida)                                                                   | Nova (JSX/Stencil)                                                               |
| Tooling                 | Mesmo workspace Angular                                                               | Compilador, testes e lint separados                                              |
| SSR                     | Não suportado                                                                         | Possível (`dist-hydrate-script`)                                                 |

**Leitura rápida:** `@angular/elements` é mais barato **para começar** e mais caro **para manter isolado**. Stencil é mais caro para começar e só compensa de verdade se houver o plano de chegar a **uma implementação única** (D9).

> ⚠️ **Variável da comparação:** as duas POCs usam encapsulamentos diferentes (Shadow DOM na NG, `scoped` aqui). Para comparar só a ferramenta, a POC NG precisaria usar `ViewEncapsulation.Emulated` nos wrappers; caso contrário, os resultados de CSS refletem a escolha de encapsulamento e não a ferramenta.

## 11. Spike: `projects/web-components` (2026-11-30)

Primeiro spike implementado em [projects/web-components](projects/web-components/README.md): Stencil **4.45.6**, workspace npm, **sem Angular**, com `po-wc-button`, `po-wc-input` e `po-wc-radio-group`. O escopo mudou em relação à seção 3: o switch ficou para depois e o radio passou a se chamar `po-wc-radio-group`.

### 11.1 Integração no monorepo

- **Workspace npm** (`"workspaces": ["packages/*"]`): `@polygon/web-components` e `@polygon/themes-css` são workspaces independentes; o primeiro consome os CSS compilados pelo segundo.
- `@use '@polygon/themes/po-theme'` resolve o SCSS publicado em `node_modules/@polygon/themes` pelo `includePaths` do Stencil, sem depender de CSS compilado.
- **tsconfig próprio**, sem `extends` da raiz.
- Scripts na raiz: `build:webcomponents`, `debug:webcomponents` (demo em http://localhost:3333) e `pack:webcomponents`. Ainda **fora** do `build:all`.
- Gerados no build e **não versionados**:
  - `@polygon/themes-css` compila `index.scss`, `po-light.scss` e `po-dark.scss` e copia os ícones de `@polygon/themes`;
  - `@polygon/web-components` apenas copia esses artefactos para a demo local; não recompila os estilos do tema.

### 11.2 Resultados

| Item                 | Resultado                                                                                                                                                                                          |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tamanho (prod, gzip) | Loader `po-wc.esm.js` 0,6 KB + runtime 7,5 KB (1x por página) + **por tag**: button 2,2 KB, input 2,7 KB, radio-group 2,6 KB + dicionário por idioma ~0,2 KB                                       |
| Lazy por tag         | ⚠️ Sem configuração, o Stencil **agrupou os 3 componentes num chunk só**. Resolvido com `bundles` explícito no `stencil.config.ts`                                                                 |
| Form nativo          | ✅ `FormData`, bloqueio do submit por validação (`required`, `type=email`, `minlength`, `pattern`, radio obrigatório), `form.reset()`, `<fieldset disabled>`, `<label for>` externo                |
| Validação            | Delegada ao `<input>` nativo interno e espelhada no host via `ElementInternals`, com a mensagem Polygon traduzida. O balão nativo do browser mostra a mensagem traduzida ancorada no input interno |
| i18n (D4)            | ✅ Troca de `<html lang>` em runtime atualiza as mensagens (pt-PT → fr-FR verificado). `registerTranslations()` para overrides. A ponte com o `I18nService` (5.3) fica para a lib Angular          |
| Tema                 | ✅ Light/dark trocando só o stylesheet. Ícones Beaterial funcionam como classes globais (vantagem do `scoped`)                                                                                     |
| CSS do host (D2)     | ✅ Com ressalvas, ver [6.2](#62-mitigação-css-do-host-entrando): só `!important` do host passa                                                                                                     |
| Acessibilidade       | `role="radiogroup"` + `aria-labelledby`, `aria-invalid` + `aria-describedby` na mensagem de erro, foco repassado (`setFocus()`, label externo). Axe ainda não rodado (D7 pendente)                 |

### 11.3 Decisões tomadas durante a implementação

| Tema                                  | Decisão                                                                             | Por quê                                                                                                                                           |
| ------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `po-wc-button` não é form-associated  | O `<button>` nativo interno submete/reseta o form                                   | Com `scoped`, ele é descendente real do `<form>`. `type` e `form` funcionam nativamente                                                           |
| Default `type="button"`               | Diferente do `<button>` nativo (`submit`)                                           | Igual ao `ButtonOptions.action` atual; evita submits acidentais                                                                                   |
| `type` vs `variant`                   | `type` = tipo nativo; a variante visual (`primary`...) virou `variant`              | O `type` do `po-button` atual é visual, o que colide com a semântica HTML                                                                         |
| Radios internos desassociados do form | `form="po-wc-detached-form"` + `name` gerado                                        | Mantém a navegação por setas nativa sem os radios internos aparecerem no `FormData` (com `scoped` eles estão dentro do `<form>` do host)          |
| `<input>` interno sem `name`          | O host envia o valor via `setFormValue`                                             | Evita valor duplicado no `FormData`. O input interno continua no form para manter o submit com Enter                                              |
| Radio sem valor inicial               | Nenhum item selecionado                                                             | Semântica nativa. O componente Angular selecionava o primeiro item                                                                                |
| `value` do radio                      | Sempre string                                                                       | `FormData` só tem strings. O Angular aceitava number/boolean                                                                                      |
| `clearable`                           | Opt-in (default `false`)                                                            | Booleano com default `true` não é desligável por atributo em HTML (`clearable="false"` vira `false` só por uma peculiaridade do Stencil, ver 3.1) |
| Erro de validação                     | Texto abaixo do campo                                                               | O `po-form-error` atual usa tooltip (overlay), que depende do D5                                                                                  |
| `aria-label`                          | Prop `accessibleLabel` com `attribute: 'aria-label'`, repassada ao elemento interno | Evita conflito com a propriedade `ariaLabel` nativa de `HTMLElement`                                                                              |

### 11.4 Ainda não feito

- Lib adaptadora Angular (`web-components-angular`, D1).
- Testes automatizados.
- Lint dedicado: o ESLint da raiz é focado em Angular.
- Tooltip/overlay (D5).
- Axe (D7).
- Entrada no `build:all` e na CI (D8).

## 12. Próximos passos

1. **Alinhar o contrato** com a proposta NG (D6: nomes de eventos e semântica de booleanos).
2. ~~Spike com Stencil~~ ✅ feito com button, input e radio-group (ver [seção 11](#11-spike-projectsweb-components-2026-11-30)). Próximo: **lib adaptadora Angular** com value accessors gerados + demo com reactive forms (D1, D10).
3. Testes (WebdriverIO ou Vitest browser mode) e lint dedicado; portar o tooltip (D5) e depois `switch` e `checkbox`.
4. Smoke tests do mesmo HTML em React, Vue e Angular (outra versão) + HTML puro, iguais aos da POC NG.
5. Preencher a tabela de comparação da [proposta NG](NG-WEB-COMPONENTS.md#comparação-futura-lit--stencil) com os números dos dois spikes e levar a decisão D9.

## 13. TO DO (fora do escopo da POC)

- [ ] **`@polygon/themes` sem ng-packagr.** Hoje o ng-packagr só compila um enum (`AccentColorEnum`) e copia SCSS/assets, mas faz o pacote parecer uma lib Angular:
  - `peerDependencies: { "@angular/core" }`, que o npm 7+ **instala automaticamente**: uma app React que instale o themes para usar os web components leva o Angular junto;
  - `package.json` publicado com `"main": "public-api.ts"` (arquivo inexistente no `dist`), `tslib` e `fesm2022/` para um único enum.

  Abordagem escolhida: manter `@polygon/themes` como fonte SCSS e criar `@polygon/themes-css`, um pacote CSS-only que compila `index.scss`, `po-light.scss` e `po-dark.scss` e publica também os assets necessários. Os produtos podem consumir CSS pronto sem alterar os caminhos SCSS existentes; `@polygon/web-components` passa a usar os artefactos deste pacote, sem os recompilar.

  **Ideal futuro:** unificar a publicação no próprio `@polygon/themes`, que forneceria SCSS e CSS compilado. `@polygon/themes-css` é a separação prática enquanto o pacote atual mantém a sua estrutura e integração Angular. Ao rever `@polygon/themes`, manter o layout SCSS publicado (`index.scss`, `po-light.scss`, `styles/`, `assets/icons`) para não quebrar os produtos.

  O Stencil continua a compilar os imports SCSS usados pelos componentes a partir de `@polygon/themes`; o CSS global de runtime passa a vir de `@polygon/themes-css`.
