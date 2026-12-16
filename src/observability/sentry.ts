import * as Sentry from "@sentry/react";
import { registerSink } from "./track";

export function initSentry(env: ImportMetaEnv): void {
  Sentry.init({
    dsn: env.VITE_SENTRY_DSN,
    environment: env.MODE,
    release: env.VITE_APP_VERSION,
    integrations: [Sentry.browserTracingIntegration()],
    tracesSampleRate: Number(env.VITE_SENTRY_TRACES_RATE || 0.2),
  });
  registerSink((event) => {
    Sentry.addBreadcrumb({ category: "negocio", message: event.name, data: event, level: "info" });
  });
}
