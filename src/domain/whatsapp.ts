import { findProduct } from "./catalog";
import { store } from "./store";
import type { CartLine, Product } from "./types";

export function whatsappLink(message: string, phone: string = store.whatsapp): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function productInquiryMessage(product: Product): string {
  const marca = product.brand ? ` da marca ${product.brand}` : "";
  return `Olá, Avlys Gold Jóias! Quero saber o preço e a disponibilidade da peça "${product.name}"${marca}. Vi no site.`;
}

export function orderMessage(lines: readonly CartLine[], list?: readonly Product[]): string {
  const items = lines
    .map((l) => {
      const p = findProduct(l.productId, list);
      return p ? `• ${l.quantity}x ${p.name}${p.brand ? ` (${p.brand})` : ""}` : null;
    })
    .filter((x): x is string => x !== null);
  if (items.length === 0) return "Olá, Avlys Gold Jóias! Quero conhecer as peças disponíveis.";
  return [
    "Olá, Avlys Gold Jóias! Quero fazer este pedido pelo site:",
    "",
    ...items,
    "",
    "Pode me passar os valores e a forma de entrega? Pagamento: Pix, cartão ou dinheiro.",
  ].join("\n");
}
