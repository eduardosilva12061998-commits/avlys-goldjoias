import { describe, expect, it } from "vitest";
import { FACE, FINGERS, type Point, type TryOnItem } from "../../domain/tryon";
import { drawChain, drawPiece, type Memory, renderPiece } from "./draw";

/** Contexto 2D falso: registra as chamadas de desenho. */
function fakeCtx() {
  const calls: string[] = [];
  const draws: { x: number; y: number; w: number; h: number }[] = [];
  const grad = { addColorStop: () => undefined };
  const ctx = {
    save: () => calls.push("save"),
    restore: () => calls.push("restore"),
    translate: () => calls.push("translate"),
    rotate: () => calls.push("rotate"),
    beginPath: () => calls.push("beginPath"),
    moveTo: () => calls.push("moveTo"),
    quadraticCurveTo: () => calls.push("curve"),
    stroke: () => calls.push("stroke"),
    createLinearGradient: () => grad,
    drawImage: (_img: unknown, x: number, y: number, w: number, h: number) => {
      draws.push({ x, y, w, h });
    },
  } as unknown as CanvasRenderingContext2D;
  return { ctx, calls, draws };
}

const img = {} as HTMLImageElement;
const stud: TryOnItem = { id: "s", productId: "s", kind: "brinco", image: "", ratio: 2, size: 0.1, anchor: { x: 0.5, y: 0.5 } };
const pendant: TryOnItem = { ...stud, id: "p", kind: "colar", style: "pingente", size: 0.2, ratio: 1, anchor: { x: 0.5, y: 0 } };
const fullNecklace: TryOnItem = { ...pendant, id: "c", style: "colar", size: 1 };
const ring: TryOnItem = { ...stud, id: "r", kind: "anel", size: 1.5 };

/** Rosto normalizado (0..1) de frente. */
function face(): Point[] {
  const lm: Point[] = Array.from({ length: 468 }, () => ({ x: 0.5, y: 0.5 }));
  lm[FACE.leftEdge] = { x: 0.25, y: 0.4 };
  lm[FACE.rightEdge] = { x: 0.75, y: 0.4 };
  lm[FACE.forehead] = { x: 0.5, y: 0.2 };
  lm[FACE.chin] = { x: 0.5, y: 0.8 };
  lm[FACE.nose] = { x: 0.5, y: 0.5 };
  return lm;
}

function hand(): Point[] {
  const lm: Point[] = Array.from({ length: 21 }, () => ({ x: 0, y: 0 }));
  for (const [mcp, pip] of Object.values(FINGERS)) {
    lm[mcp] = { x: 0.2 + mcp * 0.02, y: 0.6 };
    lm[pip] = { x: 0.2 + mcp * 0.02, y: 0.4 };
  }
  return lm;
}

describe("desenho do provador", () => {
  it("desenha a peça com o ponto de encaixe na posição pedida", () => {
    const { ctx, calls, draws } = fakeCtx();
    drawPiece(ctx, img, stud, { x: 50, y: 60, width: 40, angle: 0.2 });
    expect(calls).toEqual(["save", "translate", "rotate", "restore"]);
    expect(draws[0]).toEqual({ x: -20, y: -10, w: 40, h: 20 });
  });

  it("desenha o fio do colar em duas curvas", () => {
    const { ctx, calls } = fakeCtx();
    drawChain(ctx, { x: 0, y: 0 }, { x: 100, y: 0 }, { x: 50, y: 80 }, 200);
    expect(calls.filter((c) => c === "curve")).toHaveLength(2);
    expect(calls.filter((c) => c === "stroke")).toHaveLength(2);
  });

  it("brincos: um em cada orelha", () => {
    const { ctx, draws } = fakeCtx();
    const ok = renderPiece({ ctx, img, item: stud, landmarks: face(), width: 400, height: 400, scale: 1, finger: "anelar" });
    expect(ok).toBe(true);
    expect(draws).toHaveLength(2);
  });

  it("pingente com fio e colar inteiro sem fio", () => {
    const a = fakeCtx();
    expect(renderPiece({ ctx: a.ctx, img, item: pendant, landmarks: face(), width: 400, height: 400, scale: 1, finger: "anelar" })).toBe(
      true,
    );
    expect(a.calls).toContain("curve");
    const b = fakeCtx();
    expect(
      renderPiece({ ctx: b.ctx, img, item: fullNecklace, landmarks: face(), width: 400, height: 400, scale: 1, finger: "anelar" }),
    ).toBe(true);
    expect(b.calls).not.toContain("curve");
    expect(b.draws).toHaveLength(1);
  });

  it("anel no dedo escolhido, com suavização entre quadros", () => {
    const { ctx, draws } = fakeCtx();
    const memory: Memory = new Map();
    const args = { ctx, img, item: ring, landmarks: hand(), width: 400, height: 400, scale: 1, finger: "medio" as const, memory };
    expect(renderPiece(args)).toBe(true);
    expect(renderPiece(args)).toBe(true);
    expect(draws).toHaveLength(2);
    expect(memory.has("anel")).toBe(true);
  });

  it("devolve false quando não acha rosto ou mão", () => {
    const { ctx } = fakeCtx();
    expect(renderPiece({ ctx, img, item: stud, landmarks: [], width: 400, height: 400, scale: 1, finger: "anelar" })).toBe(false);
    expect(renderPiece({ ctx, img, item: ring, landmarks: [], width: 400, height: 400, scale: 1, finger: "anelar" })).toBe(false);
  });
});
