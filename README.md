# Avlys Gold Jóias · site de vendas

Site da **Avlys Gold Jóias** (semijoias Magold banhadas a ouro, garantia de 2 anos), feito para vender as peças do
Instagram [@avlys_goldjoias](https://www.instagram.com/avlys_goldjoias/). O cliente escolhe as peças, monta a sacola e
finaliza o pedido no WhatsApp **(99) 98445-2072**.

[![CI](https://github.com/eduardosilva12061998-commits/avlys-goldjoias/actions/workflows/ci.yml/badge.svg)](https://github.com/eduardosilva12061998-commits/avlys-goldjoias/actions/workflows/ci.yml)
[![codecov](https://codecov.io/gh/eduardosilva12061998-commits/avlys-goldjoias/graph/badge.svg)](https://codecov.io/gh/eduardosilva12061998-commits/avlys-goldjoias)

## Rodar

```bash
npm ci
npm run dev        # http://localhost:5173
npm run check      # lint, tipos, arquitetura, knip e testes com cobertura
npm run test:e2e   # Playwright
```

## Como trabalhamos

Leia **[AGENTS.md](./AGENTS.md)**: Issue para cada tarefa (Correção, Melhoria ou Nova função), PR mencionando a Issue,
deploy na Hostinger só pelo merge na `main`.

## Stack

React 19 + TypeScript + Vite · Motion · Biome · Commitlint + Husky · Knip · Stryker · dependency-cruiser ·
Vitest + Testing Library · Playwright · Codecov · Sentry · Datadog RUM · New Relic · OpenTelemetry.
