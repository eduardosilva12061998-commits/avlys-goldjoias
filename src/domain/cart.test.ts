import { describe, expect, it } from "vitest";
import { cartCount, cartReducer, MAX_QUANTITY } from "./cart";

describe("cartReducer", () => {
  it("adiciona um item novo com quantidade 1", () => {
    expect(cartReducer([], { type: "add", productId: "a" })).toEqual([{ productId: "a", quantity: 1 }]);
  });

  it("soma quantidade quando o item já existe, sem passar do limite", () => {
    let state = cartReducer([], { type: "add", productId: "a" });
    state = cartReducer(state, { type: "add", productId: "a" });
    expect(state).toEqual([{ productId: "a", quantity: 2 }]);
    const full = [{ productId: "a", quantity: MAX_QUANTITY }];
    expect(cartReducer(full, { type: "add", productId: "a" })[0]?.quantity).toBe(MAX_QUANTITY);
  });

  it("não mexe nos outros itens ao adicionar", () => {
    const state = [
      { productId: "a", quantity: 1 },
      { productId: "b", quantity: 3 },
    ];
    expect(cartReducer(state, { type: "add", productId: "a" })[1]).toEqual({ productId: "b", quantity: 3 });
  });

  it("remove item", () => {
    expect(cartReducer([{ productId: "a", quantity: 2 }], { type: "remove", productId: "a" })).toEqual([]);
  });

  it("define quantidade, arredonda, limita e remove quando zero", () => {
    const s = [{ productId: "a", quantity: 1 }];
    expect(cartReducer(s, { type: "setQuantity", productId: "a", quantity: 3.7 })).toEqual([{ productId: "a", quantity: 3 }]);
    expect(cartReducer(s, { type: "setQuantity", productId: "a", quantity: 99 })[0]?.quantity).toBe(MAX_QUANTITY);
    expect(cartReducer(s, { type: "setQuantity", productId: "a", quantity: 0 })).toEqual([]);
    expect(cartReducer(s, { type: "setQuantity", productId: "a", quantity: -1 })).toEqual([]);
  });

  it("setQuantity não altera outros itens", () => {
    const s = [
      { productId: "a", quantity: 1 },
      { productId: "b", quantity: 2 },
    ];
    expect(cartReducer(s, { type: "setQuantity", productId: "a", quantity: 5 })[1]).toEqual({ productId: "b", quantity: 2 });
  });

  it("limpa a sacola", () => {
    expect(cartReducer([{ productId: "a", quantity: 2 }], { type: "clear" })).toEqual([]);
  });

  it("conta o total de peças", () => {
    expect(cartCount([])).toBe(0);
    expect(
      cartCount([
        { productId: "a", quantity: 2 },
        { productId: "b", quantity: 3 },
      ]),
    ).toBe(5);
  });
});
