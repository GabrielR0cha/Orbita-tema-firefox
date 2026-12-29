<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/escuro/horizontal.svg">
  <img src="docs/brand/claro/horizontal.svg" alt="Órbita" width="300">
</picture>

**Troque de aba sem tirar a mão do teclado, em um Firefox com céu animado.**

![Firefox 140+](https://img.shields.io/badge/Firefox-140%2B-47668e?logo=firefoxbrowser&logoColor=white)
![Versão 1.7.0](https://img.shields.io/badge/vers%C3%A3o-1.7.0-47668e)
![Sem telemetria](https://img.shields.io/badge/telemetria-nenhuma-47668e)

### [▶ Experimente no navegador, sem instalar](https://gabrielr0cha.github.io/Orbita-tema-firefox/)

[Instalar](#instalar) · [Atalhos](#atalhos) · [Favoritos](#favoritos) · [Personalizar](#personalizar) · [Dúvidas](#dúvidas) · [Desenvolver](#desenvolver)

<img src="docs/images/demo.gif" alt="Troca de abas por seta, por número e pelo painel, seguida da mudança para o modo claro" width="900">

</div>

## O que ela faz

| Recurso | O que você ganha |
|---|---|
| **Abas pelo teclado** | Vá para a aba ao lado, pule para um número ou abra uma lista numerada |
| **Página inicial limpa** | Relógio, busca, clima, notas e dados do computador. Mostre só o que quiser |
| **Favoritos no céu** | Seus sites viram estrelas, planetas e luas, com a cor e o tamanho que você escolher |
| **Céu animado** | Estrelas e meteoros na home, no painel e nas barras do Firefox |
| **Claro ou escuro** | Escolha um modo ou deixe seguir o sistema |

## Instalar

Precisa do Firefox 140 ou mais novo, no computador. A extensão é assinada pela Mozilla e continua
instalada depois de fechar o navegador.

1. No Firefox, abra a [versão mais recente](https://github.com/GabrielR0cha/Orbita-tema-firefox/releases/latest) e clique no arquivo `.xpi`.
2. Confirme em **Adicionar**.
3. Abra uma nova aba, aceite manter a mudança e clique em **Definir cidade**.

> [!NOTE]
> Se o arquivo só for baixado, abra `about:addons` → engrenagem → **Instalar extensão de um arquivo**.

<details>
<summary><b>Mostrar CPU, memória, disco e bateria</b> (opcional)</summary>
<br>

O Firefox não deixa extensões lerem esses dados. Um pequeno programa em Python faz a leitura no seu
computador, e só enquanto a home está visível. Baixe o projeto em **Code → Download ZIP**, extraia e, na
pasta dele, rode:

**Windows**, no PowerShell:

```powershell
py native\orbita_computador.py
```

**Linux e Mac**, no terminal:

```sh
python3 native/orbita_computador.py
```

Quando aparecer "Pronto", abra uma nova aba. Para desinstalar, repita o comando com `remover` no final.

Se o Windows não reconhecer `py`, instale o Python com `winget install Python.Python.3.13` e abra outro PowerShell.

</details>

## Atalhos

| Tecla | Ação |
|---|---|
| <kbd>Alt</kbd> <kbd>Shift</kbd> <kbd>←</kbd> <kbd>→</kbd> | Aba anterior ou próxima |
| <kbd>Alt</kbd> <kbd>Shift</kbd> <kbd>1</kbd> a <kbd>9</kbd> | Vai direto para a aba com esse número |
| <kbd>Alt</kbd> <kbd>Shift</kbd> <kbd>↑</kbd> | Abre o painel de abas |

<details>
<summary><b>Dentro do painel</b></summary>
<br>

| Tecla | Ação |
|---|---|
| Número | Vai para a aba. Funciona também com 10, 11, 12... |
| <kbd>↑</kbd> <kbd>↓</kbd> e <kbd>Enter</kbd> | Escolhe e abre |
| <kbd>Shift</kbd> <kbd>↑</kbd> <kbd>↓</kbd> | Muda a aba de posição |
| <kbd>Del</kbd> | Fecha a aba |

</details>

Para trocar as teclas: `about:addons` → engrenagem → **Gerenciar atalhos de extensões**.

## Favoritos

Clique em **Novo favorito**, no alto da home, e escolha o endereço, o tipo (estrela, planeta, com anéis,
gasoso ou lua), a cor e o tamanho. Cabem 12.

- **Mover:** arraste, ou use <kbd>Shift</kbd> e as setas com o favorito em foco.
- **Translação:** eles giram devagar em volta do relógio e param sob o mouse. A velocidade fica nos ajustes.
- **Editar ou apagar:** passe o mouse sobre ele e clique no lápis.

## Personalizar

Clique em **Ajustes**, na parte de baixo da home. As mudanças aparecem na hora.

<img src="docs/images/ajustes.png" alt="Central de ajustes aberta ao lado da home, no modo claro" width="800">

<details>
<summary><b>Tudo o que dá para mudar</b></summary>
<br>

| Seção | Opções |
|---|---|
| **Clima** | Cidade, mostrar ou não, previsão de 3 dias sempre visível |
| **Favoritos** | Mostrar ou não, nomes sempre visíveis, velocidade da translação |
| **Aparência** | Modo automático, claro ou escuro; 3 fontes; 3 cores; tema nas barras do Firefox |
| **Céu** | Movimento e quantidade de estrelas; frequência e velocidade dos meteoros |
| **Na home** | Logo, data, segundos, busca, notas, computador |

</details>

## Dúvidas

<details>
<summary><b>Quais dados saem do meu computador?</b></summary>
<br>

O nome da cidade que você busca e as coordenadas aproximadas dela (cerca de 1 km) vão para a
[Open-Meteo](https://open-meteo.com), que devolve a previsão. O que você digita na busca vai para o
buscador configurado no seu Firefox. Notas, favoritos e ajustes ficam só no navegador. Não há telemetria.

</details>

<details>
<summary><b>Por que ela pede essas permissões?</b></summary>
<br>

| Permissão | Uso |
|---|---|
| Abas | Listar, trocar, mover e fechar abas |
| Tema | Pintar as barras do Firefox |
| Busca | Pesquisar no seu buscador padrão |
| Trocar mensagens com outros programas | Conversar com o leitor de CPU e memória, se você instalar |
| Localização | Buscar a previsão da cidade escolhida. O GPS não é usado |

</details>

<details>
<summary><b>Um atalho não funciona</b></summary>
<br>

Outro programa pode estar usando a mesma combinação. No Windows com mais de um idioma de teclado,
<kbd>Alt</kbd> <kbd>Shift</kbd> também troca o idioma. Escolha outra tecla em `about:addons` → engrenagem →
**Gerenciar atalhos de extensões**.

</details>

<details>
<summary><b>Está pesando no computador</b></summary>
<br>

Em **Ajustes → Céu**, desligue **Estrelas em movimento**. As estrelas continuam lá, paradas.

</details>

<details>
<summary><b>CPU e memória não aparecem</b></summary>
<br>

Veja a mensagem em **Ajustes → Na home**. Se for "Leitor não encontrado", rode o comando de
[instalação do leitor](#instalar) e abra uma nova aba.

</details>

## Desenvolver

Precisa do [Node](https://nodejs.org) 22 ou mais novo.

```sh
npm install
npm start          # abre um Firefox com a extensão e recarrega a cada mudança
npm run demo       # abre a demonstração em http://localhost:4173
npm run check      # lint, testes e pacote, como no CI
```

Cada parte da home fica em uma pasta própria. Para criar uma nova, já com liga e desliga nos ajustes:

```sh
npm run new-feature frase-do-dia "Frase do dia"
```

A organização do código e o passo a passo estão em [docs/architecture.md](docs/architecture.md).

## Créditos

Clima por [Open-Meteo](https://open-meteo.com). Fontes Outfit, Exo 2 e JetBrains Mono, sob a licença
SIL OFL ([textos](src/assets/fonts)).
