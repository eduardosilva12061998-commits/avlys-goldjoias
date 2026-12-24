import {
  earringPlacements,
  type FaceFrame,
  type Finger,
  faceFrame,
  necklacePath,
  necklacePlacement,
  type Placement,
  type Point,
  ringPlacement,
  smooth,
  type TryOnItem,
  toPixels,
} from "../../domain/tryon";

/** Desenha um recorte com o ponto de encaixe sobre (x, y), girado e com sombra leve para assentar na pele. */
export function drawPiece(ctx: CanvasRenderingContext2D, img: HTMLImageElement, item: TryOnItem, p: Placement): void {
  const w = p.width;
  const h = w / item.ratio;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  ctx.shadowColor = "rgba(20, 12, 4, 0.35)";
  ctx.shadowBlur = Math.max(2, w * 0.06);
  ctx.shadowOffsetY = Math.max(1, w * 0.03);
  ctx.drawImage(img, -item.anchor.x * w, -item.anchor.y * h, w, h);
  ctx.restore();
}

/** Fio dourado do pingente: curva das laterais do pescoço até a argola. */
export function drawChain(ctx: CanvasRenderingContext2D, start: Point, end: Point, bottom: Point, faceWidth: number): void {
  const lineWidth = Math.max(1.2, faceWidth * 0.009);
  const ctrlL = { x: start.x + (bottom.x - start.x) * 0.15, y: bottom.y + (bottom.y - start.y) * 0.05 };
  const ctrlR = { x: end.x + (bottom.x - end.x) * 0.15, y: bottom.y + (bottom.y - end.y) * 0.05 };
  ctx.save();
  ctx.lineCap = "round";
  const grad = ctx.createLinearGradient(start.x, start.y, end.x, bottom.y);
  grad.addColorStop(0, "#f4dc8f");
  grad.addColorStop(0.5, "#c9962f");
  grad.addColorStop(1, "#f6e3a1");
  ctx.shadowColor = "rgba(20, 12, 4, 0.3)";
  ctx.shadowBlur = lineWidth * 1.5;
  ctx.strokeStyle = grad;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.quadraticCurveTo(ctrlL.x, ctrlL.y, bottom.x, bottom.y);
  ctx.quadraticCurveTo(ctrlR.x, ctrlR.y, end.x, end.y);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255, 250, 225, 0.55)";
  ctx.lineWidth = lineWidth * 0.35;
  ctx.stroke();
  ctx.restore();
}

/** Guarda as últimas posições para suavizar o tremor entre quadros. */
export type Memory = Map<string, Placement>;

interface RenderArgs {
  ctx: CanvasRenderingContext2D;
  img: HTMLImageElement;
  item: TryOnItem;
  landmarks: readonly Point[];
  width: number;
  height: number;
  scale: number;
  finger: Finger;
  memory?: Memory;
}

const keep = (memory: Memory | undefined, key: string, p: Placement): Placement => {
  if (!memory) return p;
  const s = smooth(memory.get(key), p);
  memory.set(key, s);
  return s;
};

/** Desenha a peça escolhida a partir dos pontos detectados. Devolve false quando não deu para encaixar. */
export function renderPiece({ ctx, img, item, landmarks, width, height, scale, finger, memory }: RenderArgs): boolean {
  const pts = toPixels(landmarks, width, height);
  if (item.kind === "anel") {
    const p = ringPlacement(pts, item, finger, scale);
    if (!p) return false;
    drawPiece(ctx, img, item, keep(memory, "anel", p));
    return true;
  }
  const f: FaceFrame | null = faceFrame(pts);
  if (!f) return false;
  if (item.kind === "brinco") {
    const list = earringPlacements(f, item, scale);
    for (const [i, p] of list.entries()) drawPiece(ctx, img, item, keep(memory, `brinco-${list.length}-${i}`, p));
    return list.length > 0;
  }
  const p = keep(memory, "colar", necklacePlacement(f, item, scale));
  if (item.style !== "colar") {
    const path = necklacePath(f, scale);
    drawChain(ctx, path.start, path.end, { x: p.x, y: p.y }, f.width);
  }
  drawPiece(ctx, img, item, p);
  return true;
}
