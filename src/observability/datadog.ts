import { datadogRum } from "@datadog/browser-rum";
import { registerSink } from "./track";

export function initDatadog(env: ImportMetaEnv): void {
  datadogRum.init({
    applicationId: env.VITE_DD_APPLICATION_ID ?? "",
    clientToken: env.VITE_DD_CLIENT_TOKEN ?? "",
    site: env.VITE_DD_SITE || "datadoghq.com",
    service: "avlys-goldjoias-site",
    env: env.MODE,
    version: env.VITE_APP_VERSION,
    sessionSampleRate: 100,
    sessionReplaySampleRate: 0,
    trackUserInteractions: true,
    trackResources: true,
    trackLongTasks: true,
    defaultPrivacyLevel: "mask-user-input",
  });
  registerSink((event) => {
    const { name, ...context } = event;
    datadogRum.addAction(name, context);
  });
}
