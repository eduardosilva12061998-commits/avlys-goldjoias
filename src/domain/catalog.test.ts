import { describe, expect, it } from "vitest";
import {
  CARD_RATIO,
  categories,
  categoryLabel,
  countByCategory,
  featuredProducts,
  filterProducts,
  findProduct,
  imageFit,
  normalize,
} from "./catalog";
import { products } from "./products";
import type { Product } from "./types";

const make = (over: Partial<Product>): Product => ({
  id: "x",
  name: "Peça",
  category: "brincos",
  description: "",
  featured: false,
  image: "",
  imageSmall: "",
  placeholder: "",
  instagram: "",
  ratio: 0.8,
  ...over,
});

const list = [
  make({ id: "1", name: "Brinco Coração", category: "brincos", description: "pedras brilhantes" }),
  make({ id: "2", name: "Anel Elegância", category: "aneis", featured: true }),
  make({ id: "3", name: "Corrente Prata 925", category: "prata", description: "não escurece" }),
];

describe("catálogo", () => {
  it("normaliza acentos e caixa", () => {
    expect(normalize("  Coração ÉLEGÂNCIA ")).toBe("coracao elegancia");
  });

  it("filtra por categoria", () => {
    expect(filterProducts(list, "aneis").map((p) => p.id)).toEqual(["2"]);
    expect(filterProducts(list, "todos")).toHaveLength(3);
  });

  it("busca no nome e na descrição, sem acento", () => {
    expect(filterProducts(list, "todos", "coracao").map((p) => p.id)).toEqual(["1"]);
    expect(filterProducts(list, "todos", "ESCURECE").map((p) => p.id)).toEqual(["3"]);
    expect(filterProducts(list, "brincos", "prata")).toEqual([]);
    expect(filterProducts(list, "todos", "   ")).toHaveLength(3);
  });

  it("conta peças por categoria", () => {
    const c = countByCategory(list);
    expect(c.todos).toBe(3);
    expect(c.brincos).toBe(1);
    expect(c.masculino).toBe(0);
  });

  it("acha produto, rótulo e destaques", () => {
    expect(findProduct("3", list)?.name).toBe("Corrente Prata 925");
    expect(findProduct("nao-existe", list)).toBeUndefined();
    expect(categoryLabel("prata")).toBe("Prata 925");
    expect(featuredProducts(list).map((p) => p.id)).toEqual(["2"]);
  });

  it("todos os produtos reais têm categoria válida, foto e id único", () => {
    const ids = new Set(products.map((p) => p.id));
    expect(ids.size).toBe(products.length);
    const valid = new Set(categories.map((c) => c.id));
    for (const p of products) {
      expect(valid.has(p.category)).toBe(true);
      expect(p.image).toMatch(/^\/produtos\/.+\.webp$/);
      expect(p.instagram).toMatch(/^https:\/\/www\.instagram\.com\/p\//);
    }
    expect(featuredProducts().length).toBeGreaterThan(0);
  });

  it("encaixa a foto sem esconder a peça: preenche perto de 4:5, mostra inteira no resto", () => {
    expect(CARD_RATIO).toBe(0.8);
    expect(imageFit(0.8)).toBe("cover");
    expect(imageFit(0.75)).toBe("cover");
    expect(imageFit(0.88)).toBe("cover");
    expect(imageFit(0.72)).toBe("cover");
    expect(imageFit(0.71)).toBe("contain");
    expect(imageFit(0.89)).toBe("contain");
    expect(imageFit(1)).toBe("contain");
    expect(imageFit(0.5625)).toBe("contain");
    expect(imageFit(1, 1)).toBe("cover");
  });

  it("toda peça real guarda a proporção da foto original", () => {
    for (const p of products) {
      expect(p.ratio).toBeGreaterThan(0.4);
      expect(p.ratio).toBeLessThan(1.6);
      expect(p.image).toMatch(/-800\.webp$/);
    }
  });
});
