import { products } from "./products";
import type { CategoryId, Product } from "./types";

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
    return normalize(`${p.name} ${p.description}`).includes(q);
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

export const featuredProducts = (list: readonly Product[] = products): Product[] => list.filter((p) => p.featured);
