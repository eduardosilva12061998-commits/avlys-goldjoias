/**
 * Liga as ferramentas de observabilidade que tiverem chave configurada.
 * Sem chave, nada é carregado (cada SDK vem em um pedaço separado, sob demanda).
 * Variáveis: veja .env.example.
 */
export async function initObservability(env: ImportMetaEnv = import.meta.env): Promise<string[]> {
  const started: string[] = [];
  const tasks: Promise<void>[] = [];

  if (env.VITE_SENTRY_DSN) {
    tasks.push(
      import("./sentry").then(({ initSentry }) => {
        initSentry(env);
        started.push("sentry");
      }),
    );
  }
  if (env.VITE_DD_APPLICATION_ID && env.VITE_DD_CLIENT_TOKEN) {
    tasks.push(
      import("./datadog").then(({ initDatadog }) => {
        initDatadog(env);
        started.push("datadog");
      }),
    );
  }
  if (env.VITE_NR_LICENSE_KEY && env.VITE_NR_APPLICATION_ID && env.VITE_NR_ACCOUNT_ID) {
    tasks.push(
      import("./newrelic").then(({ initNewRelic }) => {
        initNewRelic(env);
        started.push("newrelic");
      }),
    );
  }
  if (env.VITE_OTEL_EXPORTER_URL) {
    tasks.push(
      import("./otel").then(({ initOtel }) => {
        initOtel(env);
        started.push("opentelemetry");
      }),
    );
  }

  const results = await Promise.allSettled(tasks);
  for (const r of results) {
    if (r.status === "rejected") console.warn("[observabilidade] falha ao iniciar:", r.reason);
  }
  return started;
}
