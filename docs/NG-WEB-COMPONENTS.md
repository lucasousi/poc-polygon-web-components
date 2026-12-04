# @polygon/ng-web-components

> Status: **proposta / POC** · 2026-11-30
>
> Converter componentes pontuais de `@polygon/components` em **Web Components agnósticos de framework**, usando `@angular/elements`, num package novo e isolado, **sem alterar as libs existentes**.
>
> Depois desta POC, uma segunda POC com **Lit ou Stencil** vai servir de comparação (ver [Comparação futura](#comparação-futura-lit--stencil)).

---

## 1. Objetivo

Entregar componentes Polygon que qualquer aplicação (React, Vue, Angular de outra versão, HTML puro, legado) consiga usar com uma tag HTML, **sem configurar nada**:

```html
<link rel="stylesheet" href="https://cdn.../@polygon/ng-web-components/theme/po-wc-light.css" />
<script type="module" src="https://cdn.../@polygon/ng-web-components/po-wc.js"></script>

<form>
  <po-wc-input name="email" label="E-mail" required></po-wc-input>
  <po-wc-switch name="newsletter" label="Receber novidades" checked></po-wc-switch>
  <po-wc-button type="submit" text="Enviar"></po-wc-button>
</form>
```

## 2. Decisões tomadas

| Tema               | Decisão                                                                                                                    |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Tecnologia         | `@angular/elements` sobre os componentes existentes                                                                        |
| Package            | `@polygon/ng-web-components` (novo projeto em `src/projects/ng-web-components`)                                            |
| Prefixo de tag     | `po-wc-` (`po-switch` vira `po-wc-switch`) para evitar conflitos com quem usa ambas bibliotecas (ex.: chatbot)             |
| Consumidores       | Qualquer app, agnóstico de framework                                                                                       |
| Change detection   | **Zoneless sempre**. O bundle não carrega nem depende de `zone.js`                                                         |
| Carregamento       | **Lazy**: loader pequeno + chunk compartilhado (runtime) + um chunk por elemento                                           |
| CSS                | **Shadow DOM** por elemento. CSS global **só** para tema (custom properties) e fontes                                      |
| Formulários        | **Form-associated** (`ElementInternals`), funciona em `<form>` nativo                                                      |
| i18n               | **Ready-to-use**: traduções embutidas no bundle, idioma detectado pelo atributo `lang`                                     |
| Configuração       | Providers standalone **internos**. O host não configura DI (ver [seção 5](#5-configuração-pelo-host-providers-standalone)) |
| Isolamento do repo | Nada muda em `core`, `components`, `themes` etc. Só entram um projeto novo no `angular.json` e scripts novos               |

## 3. Escopo inicial

| Tag                        | Componente de origem        | Observação                                                                 |
| -------------------------- | --------------------------- | -------------------------------------------------------------------------- |
| `po-wc-button`             | `ButtonComponent`           | `type="submit"` / `"reset"` precisam acionar o form via `ElementInternals` |
| `po-wc-switch`             | `SwitchComponent`           |                                                                            |
| `po-wc-checkbox`           | `CheckboxComponent`         |                                                                            |
| `po-wc-radio-button-group` | `RadioButtonGroupComponent` | Não existe radio avulso. O grupo é a unidade de formulário                 |
| `po-wc-input`              | `InputComponent` (base)     | Só o input base. Date, money, numeric etc. ficam para depois               |

### 3.1 Contrato público (proposta)

Cada tag é um **wrapper fino** em volta do componente original, e não o componente exposto direto. O wrapper define a API pública do web component: atributos planos, booleanos HTML e eventos DOM padrão. Assim o contrato fica desacoplado da API Angular interna (objetos `options`, `model()`, `ControlValueAccessor`).

| Tag                        | Atributos / propriedades                                                                                                   | Eventos           |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| `po-wc-switch`             | `name`, `value`, `checked`, `label`, `size`, `label-position`, `distant`, `disabled`, `readonly`, `required`, `aria-label` | `change`          |
| `po-wc-checkbox`           | `name`, `value`, `checked`, `label`, `disabled`, `readonly`, `required`                                                    | `change`          |
| `po-wc-radio-button-group` | `name`, `value`, `disabled`, `readonly`, `required`, **`items`** (propriedade JS)                                          | `change`          |
| `po-wc-input`              | `name`, `value`, `label`, `placeholder`, `disabled`, `readonly`, `required`, `maxlength`                                   | `input`, `change` |
| `po-wc-button`             | `text`, `type` (`button`/`submit`/`reset`), `color`, `disabled`, `loading`                                                 | `click` (nativo)  |

Regras gerais:

- **Atributos booleanos** seguem o HTML: presença = `true` (`<po-wc-switch disabled>`), com `booleanAttribute`.
- **Dados complexos** (ex.: `items` do radio group) entram **só por propriedade** (`el.items = [...]`). React 19+, Vue (`.prop`/automático), Angular e JS puro fazem isso sem esforço.
- **Eventos** são `CustomEvent` com `bubbles: true, composed: true` e payload em `event.detail`. Os nomes seguem os nativos (`change`, `input`), não os nomes Angular (`valueChange`, `activeChange`).

### 3.2 Exemplo: a classe que origina o `po-wc-switch`

> Exemplo ilustrativo, que ainda precisa ser validado no spike. Ele usa a API real do `SwitchComponent` (`active`, `options`, `valueChange`, e `disabled` / `readonly` / `ariaLabel` vindos dos `hostDirectives`).

**1. Wrapper Angular**: define o contrato público, o Shadow DOM e a integração com o form nativo.

```ts
// src/projects/ng-web-components/src/elements/switch/po-wc-switch.element.ts
import {
	ChangeDetectionStrategy,
	Component,
	ElementRef,
	ViewEncapsulation,
	booleanAttribute,
	computed,
	effect,
	inject,
	input,
	linkedSignal,
	signal,
} from '@angular/core';
import { SizeEnum, SwitchComponent, SwitchLabelPositionEnum } from '@polygon/components';
import { FORM_CONTROLLER, FormAssociatedHost, FormController } from '../../app/forms/form-associated';

export interface PoWcSwitchChangeDetail {
	checked: boolean;
	value: string;
}

@Component({
	// O selector nunca aparece no DOM. A tag real (po-wc-switch) é registrada pelo loader.
	selector: 'po-wc-switch-internal',
	imports: [SwitchComponent],
	template: `
		<po-switch
			[active]="checkedState()"
			[options]="switchOptions()"
			[disabled]="effectiveDisabled()"
			[readonly]="readonly()"
			[ariaLabel]="ariaLabel()"
			(valueChange)="onValueChange($event)" />
	`,
	// SCSS do componente original + ajustes do host (:host { display: inline-flex })
	styleUrl: './po-wc-switch.element.scss',
	encapsulation: ViewEncapsulation.ShadowDom,
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PoWcSwitchElement implements FormController {
	// #region Contrato público: cada input vira propriedade + atributo dash-case (label-position, aria-label...)
	readonly name = input<string>();
	readonly value = input('on'); // mesmo default do <input type="checkbox"> nativo
	readonly checked = input(false, { transform: booleanAttribute });
	readonly label = input<string>();
	readonly size = input<SizeEnum>(SizeEnum.Regular);
	readonly labelPosition = input<SwitchLabelPositionEnum>(SwitchLabelPositionEnum.Right);
	readonly distant = input(false, { transform: booleanAttribute });
	readonly disabled = input(false, { transform: booleanAttribute });
	readonly readonly = input(false, { transform: booleanAttribute });
	readonly required = input(false, { transform: booleanAttribute });
	readonly ariaLabel = input<string>();
	// #endregion

	private readonly host = inject<ElementRef<FormAssociatedHost>>(ElementRef).nativeElement;

	/** Estado interno: parte do atributo `checked` e passa a seguir a interação do usuário. */
	protected readonly checkedState = linkedSignal(() => this.checked());

	/** `disabled` próprio OU herdado de um <fieldset disabled> (formDisabledCallback). */
	private readonly disabledByForm = signal(false);
	protected readonly effectiveDisabled = computed(() => this.disabled() || this.disabledByForm());

	/** Converte os atributos planos para o objeto `options` que o po-switch espera. */
	protected readonly switchOptions = computed(() => ({
		label: this.label(),
		size: this.size(),
		labelPosition: this.labelPosition(),
		distant: this.distant(),
	}));

	constructor() {
		// Expõe o controller para os callbacks de form da classe do custom element (ver bloco 2)
		this.host[FORM_CONTROLLER] = this;

		// Mantém FormData e validade nativa sincronizados com o estado
		effect(() => {
			const checked = this.checkedState();
			const { internals } = this.host;

			internals.setFormValue(checked ? this.value() : null); // desmarcado = não vai no submit
			internals.setValidity(
				this.required() && !checked ? { valueMissing: true } : {},
				'Este campo é obrigatório.', // mensagem final virá do WcI18nService
			);
		});
	}

	protected onValueChange(checked: boolean): void {
		this.checkedState.set(checked);

		// Dispara direto no host: os outputs do @angular/elements não fazem bubble nem atravessam shadow root
		this.host.dispatchEvent(
			new CustomEvent<PoWcSwitchChangeDetail>('change', {
				bubbles: true,
				composed: true,
				detail: { checked, value: this.value() },
			}),
		);
	}

	// #region FormController (chamado pelos callbacks nativos de form)
	formReset(): void {
		this.checkedState.set(this.checked()); // volta ao valor do atributo
	}

	formDisabled(disabled: boolean): void {
		this.disabledByForm.set(disabled);
	}

	formStateRestore(state: string | null): void {
		this.checkedState.set(state !== null);
	}
	// #endregion
}
```

**2. Helper de form-associated** (compartilhado por todos os elementos de formulário) e o registro no loader:

```ts
// src/projects/ng-web-components/src/app/forms/form-associated.ts
import { Injector, Type } from '@angular/core';
import { createCustomElement } from '@angular/elements';

export const FORM_CONTROLLER = Symbol('po-wc-form-controller');

export interface FormController {
	formReset(): void;
	formDisabled(disabled: boolean): void;
	formStateRestore(state: string | null): void;
}

export type FormAssociatedHost = HTMLElement & {
	readonly internals: ElementInternals;
	[FORM_CONTROLLER]?: FormController;
};

/** Cria a classe do custom element a partir do wrapper e a torna form-associated. */
export function createFormAssociatedElement(component: Type<FormController>, injector: Injector) {
	const NgElementBase = createCustomElement(component, { injector });

	return class extends NgElementBase {
		static readonly formAssociated = true;
		readonly internals = this.attachInternals();

		formResetCallback() {
			this[FORM_CONTROLLER]?.formReset();
		}
		formDisabledCallback(disabled: boolean) {
			this[FORM_CONTROLLER]?.formDisabled(disabled);
		}
		formStateRestoreCallback(state: string | null) {
			this[FORM_CONTROLLER]?.formStateRestore(state);
		}

		// API de validação nativa exposta no próprio elemento (como em <input>)
		get form() {
			return this.internals.form;
		}
		get validity() {
			return this.internals.validity;
		}
		checkValidity() {
			return this.internals.checkValidity();
		}
		reportValidity() {
			return this.internals.reportValidity();
		}
	};
}

// No loader (main.ts), quando a tag aparece no DOM:
// customElements.define('po-wc-switch', createFormAssociatedElement(PoWcSwitchElement, app.injector));
```

Uso pelo host:

```html
<form>
	<po-wc-switch name="newsletter" value="yes" label="Receber novidades" required></po-wc-switch>
</form>
<script>
	document.querySelector('po-wc-switch').addEventListener('change', (e) => console.log(e.detail)); // { checked, value }
	// No submit: FormData → newsletter=yes (marcado) ou campo ausente (desmarcado)
</script>
```

## 4. Arquitetura

### 4.1 Estrutura

```
src/projects/ng-web-components/
├── package.json                          # @polygon/ng-web-components (Angular embutido, sem peerDeps)
├── tsconfig.app.json
└── src/
    ├── main.ts                           # LOADER: registro de tags + MutationObserver + define()
    ├── app/
    │   ├── create-app.ts                 # createApplication({ providers }) — carregado 1x, sob demanda
    │   ├── providers.ts                  # providers standalone (i18n, http, tokens do core)
    │   ├── i18n/
    │   │   ├── wc-i18n.service.ts        # substituto do I18nService do core
    │   │   └── resolve-locale.ts         # lang do elemento → ancestral → <html> → navigator → en-us
    │   └── forms/
    │       └── form-associated.ts        # subclasse do NgElement com ElementInternals
    ├── elements/                         # um wrapper (ShadowDom) + contrato público por tag
    │   ├── button/
    │   │   ├── po-wc-button.element.ts
    │   │   └── po-wc-button.element.scss
    │   ├── checkbox/
    │   │   ├── po-wc-checkbox.element.ts
    │   │   └── po-wc-checkbox.element.scss
    │   ├── input/
    │   │   ├── po-wc-input.element.ts
    │   │   └── po-wc-input.element.scss
    │   ├── radio-button-group/
    │   │   ├── po-wc-radio-button-group.element.ts
    │   │   └── po-wc-radio-button-group.element.scss
    │   └── switch/
    │       ├── po-wc-switch.element.ts   # ver exemplo na seção 3.2
    │       └── po-wc-switch.element.scss
    ├── theme/
    │   ├── po-wc-light.scss              # custom properties + @font-face (único CSS global)
    │   └── po-wc-dark.scss
    └── demo/
        └── index.html                    # página vanilla, sem framework
```

### 4.2 Build

- Projeto do tipo **application** no `angular.json` (builder `@angular/build:application`, esbuild). Não usa ng-packagr: o resultado é JS pronto para o browser, não uma lib Angular.
- `polyfills: []` (sem zone.js), `outputHashing` só nos chunks, loader com nome fixo (`po-wc.js`).
- Os `import()` dinâmicos geram os chunks automaticamente.
- Scripts novos, sem mudar os existentes: `build:ngwebcomponents`, `debug:ngwebcomponents`, `pack:ngwebcomponents`.

### 4.3 Saída e carregamento lazy

```
dist/@polygon/ng-web-components/
  po-wc.js                  ← loader (poucos KB): só conhece o mapa tag → chunk
  chunk-runtime-[hash].js   ← Angular + partes usadas de @polygon/core (1x por página)
  chunk-switch-[hash].js    ← só o switch
  chunk-button-[hash].js    ← button + tooltip + dropdown + badge + spinner
  chunk-i18n-pt-pt-[hash].js← traduções de um idioma (carrega só o idioma em uso)
  theme/po-wc-light.css
  theme/po-wc-dark.css
  package.json
```

Fluxo:

1. O host carrega `po-wc.js`.
2. O loader procura tags `po-wc-*` no DOM e observa novas com `MutationObserver`.
3. Na primeira tag encontrada, cria a aplicação Angular **uma única vez** (chunk runtime) e carrega o chunk do elemento.
4. `customElements.define(tag, ...)` faz o upgrade dos elementos já presentes.
5. Tags que nunca aparecem **nunca são baixadas**.

Também existe uma API explícita para quem não quer depender do observer:

```js
import { define } from '@polygon/ng-web-components/po-wc.js';
await define('po-wc-switch');
```

## 5. Configuração pelo host (providers standalone)

**Resumo: o host não configura providers.** Os providers ficam dentro do bundle, no `createApplication()`, e o injector Angular é privado: nenhum consumidor tem acesso a ele (e nem deveria, porque não usa Angular). "Providers standalone" quer dizer que **cada token que os componentes exigem já tem um valor padrão funcional**, deduzido do ambiente por padrões da web.

### 5.1 O que os componentes exigem hoje e como cada item é resolvido

| Dependência real (hoje)                         | Problema para um WC                                                                                                                                           | Provider standalone no bundle                                                                                                                                        |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `I18nPipe` → `I18nService`                      | Faz HTTP para `assets/configurations/i18n/config-sources.json` (caminho relativo ao **host**) e depende de `SettingsService`, `CacheHelperService`, `USER`... | `{ provide: I18nService, useClass: WcI18nService }`: implementa `get()` / `currentLocale$` com dicionários **embutidos** (JSON por idioma, carregado via `import()`) |
| `USER.culture` (define o idioma)                | Não existe usuário no contexto do host                                                                                                                        | O idioma vem do atributo `lang` (ver 5.2)                                                                                                                            |
| `HttpClient`                                    | Precisa de `provideHttpClient()`                                                                                                                              | Fornecido internamente, só se algum componente do escopo realmente fizer HTTP                                                                                        |
| `I18nServiceConfigToken`, `EnvironmentSettings` | Caminhos e settings do produto                                                                                                                                | Não são usados, porque o `WcI18nService` não depende deles                                                                                                           |
| `LOCALE_ID` / `registerLocaleData`              | Formatação de número/data (input)                                                                                                                             | Derivado do mesmo idioma resolvido                                                                                                                                   |
| URLs de assets                                  | Precisam ser relativas ao **bundle**, não ao host                                                                                                             | `new URL('./', import.meta.url)`. Funciona em CDN ou em `node_modules` sem configuração                                                                              |

> `WcI18nService` **não** deve estender `I18nService`: os inicializadores de campo da classe base (`inject(CacheHelperService)` etc.) seriam executados. Ele só precisa ter a mesma "forma" pública usada pelos componentes do escopo.

### 5.2 O que o host _pode_ ajustar (tudo declarativo, por padrões da web)

| Necessidade          | Como o host faz                                                                                          | Exemplo                                               |
| -------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Idioma               | Atributo `lang` no elemento, em qualquer ancestral ou no `<html>`. Mudanças são observadas em tempo real | `<html lang="pt-PT">` ou `<po-wc-input lang="fr-FR">` |
| Tema                 | Incluir **um** CSS global de tema e, se quiser, sobrescrever custom properties                           | `:root { --theme-100: #123456; }`                     |
| Textos do componente | Pelos próprios atributos (`label`, `text`, `placeholder`), já no idioma do host                          | `<po-wc-switch label="Ativo">`                        |

Ordem de resolução do idioma: `lang` do próprio elemento → `lang` do ancestral mais próximo (`closest('[lang]')`) → `<html lang>` → `navigator.language` → `en-us`. Idiomas suportados: os que já existem em `components/src/i18n` (`ca-es`, `en-us`, `es-es`, `fr-fr`, `it-it`, `pt-pt`, `ro-ro`), mapeados por proximidade (`pt-BR` → `pt-pt`, `fr-CA` → `fr-fr`...).

### 5.3 Por que não `PolygonElements.configure(...)`

- Quebra o "ready-to-use": o componente renderiza errado até alguém chamar `configure`.
- Cria condição de corrida entre o `configure` e o lazy loading.
- É uma API global proprietária, enquanto `lang` e custom properties funcionam igual em qualquer framework e em SSR/HTML estático.

Se no futuro surgir algo que não dá para deduzir do ambiente, a preferência é, nesta ordem: **atributo no elemento → `<meta name="po-wc:...">` → API JS**.

## 6. CSS e isolamento

- Os wrappers usam `ViewEncapsulation.ShadowDom`. Os componentes internos (`po-switch` etc.) continuam como estão.
- **CSS custom properties atravessam o Shadow DOM.** O tema (`po-light.scss` / `po-dark.scss`, já em `:root { --theme-100: ... }`) vira o CSS global `po-wc-light.css` / `po-wc-dark.css`.
- **Variáveis SCSS** (`$font-primary`, `$size-8`...) são resolvidas em build-time e ficam embutidas no CSS de cada elemento. Não precisam ir para o CSS global.
- **`@font-face` precisa ser global**, porque fontes declaradas dentro de shadow root não são aplicadas de forma confiável. Por isso o CSS global também carrega as fontes (Roboto, Poppins e a fonte de ícones).

### ⚠️ Pontos de atenção de CSS

1. **Vazamento para o host.** Os componentes internos usam `ViewEncapsulation.None` e seletores pela tag (`po-switch { ... }`). No modo `ShadowDom` padrão, o Angular injeta esses estilos **também no `<head>` do host**. Se o host for um app Angular que usa `@polygon/components` (de outra versão), as regras podem colidir. Avaliar `ViewEncapsulation.ExperimentalIsolatedShadowDom` (Angular 20+), que não injeta estilos no documento. **Validar no spike.**
2. **Overlays fora do shadow root.** O tooltip do Material (usado por button, switch, checkbox, input) e o dropdown do button são renderizados pelo CDK Overlay no `<body>`, fora do shadow root, onde os estilos encapsulados não chegam. Opções: (a) incluir os estilos de overlay no CSS global, ou (b) fornecer um `OverlayContainer` customizado. A opção (a) é a mais simples para a POC.
3. **FOUC durante o lazy load.** A tag existe no DOM antes do chunk chegar. O CSS global inclui `po-wc-*:not(:defined) { visibility: hidden; }` (ou reserva altura) para evitar o "pulo".

## 7. Formulários nativos (form-associated)

O `ControlValueAccessor` só funciona dentro do Angular. Para `<form>` nativo, cada elemento de formulário é registrado como **form-associated custom element**:

```ts
const Base = createCustomElement(PoWcSwitchElement, { injector });

class PoWcSwitch extends Base {
	static formAssociated = true;
	readonly internals = this.attachInternals();
}
customElements.define('po-wc-switch', PoWcSwitch);
```

O wrapper Angular acessa `internals` via `inject(ElementRef).nativeElement`, porque o host element **é** o custom element, e:

| Responsabilidade                             | API                                                                                                   |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Enviar valor no submit / `FormData`          | `internals.setFormValue(value)` (`null` quando desmarcado, como o checkbox nativo)                    |
| Validação (`required`, etc.)                 | `internals.setValidity({ valueMissing: true }, msg, anchor)` + `checkValidity()` / `reportValidity()` |
| `form.reset()`                               | `formResetCallback()` → volta ao valor inicial (atributo)                                             |
| `<fieldset disabled>`                        | `formDisabledCallback(disabled)`                                                                      |
| Restauração do browser (voltar/autocomplete) | `formStateRestoreCallback(state)`                                                                     |
| `<label for="...">`                          | Funciona automaticamente com form-associated                                                          |
| `po-wc-button type="submit"`                 | `internals.form?.requestSubmit()` (e `reset()` para `type="reset"`)                                   |

⚠️ Pontos de atenção:

- **Foco**: o Angular cria o shadow root com `{ mode: 'open' }`, sem `delegatesFocus`. Tab, `focus()` e `reportValidity()` precisam mirar o elemento nativo interno, e isso deve ser tratado no wrapper.
- **Eventos não-composed**: o `change` nativo do `<input>` interno **não** atravessa o shadow root, mas `input` e `click` atravessam. O wrapper re-emite `change` no host e precisa evitar evento duplicado em `input`.

## 8. Outros pontos importantes

| Ponto                                | Detalhe                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Zoneless**                         | `provideZonelessChangeDetection()`. Os componentes já são OnPush + signals, o que ajuda. Validar Material tooltip, `ngx-mask` (input) e `DropDownMenuDirective` sem zone                                                                                                                                                                                                                                               |
| **Custo fixo**                       | O runtime Angular vai embutido (estimativa de ~100–150 KB gz) e só é baixado na primeira tag. Medir no spike com `--stats-json` + [esbuild analyzer](https://esbuild.github.io/analyze/)                                                                                                                                                                                                                               |
| **Tree-shaking do core**             | Todas as libs têm `sideEffects: false`, então entra só o que é alcançável. Porém o `I18nPipe` referencia a **classe** `I18nService`, cujo código referencia `CacheHelperService → AppContextService/RoleService/AmsService`. Esses **bytes** entram no bundle mesmo sem serem executados. Eliminar isso exigiria mudança na lib (ex.: token abstrato), o que fica **fora do escopo** desta POC; o custo vai ser medido |
| **Lazy + shadow roots de terceiros** | O `MutationObserver` no `document` não enxerga dentro de shadow roots de **outros** componentes do host. Nesses casos o host chama `define('po-wc-...')` explicitamente. Os shadow roots dos próprios `po-wc-*` são observados pelo loader                                                                                                                                                                             |
| **Hosting**                          | Os chunks são resolvidos relativos ao `po-wc.js`, então o pacote é servido como **pasta** (CDN ou assets do produto), não como arquivo solto                                                                                                                                                                                                                                                                           |
| **Duas versões na mesma página**     | O `customElementRegistry` é global: a primeira versão que registrar a tag vence (o loader usa `customElements.get` para não quebrar). Mitigação futura: tags versionadas ou _scoped custom element registries_                                                                                                                                                                                                         |
| **Tipagem para consumidores**        | Fase 2: gerar `custom-elements.json` + `.d.ts` com `HTMLElementTagNameMap` (autocomplete em TS, React, Vue)                                                                                                                                                                                                                                                                                                            |
| **SSR**                              | Não suportado nesta POC. Os elementos fazem upgrade no client                                                                                                                                                                                                                                                                                                                                                          |
| **Acessibilidade**                   | Os componentes já exigem nome acessível (`label` ou `aria-label`). O wrapper repassa `aria-label` para o elemento nativo interno, já que ARIA não atravessa shadow root                                                                                                                                                                                                                                                |

## 9. Próximos passos

1. **Spike com `po-wc-switch`**: projeto no `angular.json`, loader, `createApplication` zoneless, `WcI18nService`, Shadow DOM, form-associated e demo vanilla.
   - Valida: DI/i18n, vazamento de CSS, overlay do tooltip, zoneless, `FormData`/`reset`/validação.
   - Mede: tamanho do runtime compartilhado + chunk do switch.
2. Replicar para `checkbox`, `radio-button-group`, `input` (base) e `button` (submit/reset).
3. Smoke tests do mesmo HTML em React, Vue e Angular (outra versão) + HTML puro.
4. Pipeline: `build:ngwebcomponents` / `pack:ngwebcomponents` integrados ao fluxo existente (após `build:components`).

## TO DO (fora do escopo da POC)

- [ ] **`@polygon/themes` sem ng-packagr.** Hoje o ng-packagr só compila um enum (`AccentColorEnum`) e copia SCSS/assets, mas faz o pacote parecer uma lib Angular:
  - `peerDependencies: { "@angular/core" }`, que o npm 7+ **instala automaticamente**: uma app React que instale o themes leva o Angular junto;
  - `package.json` publicado com `"main": "public-api.ts"` (arquivo inexistente no `dist`), `tslib` e `fesm2022/` para um único enum.

  Proposta: `tsc` para o enum + script de cópia dos SCSS/assets, `package.json` escrito à mão (sem peer deps, `exports` com `"./*"` para os deep imports de SCSS) e, opcionalmente, CSS compilado (`css/index.css`) como fonte única de tema para as duas suítes. **Manter o layout publicado idêntico** (`index.scss`, `po-light.scss`, `styles/`, `assets/icons`), porque os produtos referenciam esses caminhos no `angular.json` deles. Validar com diff da lista de arquivos do `dist` antigo vs. novo + `build:components`.

## Comparação futura: Lit / Stencil

A segunda POC deve reimplementar o **mesmo escopo e o mesmo contrato público** (seção 3.1) para comparar de forma justa:

| Critério             | Como medir                                                                               |
| -------------------- | ---------------------------------------------------------------------------------------- |
| Tamanho              | KB gz da primeira tag e de cada tag adicional                                            |
| Tempo até interativo | Upgrade da primeira tag (cold) e das seguintes                                           |
| Reuso de código      | Quanto do `@polygon/components` (template, SCSS, lógica) foi reaproveitado vs. reescrito |
| Shadow DOM / CSS     | Esforço para isolar sem vazamento e resolver overlays                                    |
| Form-associated      | Esforço e completude (validação, reset, restore)                                         |
| Manutenção           | Duplicação de lógica entre a versão Angular e a WC                                       |
