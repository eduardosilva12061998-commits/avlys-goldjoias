import { BrowserAgent } from "@newrelic/browser-agent/loaders/browser-agent";
import { registerSink } from "./track";

export function initNewRelic(env: ImportMetaEnv): void {
  const agent = new BrowserAgent({
    init: { distributed_tracing: { enabled: true }, privacy: { cookies_enabled: true }, ajax: { deny_list: [] } },
    info: {
      beacon: "bam.nr-data.net",
      errorBeacon: "bam.nr-data.net",
      licenseKey: env.VITE_NR_LICENSE_KEY ?? "",
      applicationID: env.VITE_NR_APPLICATION_ID ?? "",
      sa: 1,
    },
    loader_config: {
      accountID: env.VITE_NR_ACCOUNT_ID ?? "",
      trustKey: env.VITE_NR_ACCOUNT_ID ?? "",
      agentID: env.VITE_NR_APPLICATION_ID ?? "",
      licenseKey: env.VITE_NR_LICENSE_KEY ?? "",
      applicationID: env.VITE_NR_APPLICATION_ID ?? "",
    },
  });
  registerSink((event) => {
    const { name, ...attrs } = event;
    agent.addPageAction(name, attrs);
  });
}
