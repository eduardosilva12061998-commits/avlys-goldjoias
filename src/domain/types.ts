export type CategoryId = "brincos" | "aneis" | "colares" | "pulseiras" | "masculino" | "prata" | "combos";

export interface ProductPhoto {
  image: string;
  imageSmall: string;
  placeholder: string;
  /** largura / altura da foto original */
  ratio: number;
}

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  description: string;
  featured: boolean;
  image: string;
  imageSmall: string;
  placeholder: string;
  /** link do post no Instagram da loja (peças de outras marcas podem não ter) */
  instagram?: string;
  /** marca da peça quando não é a linha Magold da loja, por exemplo "Sarmanho" */
  brand?: string;
  /** fotos extras mostradas no detalhe da peça */
  gallery?: readonly ProductPhoto[];
  /** largura / altura da foto original do post */
  ratio: number;
}

export interface CartLine {
  productId: string;
  quantity: number;
}
