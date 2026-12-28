# Arquitetura

A Órbita é JavaScript puro, em módulos nativos, sem etapa de compilação: o que está em `src/` é o que
roda no Firefox. Isso facilita depurar e simplifica a revisão da Mozilla.

```
src/
├── manifest.json
├── background/     atalhos de teclado e tema das barras do Firefox
├── core/           base compartilhada: ajustes, aparência, céu, abas, DOM
├── features/       funcionalidades da home, uma pasta para cada
├── pages/
│   ├── home/       página inicial e central de ajustes
│   └── panel/      painel de abas
└── assets/         fontes, logo, ícones e imagens do céu
native/             leitor de CPU, memória, disco e bateria
demo/               demonstração para o site, que roda o código de src/ com uma API simulada
tools/              geradores (nova funcionalidade, imagens do céu, demonstração)
tests/              testes com o executor do próprio Node
```

## Regras de dependência

```
pages, background  →  features  →  core
```

- `core` não conhece `features` nem `pages`.
- Uma funcionalidade não importa outra. O que duas precisam vai para `core`.
- Módulos não tocam na página ao serem importados, só dentro de funções. É o que permite testá-los no Node.

## Como é uma funcionalidade

Cada pasta em `features/` tem um `index.js` que exporta este objeto, e um `style.css`:

| Campo | Para que serve |
|---|---|
| `id` | Nome único, igual ao da pasta. A raiz recebe a classe `feature-<id>` |
| `region` | Onde aparece: `top-left`, `center`, `sky` (a tela toda, atrás do centro), `bottom-left` ou `bottom-right` |
| `enabledBy` | Chave do ajuste que liga e desliga. Sem ela, fica sempre ligada |
| `settings` | Ajustes. A central é desenhada a partir deles |
| `mount({ root, openSettings })` | Monta o conteúdo em `root` e devolve os métodos abaixo |

Tudo o que `mount` devolve é opcional:

| Método | Quando é chamado |
|---|---|
| `update(settings)` | No início e a cada mudança de ajuste |
| `activate()` | Ficou ligada e visível: iniciar timers e conexões |
| `deactivate()` | Foi desligada ou a aba saiu de vista: parar tudo |
| `renderSettings(container)` | Para acrescentar algo próprio à seção do seu primeiro ajuste |

`pages/home/features.js` cuida desse ciclo. Se uma funcionalidade falhar, o erro vai para o console e
as outras continuam.

## Criar uma funcionalidade

1. `npm run new-feature frase-do-dia "Frase do dia"` cria a pasta e a registra.
2. `npm start` abre o Firefox. Ela já aparece na home e nos ajustes.
3. Edite `src/features/frase-do-dia/`.
4. `npm run check` confere o contrato, os ajustes e o pacote.

A ordem na tela e nos ajustes é a da lista em `features/index.js`. Para remover uma funcionalidade,
apague a pasta e as linhas dela em `features/index.js` e `features/index.css`.

### Ajustes

```js
{ section: "home", key: "showQuote", type: "switch", label: "Frase do dia", default: true }
{ section: "home", key: "quoteTheme", type: "choice", label: "Tema", default: "space",
  options: [["space", "Espaço"], ["code", "Código"]] }
```

- `section`: `weather`, `favorites`, `look`, `sky` ou `home`. Para criar outra, acrescente em `SECTIONS`, em `core/settings.js`.
- `sub: true` recua o item, para algo que depende do anterior.
- Não renomeie uma `key` já publicada: quem usa perderia o ajuste.

### Boas práticas

- **Separe dados de tela.** Busca e cálculo em arquivos próprios, como `weather/open-meteo.js` e `computer/rows.js`, fáceis de testar.
- **Use as cores de `core/look.css`** (`var(--text)`, `var(--accent)`...). Assim os modos claro e escuro funcionam sozinhos.
- **Crie elementos com `el()`**, nunca com `innerHTML`, sobretudo com texto vindo da internet.
- **Dado externo:** guarde a última resposta e a hora dela, e tenha o que mostrar quando faltar internet.
- **Nova permissão:** só no `manifest.json` e só se for indispensável. O Firefox pede confirmação a quem já usa.
- **Segredos:** nunca coloque chave de API no código. O pacote é público.

## Decisões

- **Ajustes em `storage.local`, com chaves simples.** As páginas e o script de fundo reagem a `storage.onChanged`, então mudar em uma aba vale para todas.
- **`core/boot.js` é um script clássico.** Módulos rodam depois da primeira pintura, e a página piscaria na cor errada.
- **O céu das barras é imagem; o da home é desenhado ao vivo.** O Firefox só aceita imagens no tema. Elas saem de `tools/generate_sky.py`.
- **`content_color_scheme: "system"` no modo automático.** Sem isso, o Firefox usaria o tema da própria Órbita como referência do sistema.
- **O leitor nativo é separado da extensão.** É a única forma de ler o computador, e a home funciona sem ele.
