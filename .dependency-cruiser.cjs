/**
 * Contrato de arquitetura (arch contract). Camadas:
 *   domain        regras de negócio puras (catálogo, sacola, WhatsApp). Não importa nada de fora.
 *   ui            componentes visuais genéricos e movimento. Não conhece o negócio.
 *   observability ferramentas de monitoramento. Não conhece UI nem features.
 *   features      junta domain + ui + observability (catálogo, sacola).
 *   app           monta a página. Só ele importa features.
 */
module.exports = {
  forbidden: [
    {
      name: "domain-e-puro",
      severity: "error",
      comment: "domain não pode depender de React, UI, features, app ou observabilidade",
      from: { path: "^src/domain" },
      to: { path: "^src/(ui|features|app|observability)|node_modules/(react|motion)" },
    },
    {
      name: "ui-nao-conhece-negocio",
      severity: "error",
      from: { path: "^src/ui" },
      to: { path: "^src/(domain|features|app|observability)" },
    },
    {
      name: "observabilidade-isolada",
      severity: "error",
      from: { path: "^src/observability" },
      to: { path: "^src/(domain|ui|features|app)" },
    },
    {
      name: "features-nao-importam-app",
      severity: "error",
      from: { path: "^src/features" },
      to: { path: "^src/app" },
    },
    {
      name: "sem-ciclos",
      severity: "error",
      from: {},
      to: { circular: true },
    },
    {
      name: "sem-orfaos",
      severity: "warn",
      from: { orphan: true, pathNot: ["\\.d\\.ts$", "\\.test\\.tsx?$", "(^|/)[^/]+\\.config\\.[cm]?[jt]s$", "^tests/"] },
      to: {},
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsConfig: { fileName: "tsconfig.app.json" },
    tsPreCompilationDeps: true,
    exclude: { path: "\\.test\\.tsx?$" },
  },
};
