import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { findProduct } from "./catalog";
import {
  clampScale,
  dist,
  earlobes,
  earringPlacements,
  FACE,
  faceFrame,
  itemsOfKind,
  lerp,
  MAX_SCALE,
  MIN_SCALE,
  necklacePath,
  necklacePlacement,
  type Point,
  preferredFacing,
  ringPlacement,
  smooth,
  TRYON_KINDS,
  type TryOnItem,
  toPixels,
  tryOnFor,
  tryOnItems,
} from "./tryon";

/** Rosto de frente, sem inclinação: laterais em x=100 e x=300, testa y=100, queixo y=400, nariz no meio. */
function face(over: Partial<Record<number, Point>> = {}): Point[] {
  const lm: Point[] = Array.from({ length: 468 }, () => ({ x: 200, y: 250 }));
  lm[FACE.leftEdge] = { x: 100, y: 200 };
  lm[FACE.rightEdge] = { x: 300, y: 200 };
  lm[FACE.forehead] = { x: 200, y: 100 };
  lm[FACE.chin] = { x: 200, y: 400 };
  lm[FACE.nose] = { x: 200, y: 250 };
  for (const [k, v] of Object.entries(over)) if (v) lm[Number(k)] = v;
  return lm;
}

/** Mão aberta com os dedos para cima: bases em y=300, juntas em y=200. */
function hand(): Point[] {
  const lm: Point[] = Array.from({ length: 21 }, () => ({ x: 0, y: 0 }));
  const bases: Record<number, number> = { 5: 100, 9: 140, 13: 180, 17: 220 };
  for (const [mcp, x] of Object.entries(bases)) {
    lm[Number(mcp)] = { x, y: 300 };
    lm[Number(mcp) + 1] = { x, y: 200 };
  }
  return lm;
}

const stud: TryOnItem = { id: "s", productId: "s", kind: "brinco", image: "", ratio: 1, size: 0.1, anchor: { x: 0.5, y: 0.5 } };
const ring: TryOnItem = { ...stud, id: "r", kind: "anel", size: 1.5 };
const pendant: TryOnItem = { ...stud, id: "p", kind: "colar", style: "pingente", size: 0.2 };
const full: TryOnItem = { ...pendant, id: "c", style: "colar", size: 1 };

describe("provador: catálogo de peças", () => {
  it("cada recorte aponta para uma peça real e tem arquivo em public/provador", () => {
    const ids = new Set(tryOnItems.map((i) => i.id));
    expect(ids.size).toBe(tryOnItems.length);
    for (const i of tryOnItems) {
      expect(findProduct(i.productId)).toBeDefined();
      expect(existsSync(join("public", i.image))).toBe(true);
      expect(i.ratio).toBeGreaterThan(0.3);
      expect(i.ratio).toBeLessThan(2);
      expect(i.anchor.x).toBeGreaterThanOrEqual(0);
      expect(i.anchor.y).toBeLessThanOrEqual(1);
    }
  });

  it("tem os três tipos e acha os recortes de cada peça", () => {
    expect(TRYON_KINDS.map((k) => k.id)).toEqual(["brinco", "colar", "anel"]);
    for (const k of TRYON_KINDS) expect(itemsOfKind(k.id).length).toBeGreaterThan(0);
    expect(
      tryOnFor("sarmanho-conjunto-quadrado")
        .map((i) => i.kind)
        .sort(),
    ).toEqual(["brinco", "colar"]);
    expect(tryOnFor("nao-existe")).toEqual([]);
    expect(itemsOfKind("anel", [stud, ring])).toEqual([ring]);
  });

  it("indica a câmera certa para cada tipo", () => {
    expect(preferredFacing("brinco")).toBe("user");
    expect(preferredFacing("colar")).toBe("user");
    expect(preferredFacing("anel")).toBe("environment");
  });
});

describe("provador: geometria", () => {
  it("converte pontos normalizados em pixels e mede distâncias", () => {
    expect(toPixels([{ x: 0.5, y: 0.25 }], 400, 800)).toEqual([{ x: 200, y: 200 }]);
    expect(dist({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
    expect(lerp({ x: 0, y: 0 }, { x: 10, y: 20 }, 0.5)).toEqual({ x: 5, y: 10 });
  });

  it("mede o rosto de frente: largura, altura, sem inclinação nem giro", () => {
    const f = faceFrame(face());
    expect(f).not.toBeNull();
    if (!f) return;
    expect(f.width).toBe(200);
    expect(f.height).toBe(300);
    expect(f.roll).toBeCloseTo(0);
    expect(f.yaw).toBeCloseTo(0);
    expect(f.down.y).toBeCloseTo(1);
    expect(f.right.x).toBeCloseTo(1);
    expect(f.center).toEqual({ x: 200, y: 200 });
  });

  it("recusa rosto incompleto ou degenerado", () => {
    expect(faceFrame([])).toBeNull();
    const flat = face({ [FACE.rightEdge]: { x: 100, y: 200 } });
    expect(faceFrame(flat)).toBeNull();
    const noHeight = face({ [FACE.forehead]: { x: 200, y: 400 } });
    expect(faceFrame(noHeight)).toBeNull();
  });

  it("acompanha a cabeça inclinada", () => {
    const f = faceFrame(face({ [FACE.leftEdge]: { x: 100, y: 200 }, [FACE.rightEdge]: { x: 300, y: 400 } }));
    expect(f?.roll).toBeCloseTo(Math.PI / 4);
  });

  it("coloca os brincos abaixo e para fora das laterais, simétricos", () => {
    const f = faceFrame(face());
    if (!f) throw new Error("sem rosto");
    const { left, right } = earlobes(f);
    expect(left?.y).toBeCloseTo(200 + 0.2 * 300);
    expect(left?.x).toBeCloseTo(100 - 0.04 * 200);
    expect(right?.x).toBeCloseTo(300 + 0.04 * 200);
    expect(right?.y).toBeCloseTo(left?.y ?? 0);
    const list = earringPlacements(f, stud, 1.5);
    expect(list).toHaveLength(2);
    expect(list[0]?.width).toBeCloseTo(200 * 0.1 * 1.5);
    expect(list[0]?.angle).toBeCloseTo(0);
  });

  it("esconde o brinco da orelha que some quando o rosto vira", () => {
    const virado = faceFrame(face({ [FACE.nose]: { x: 280, y: 250 } }));
    if (!virado) throw new Error("sem rosto");
    expect(virado.yaw).toBeGreaterThan(0.45);
    expect(earlobes(virado).right).toBeNull();
    expect(earlobes(virado).left).not.toBeNull();
    expect(earringPlacements(virado, stud)).toHaveLength(1);
    const outro = faceFrame(face({ [FACE.nose]: { x: 120, y: 250 } }));
    if (!outro) throw new Error("sem rosto");
    expect(earlobes(outro).left).toBeNull();
    expect(earlobes(outro).right).not.toBeNull();
  });

  it("pendura o colar abaixo do queixo, entre as laterais do pescoço", () => {
    const f = faceFrame(face());
    if (!f) throw new Error("sem rosto");
    const path = necklacePath(f);
    expect(path.start.y).toBeCloseTo(400 + 0.16 * 300);
    expect(path.start.x).toBeCloseTo(200 - 72);
    expect(path.end.x).toBeCloseTo(200 + 72);
    expect(path.bottom.y).toBeCloseTo(400 + 0.46 * 300);
    expect(necklacePath(f, 1.5).bottom.y).toBeGreaterThan(path.bottom.y);
    const p = necklacePlacement(f, pendant);
    expect(p.y).toBeCloseTo(path.bottom.y);
    expect(p.width).toBeCloseTo(40);
    const c = necklacePlacement(f, full);
    expect(c.y).toBeCloseTo(400 + 0.18 * 300);
    expect(c.width).toBeCloseTo(200);
  });

  it("encaixa o anel entre a base e a primeira junta, na direção do dedo", () => {
    const p = ringPlacement(hand(), ring);
    expect(p).not.toBeNull();
    if (!p) return;
    expect(p.x).toBeCloseTo(180);
    expect(p.y).toBeCloseTo(300 - 0.38 * 100);
    expect(p.angle).toBeCloseTo(0);
    expect(p.width).toBeCloseTo((120 / 4) * 1.5);
    expect(ringPlacement(hand(), ring, "indicador")?.x).toBeCloseTo(100);
    expect(ringPlacement(hand(), ring, "anelar", 2)?.width).toBeCloseTo((120 / 4) * 1.5 * 2);
    expect(ringPlacement([], ring)).toBeNull();
    const fechada = hand().map(() => ({ x: 10, y: 10 }));
    expect(ringPlacement(fechada, ring)).toBeNull();
  });

  it("suaviza o tremor sem dar a volta errada no ângulo", () => {
    const a = { x: 0, y: 0, width: 10, angle: 0 };
    const b = { x: 10, y: 10, width: 20, angle: 1 };
    expect(smooth(undefined, b)).toEqual(b);
    const s = smooth(a, b, 0.5);
    expect(s).toEqual({ x: 5, y: 5, width: 15, angle: 0.5 });
    const quase = smooth({ ...a, angle: Math.PI - 0.1 }, { ...a, angle: -Math.PI + 0.1 }, 0.5);
    expect(Math.abs(quase.angle)).toBeCloseTo(Math.PI);
    const volta = smooth({ ...a, angle: -Math.PI + 0.1 }, { ...a, angle: Math.PI - 0.1 }, 0.5);
    expect(Math.abs(volta.angle)).toBeCloseTo(Math.PI);
  });

  it("limita o ajuste de tamanho", () => {
    expect(clampScale(0.1)).toBe(MIN_SCALE);
    expect(clampScale(9)).toBe(MAX_SCALE);
    expect(clampScale(1.234)).toBe(1.23);
  });
});
