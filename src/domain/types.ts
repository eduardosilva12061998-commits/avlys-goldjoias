export type CategoryId = "brincos" | "aneis" | "colares" | "pulseiras" | "masculino" | "prata" | "combos";

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  description: string;
  featured: boolean;
  image: string;
  imageSmall: string;
  placeholder: string;
  instagram: string;
  /** largura / altura da foto original do post */
  ratio: number;
}

export interface CartLine {
  productId: string;
  quantity: number;
}
