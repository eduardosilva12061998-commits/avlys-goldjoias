import { trace } from "@opentelemetry/api";
import { ZoneContextManager } from "@opentelemetry/context-zone";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { registerInstrumentations } from "@opentelemetry/instrumentation";
import { DocumentLoadInstrumentation } from "@opentelemetry/instrumentation-document-load";
import { FetchInstrumentation } from "@opentelemetry/instrumentation-fetch";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchSpanProcessor, WebTracerProvider } from "@opentelemetry/sdk-trace-web";
import { ATTR_SERVICE_NAME, ATTR_SERVICE_VERSION } from "@opentelemetry/semantic-conventions";
import { registerSink } from "./track";

export function initOtel(env: ImportMetaEnv): void {
  const provider = new WebTracerProvider({
    resource: resourceFromAttributes({
      [ATTR_SERVICE_NAME]: "avlys-goldjoias-site",
      [ATTR_SERVICE_VERSION]: env.VITE_APP_VERSION ?? "dev",
    }),
    spanProcessors: [new BatchSpanProcessor(new OTLPTraceExporter({ url: env.VITE_OTEL_EXPORTER_URL }))],
  });
  provider.register({ contextManager: new ZoneContextManager() });
  registerInstrumentations({
    instrumentations: [new DocumentLoadInstrumentation(), new FetchInstrumentation()],
  });
  const tracer = trace.getTracer("avlys-negocio");
  registerSink((event) => {
    const span = tracer.startSpan(`negocio.${event.name}`);
    for (const [k, v] of Object.entries(event)) span.setAttribute(`avlys.${k}`, String(v));
    span.end();
  });
}
