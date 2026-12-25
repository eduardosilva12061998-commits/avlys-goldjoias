/** Eventos de negócio enviados para as ferramentas de observabilidade que estiverem ligadas. */
export type BusinessEvent =
  | { name: "add_to_cart"; productId: string }
  | { name: "whatsapp_inquiry"; productId: string }
  | { name: "whatsapp_order"; items: number }
  | { name: "filter_category"; category: string }
  | { name: "open_product"; productId: string }
  | { name: "tryon_open"; productId: string }
  | { name: "tryon_start"; productId: string }
  | { name: "tryon_photo"; productId: string }
  | { name: "tryon_capture"; productId: string }
  | { name: "brand_video_play"; brand: string };

type Sink = (event: BusinessEvent) => void;
const sinks: Sink[] = [];

export function registerSink(sink: Sink): void {
  sinks.push(sink);
}

export function track(event: BusinessEvent): void {
  for (const sink of sinks) {
    try {
      sink(event);
    } catch {
      // uma ferramenta com falha nunca pode quebrar a venda
    }
  }
}
