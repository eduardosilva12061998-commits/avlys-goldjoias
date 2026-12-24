import { products } from "./products";
import type { CategoryId, Product, ProductPhoto } from "./types";

export interface Category {
  id: CategoryId;
  label: string;
}

export const categories: readonly Category[] = [
  { id: "brincos", label: "Brincos" },
  { id: "aneis", label: "Anéis" },
  { id: "colares", label: "Colares" },
  { id: "pulseiras", label: "Pulseiras" },
  { id: "masculino", label: "Masculino" },
  { id: "prata", label: "Prata 925" },
  { id: "combos", label: "Combos e presentes" },
];

export type CategoryFilter = CategoryId | "todos";

export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function filterProducts(list: readonly Product[], category: CategoryFilter, query = ""): Product[] {
  const q = normalize(query);
  return list.filter((p) => {
    if (category !== "todos" && p.category !== category) return false;
    if (!q) return true;
    return normalize(`${p.name} ${p.description} ${p.brand ?? ""}`).includes(q);
  });
}

export function countByCategory(list: readonly Product[]): Record<CategoryFilter, number> {
  const counts = { todos: list.length } as Record<CategoryFilter, number>;
  for (const c of categories) counts[c.id] = 0;
  for (const p of list) counts[p.category] += 1;
  return counts;
}

export function findProduct(id: string, list: readonly Product[] = products): Product | undefined {
  return list.find((p) => p.id === id);
}

export function categoryLabel(id: CategoryId): string {
  return categories.find((c) => c.id === id)?.label ?? id;
}

/** Proporção do quadro das fotos nos cards (4:5, a do feed do Instagram). */
export const CARD_RATIO = 0.8;

/**
 * Como encaixar a foto no quadro 4:5 sem esconder a peça:
 * perto de 4:5 preenche o quadro ("cover", corte mínimo);
 * muito diferente (quadrada, vertical de story) mostra a foto inteira ("contain").
 */
export function imageFit(ratio: number, frame: number = CARD_RATIO): "cover" | "contain" {
  return Math.abs(ratio - frame) <= 0.08 + 1e-9 ? "cover" : "contain";
}

export const featuredProducts = (list: readonly Product[] = products): Product[] => list.filter((p) => p.featured);

/** Peças de uma marca parceira (por exemplo "Sarmanho"), na ordem do catálogo. */
export const brandProducts = (brand: string, list: readonly Product[] = products): Product[] =>
  list.filter((p) => p.brand !== undefined && normalize(p.brand) === normalize(brand));

/** Todas as fotos da peça: a principal primeiro, depois a galeria. */
export function productPhotos(p: Product): ProductPhoto[] {
  return [{ image: p.image, imageSmall: p.imageSmall, placeholder: p.placeholder, ratio: p.ratio }, ...(p.gallery ?? [])];
}
