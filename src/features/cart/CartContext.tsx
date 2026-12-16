import type { ReactNode } from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from "react";
import { type CartAction, cartCount, cartReducer } from "../../domain/cart";
import type { CartLine } from "../../domain/types";
import { track } from "../../observability/track";

const STORAGE_KEY = "avlys:sacola";

interface CartValue {
  lines: CartLine[];
  count: number;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (productId: string) => void;
  dispatch: (action: CartAction) => void;
}

const CartContext = createContext<CartValue | null>(null);

function loadInitial(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as CartLine[]) : [];
    return Array.isArray(parsed) ? parsed.filter((l) => typeof l.productId === "string" && l.quantity > 0) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, dispatch] = useReducer(cartReducer, undefined, loadInitial);
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // armazenamento indisponível: a sacola continua funcionando em memória
    }
  }, [lines]);

  const add = useCallback((productId: string) => {
    dispatch({ type: "add", productId });
    track({ name: "add_to_cart", productId });
  }, []);

  const value = useMemo<CartValue>(
    () => ({
      lines,
      count: cartCount(lines),
      isOpen,
      open: () => setOpen(true),
      close: () => setOpen(false),
      add,
      dispatch,
    }),
    [lines, isOpen, add],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart precisa estar dentro de <CartProvider>");
  return ctx;
}
