import { describe, expect, it } from "vitest";
import { store } from "./store";
import type { Product } from "./types";
import { orderMessage, productInquiryMessage, whatsappLink } from "./whatsapp";

const p: Product = {
  id: "p1",
  name: "Brinco Sol & Lua",
  category: "brincos",
  description: "",
  featured: false,
  image: "",
  imageSmall: "",
  placeholder: "",
  instagram: "",
  ratio: 0.8,
};

describe("WhatsApp", () => {
  it("monta o link com o número da loja e a mensagem codificada", () => {
    const link = whatsappLink("Olá & tchau");
    expect(link).toBe(`https://wa.me/${store.whatsapp}?text=Ol%C3%A1%20%26%20tchau`);
  });

  it("mensagem de consulta cita a peça", () => {
    expect(productInquiryMessage(p)).toContain('"Brinco Sol & Lua"');
  });

  it("mensagem do pedido lista as peças e ignora ids desconhecidos", () => {
    const msg = orderMessage(
      [
        { productId: "p1", quantity: 2 },
        { productId: "sumiu", quantity: 1 },
      ],
      [p],
    );
    expect(msg).toContain("• 2x Brinco Sol & Lua");
    expect(msg).not.toContain("sumiu");
    expect(msg.split("\n")[0]).toContain("fazer este pedido");
  });

  it("sacola vazia vira mensagem de interesse", () => {
    expect(orderMessage([], [p])).toBe("Olá, Avlys Gold Jóias! Quero conhecer as peças disponíveis.");
  });

  it("peças de marca parceira levam a marca na consulta e no pedido", () => {
    const s = { ...p, id: "s1", name: "Anel Cupcake", brand: "Sarmanho" };
    expect(productInquiryMessage(s)).toContain('"Anel Cupcake" da marca Sarmanho');
    expect(productInquiryMessage(p)).not.toContain("da marca");
    expect(orderMessage([{ productId: "s1", quantity: 1 }], [s])).toContain("• 1x Anel Cupcake (Sarmanho)");
  });
});
