import { describe, expect, it, vi } from "vitest";
import { registerSink, track } from "./track";

describe("track", () => {
  it("envia o evento para todas as ferramentas e isola falhas", () => {
    const ok = vi.fn();
    registerSink(() => {
      throw new Error("fora do ar");
    });
    registerSink(ok);
    expect(() => track({ name: "add_to_cart", productId: "x" })).not.toThrow();
    expect(ok).toHaveBeenCalledWith({ name: "add_to_cart", productId: "x" });
  });
});
