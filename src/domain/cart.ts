import type { CartLine } from "./types";

export const MAX_QUANTITY = 10;

export type CartAction =
  | { type: "add"; productId: string }
  | { type: "remove"; productId: string }
  | { type: "setQuantity"; productId: string; quantity: number }
  | { type: "clear" };

export function cartReducer(state: readonly CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case "add": {
      const existing = state.find((l) => l.productId === action.productId);
      if (!existing) return [...state, { productId: action.productId, quantity: 1 }];
      return state.map((l) => (l.productId === action.productId ? { ...l, quantity: Math.min(MAX_QUANTITY, l.quantity + 1) } : l));
    }
    case "remove":
      return state.filter((l) => l.productId !== action.productId);
    case "setQuantity": {
      if (action.quantity <= 0) return state.filter((l) => l.productId !== action.productId);
      const quantity = Math.min(MAX_QUANTITY, Math.floor(action.quantity));
      return state.map((l) => (l.productId === action.productId ? { ...l, quantity } : l));
    }
    case "clear":
      return [];
  }
}

export function cartCount(state: readonly CartLine[]): number {
  return state.reduce((sum, l) => sum + l.quantity, 0);
}
