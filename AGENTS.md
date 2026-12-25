# AGENTS.md — regras do projeto Avlys Gold Jóias

Este arquivo vale para **qualquer agente, de qualquer modelo** (Claude, GPT, Gemini, Copilot, Cursor, Codex…) e para pessoas.
Leia tudo antes de mudar qualquer coisa. `CLAUDE.md` aponta para cá.

## O que é o projeto

Site de vendas da **Avlys Gold Jóias** (semijoias Magold banhadas a ouro, garantia de 2 anos, Alto Alegre do Maranhão).
O objetivo do sistema é **vender as peças do Instagram [@avlys_goldjoias](https://www.instagram.com/avlys_goldjoias/)**,
que é a base de dados de produtos. Toda mudança precisa ajudar a vender ou manter o site confiável.

- Venda: o cliente monta a sacola e o pedido vira uma mensagem no WhatsApp **(99) 98445-2072** (`5599984452072`).
- Preço: os posts não têm preço, então cada peça tem "Consultar preço", que abre o WhatsApp com o nome da peça.
- Pagamento: Dinheiro, Pix e Cartão de crédito.
- Produtos: `src/domain/products.ts` (gerado a partir dos posts) e fotos em `public/produtos/`.

## 1. Fluxo obrigatório: Issue → branch → PR → deploy

**Toda tarefa vira uma Issue no GitHub antes de começar.** Sem exceção, inclusive tarefas pequenas.

1. **Crie a Issue** com um destes tipos (label e template em `.github/ISSUE_TEMPLATE/`):
   - `correção` — algo quebrado (commits `fix:`)
   - `melhoria` — algo que já existe fica melhor (`perf:`, `refactor:`, `style:`, `test:`, `docs:`, `ci:`)
   - `nova função` — algo novo (`feat:`)
2. **Crie um branch** a partir da `main`: `tipo/<numero-da-issue>-descricao-curta`
   (ex.: `feat/12-filtro-por-preco`, `fix/15-sacola-zerando`).
3. **Commits** em Conventional Commits (o Commitlint bloqueia o resto): `feat: filtro por preço (#12)`.
4. **Abra um PR** para a `main` usando o template. **A descrição do PR precisa mencionar a Issue**
   com `Closes #<número>` (ou `Fixes #<número>`), para a Issue fechar sozinha no merge.
5. **Deploy só por PR.** Ninguém faz push direto na `main`. O merge na `main` dispara
   `.github/workflows/deploy.yml`, que compila e publica no branch `deploy`, e a Hostinger
   puxa o branch `deploy` automaticamente.
6. O PR só entra com o CI verde (`.github/workflows/ci.yml`).

## 2. Interface e movimento (obrigatório em todo elemento)

Use a skill **Design Motion Principles** (`.claude/skills/design-motion-principles/`,
origem: github.com/kylezantos/design-motion-principles). Contexto do projeto: **e-commerce** →
peso principal **Jakub Krehel** (polimento sutil), secundário **Emil Kowalski** (restrição em interações frequentes),
seletivo **Jhey Tompkins** (vitrine de produto).

Toda interface nova ou alterada precisa ter:

| Requisito | Como fazer aqui |
| --- | --- |
| **Skeleton** | `src/ui/Skeleton.tsx` (`CardSkeleton`) enquanto o conteúdo não chegou |
| **Lazy loading** | imagens com `src/ui/LazyImage.tsx` (lazy nativo + placeholder desfocado); partes pesadas com `React.lazy` + `Suspense` |
| **Animação de entrada** | opacidade + translateY + blur, mola sem quique (`enter` e `spring` em `src/ui/motion.ts`) |
| **Animação de saída** | mais sutil e mais rápida que a entrada (`enter.exit`), com `AnimatePresence` |
| **Carregamento** | `TopLoader` no fallback do `Suspense`, shimmer do skeleton |
| **Progresso** | `ScrollProgress` (barra do topo) e anel do `BackToTop` |
| **Movimento reduzido** | sempre respeitar `prefers-reduced-motion` (`useMotionSafe`, `MotionConfig reducedMotion="user"` e o bloco no fim de `styles.css`) |

Regras da skill que não podem ser quebradas:
- Anime só `transform`, `opacity` e `filter`. Nunca `width`, `height`, `top`, `left`, `margin`, `padding`.
- Nada de `ease`/`ease-in-out` puros: use as curvas de `src/ui/motion.ts` ou molas.
- Nunca comece de `scale(0)`; use 0.9 ou mais.
- Interações muito frequentes e atalhos de teclado não animam (ou animam o mínimo).
- Nada de animação em loop chamando atenção (pulsar, brilhar).
- Dropdowns e popovers abrem a partir do gatilho (`transform-origin`).

### As 10 animações de "site caro" (já existem — reutilize)

| # | Animação | Onde está |
| --- | --- | --- |
| 1 | Magnetic button | `src/ui/MagneticButton.tsx` |
| 2 | Cursor spotlight | `src/ui/CursorSpotlight.tsx` (hero) |
| 3 | Tilt card | `src/ui/TiltCard.tsx` (cards de produto) |
| 4 | Scroll reveal | `src/ui/Reveal.tsx` |
| 5 | Sticky nav | `src/app/Header.tsx` |
| 6 | Hover feedback | classe `.hover-feedback` e estados `:hover` em `styles.css` |
| 7 | Dropdown menu | `src/ui/Dropdown.tsx` (menu "Peças") |
| 8 | Custom cursor | `src/ui/CustomCursor.tsx` (só mouse) |
| 9 | Smooth scrolling | `scroll-behavior: smooth` + `scrollIntoView` |
| 10 | Back to top | `src/ui/BackToTop.tsx` |

## 3. Arquitetura (contrato verificado no CI)

```
src/
  domain/         regras de negócio puras: catálogo, sacola, WhatsApp, dados da loja
  ui/             componentes visuais genéricos e movimento (não conhecem o negócio)
  observability/  Sentry, Datadog, New Relic, OpenTelemetry e track() de eventos
  features/       catálogo e sacola (juntam domain + ui + observability)
  app/            monta a página
```

O contrato está em `.dependency-cruiser.cjs` (`npm run arch`):
`domain` não importa nada de fora; `ui` não importa `domain`/`features`/`app`/`observability`;
`observability` é isolada; `features` não importa `app`; sem ciclos.

## 4. Qualidade e testes (todos rodam no CI)

| Ferramenta | Comando | Para quê |
| --- | --- | --- |
| Biome | `npm run lint` / `npm run lint:fix` | lint e formatação |
| TypeScript | `npm run typecheck` | tipos |
| Arch contract (dependency-cruiser) | `npm run arch` | camadas da arquitetura |
| Knip | `npm run knip` | código, export e dependência sem uso |
| Commitlint + Husky | automático no commit | Conventional Commits |
| Vitest (unitário + integração) | `npm run test:coverage` | cobertura mínima 70% linhas |
| Codecov | CI | relatório de cobertura nos PRs |
| Playwright (end-to-end) | `npm run test:e2e` | compra completa no desktop e no celular |
| Stryker (mutação) | `npm run test:mutation` | qualidade dos testes do `domain` (mínimo 65%) |

Antes de abrir PR rode `npm run check`. Toda função nova em `domain` precisa de teste unitário;
todo fluxo novo de compra precisa de teste de integração ou e2e.

## 5. Observabilidade

`src/observability/index.ts` liga cada ferramenta só se a chave existir (veja `.env.example`):
Sentry (erros e performance), Datadog RUM, New Relic Browser e OpenTelemetry (OTLP/HTTP).
Eventos de negócio passam por `track()` em `src/observability/track.ts`
(`add_to_cart`, `whatsapp_inquiry`, `whatsapp_order`, `filter_category`, `open_product`).
Todo evento novo de venda deve usar `track()`. Uma ferramenta fora do ar nunca pode quebrar a venda.
As chaves ficam nos *secrets* do GitHub (ambiente `producao`), nunca no código.

## 6. Produtos novos

Quando a Avlys postar peças novas no Instagram: abra uma Issue `nova função`, adicione as fotos
(formato original, `.webp` 800 e 400 px, em `public/produtos/`) e a entrada em `src/domain/products.ts`
com `placeholder` (miniatura 16 px em base64) e `ratio`. Não invente preço nem descrição que não esteja no post.

### Marcas parceiras (ex.: Sarmanho)

Peças de outra marca ficam num arquivo próprio (`src/domain/sarmanho.ts`) com `brand: "Sarmanho"`,
sem `instagram` quando não há post, e com `gallery` para fotos extras. Elas aparecem no catálogo
(a busca acha pela marca) e na seção `<BrandShowcase>` com âncora `#sarmanho` e link no menu.
O detalhe dessas peças mostra "Peça original da marca X" e não promete garantia nem banho Magold.
Para outra marca, crie o arquivo dela e mais um `<BrandShowcase>` em `src/app/App.tsx`.

O vídeo da marca (`<BrandFilm>`, logo após a abertura) usa `public/video/` em duas larguras (1024 e 640),
sem áudio, com capa em webp. Ele toca sem som só quando aparece na tela, pausa ao sair dela,
e quem prefere menos movimento vê a capa e dá play pelo botão. Fotos em montagem de 4 vistas
são separadas em painéis: a capa da peça fica em 4:5 e as outras vistas vão para `gallery`.

## 7. Provador virtual

> Liga e desliga em `src/domain/features.ts` (`tryOn`). Com `false`, o botão das peças e o link do menu
> ficam travados e `/provador` mostra a loja. Bloqueado a pedido da loja em 25/12/2026.

- Código: `src/domain/tryon.ts` (lista de recortes + geometria pura, com testes), `src/features/tryon/`
  (`TryOn.tsx` interface, `draw.ts` desenho no canvas, `engine.ts` MediaPipe).
- O MediaPipe (`@mediapipe/tasks-vision`) só carrega quando a cliente abre o provador. O WASM é copiado
  no build para `/mediapipe/wasm` (plugin em `vite.config.ts`); os modelos vêm do endereço oficial do Google.
- A imagem da câmera nunca sai do aparelho. O `.htaccess` libera a câmera só para o próprio site
  (`Permissions-Policy: camera=(self)`) e envia `/provador` para o `index.html`.
- Peça nova no provador: recorte sem fundo em `public/provador/<id>.webp` (fundo removido, só uma peça,
  até 360 px) e uma entrada em `tryOnItems` com `ratio`, `size` (fração da largura do rosto para brincos
  e colares, da largura do dedo para anéis) e `anchor` (furo do brinco, argola do pingente, centro do anel).
- Endereços: botão "Experimentar no provador" no detalhe da peça e `/provador?peca=<id do recorte>`.
