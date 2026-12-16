/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_VERSION?: string;
  readonly VITE_SENTRY_DSN?: string;
  readonly VITE_SENTRY_TRACES_RATE?: string;
  readonly VITE_DD_APPLICATION_ID?: string;
  readonly VITE_DD_CLIENT_TOKEN?: string;
  readonly VITE_DD_SITE?: string;
  readonly VITE_NR_LICENSE_KEY?: string;
  readonly VITE_NR_APPLICATION_ID?: string;
  readonly VITE_NR_ACCOUNT_ID?: string;
  readonly VITE_OTEL_EXPORTER_URL?: string;
}
