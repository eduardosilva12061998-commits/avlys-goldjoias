/**
 * Provador virtual: quais peças dá para provar e onde cada uma se encaixa no corpo.
 * Só geometria pura (sem DOM, sem câmera): os pontos vêm do MediaPipe em pixels.
 */

export type TryOnKind = "brinco" | "colar" | "anel";

export interface TryOnItem {
  /** id único do recorte (uma peça pode ter mais de um, por exemplo conjunto com brinco e pingente) */
  id: string;
  productId: string;
  kind: TryOnKind;
  /** "pingente" pendura num fio desenhado; "colar" é a peça inteira já com a corrente */
  style?: "pingente" | "colar";
  /** recorte sem fundo em /public */
  image: string;
  /** largura / altura do recorte */
  ratio: number;
  /** largura da peça em relação ao rosto (brinco, colar) ou ao dedo (anel) */
  size: number;
  /** ponto do recorte que encosta no corpo (furo do brinco, argola do pingente, centro do anel), de 0 a 1 */
  anchor: { x: number; y: number };
}

export const TRYON_KINDS: readonly { id: TryOnKind; label: string }[] = [
  { id: "brinco", label: "Brincos" },
  { id: "colar", label: "Colares" },
  { id: "anel", label: "Anéis" },
];

const stud = (productId: string, ratio: number, size: number): TryOnItem => ({
  id: productId,
  productId,
  kind: "brinco",
  image: `/provador/${productId}.webp`,
  ratio,
  size,
  anchor: { x: 0.5, y: 0.5 },
});

export const tryOnItems: readonly TryOnItem[] = [
  stud("ddrbrorttfl", 1.009, 0.08),
  stud("dgpxl59zyww", 1.051, 0.09),
  stud("dggjhtsti7t", 0.93, 0.085),
  stud("dgygx-utxud", 1.033, 0.055),
  stud("dgyklqpzgyz", 0.906, 0.08),
  stud("dgnycuvzmgd", 1.013, 0.09),
  stud("deeyjfsz0uz", 0.964, 0.075),
  stud("ddo2huktlbq", 0.948, 0.09),
  stud("ddw4rjbzcvd", 1.248, 0.11),
  {
    id: "sarmanho-brinco-perola",
    productId: "sarmanho-brinco-perola",
    kind: "brinco",
    image: "/provador/sarmanho-brinco-perola.webp",
    ratio: 0.428,
    size: 0.09,
    anchor: { x: 0.5, y: 0.1 },
  },
  stud("sarmanho-conjunto-quadrado", 0.917, 0.075),
  {
    id: "sarmanho-colar-coracao",
    productId: "sarmanho-colar-coracao",
    kind: "colar",
    style: "pingente",
    image: "/provador/sarmanho-colar-coracao.webp",
    ratio: 1.18,
    size: 0.24,
    anchor: { x: 0.5, y: 0.02 },
  },
  {
    id: "dglcxbazsuq",
    productId: "dglcxbazsuq",
    kind: "colar",
    style: "pingente",
    image: "/provador/dglcxbazsuq.webp",
    ratio: 0.497,
    size: 0.1,
    anchor: { x: 0.5, y: 0.02 },
  },
  {
    id: "sarmanho-conjunto-quadrado-pingente",
    productId: "sarmanho-conjunto-quadrado",
    kind: "colar",
    style: "pingente",
    image: "/provador/sarmanho-conjunto-quadrado-pingente.webp",
    ratio: 0.631,
    size: 0.12,
    anchor: { x: 0.5, y: 0.25 },
  },
  {
    id: "dd2orkblig-",
    productId: "dd2orkblig-",
    kind: "colar",
    style: "colar",
    image: "/provador/dd2orkblig-.webp",
    ratio: 0.997,
    size: 1.05,
    anchor: { x: 0.5, y: 0 },
  },
  // Coleção Sarmanho (fotos de 25/12/2026)
  {
    id: "sarmanho-brinco-moranguinho",
    productId: "sarmanho-brinco-moranguinho",
    kind: "brinco",
    image: "/provador/sarmanho-brinco-moranguinho.webp",
    ratio: 0.796,
    size: 0.065,
    anchor: { x: 0.5, y: 0.5 },
  },
  {
    id: "sarmanho-brinco-baby-trevo",
    productId: "sarmanho-brinco-baby-trevo",
    kind: "brinco",
    image: "/provador/sarmanho-brinco-baby-trevo.webp",
    ratio: 0.89,
    size: 0.06,
    anchor: { x: 0.5, y: 0.4 },
  },
  {
    id: "sarmanho-brinco-borboleta",
    productId: "sarmanho-brinco-borboleta",
    kind: "brinco",
    image: "/provador/sarmanho-brinco-borboleta.webp",
    ratio: 1.146,
    size: 0.075,
    anchor: { x: 0.5, y: 0.5 },
  },
  {
    id: "sarmanho-brinco-pantera",
    productId: "sarmanho-brinco-pantera",
    kind: "brinco",
    image: "/provador/sarmanho-brinco-pantera.webp",
    ratio: 0.709,
    size: 0.085,
    anchor: { x: 0.5, y: 0.45 },
  },
  {
    id: "sarmanho-brinco-pizza",
    productId: "sarmanho-brinco-pizza",
    kind: "brinco",
    image: "/provador/sarmanho-brinco-pizza.webp",
    ratio: 1,
    size: 0.1,
    anchor: { x: 0.5, y: 0.5 },
  },
  {
    id: "sarmanho-brinco-virginia",
    productId: "sarmanho-brinco-virginia",
    kind: "brinco",
    image: "/provador/sarmanho-brinco-virginia.webp",
    ratio: 0.468,
    size: 0.06,
    anchor: { x: 0.5, y: 0.12 },
  },
  {
    id: "sarmanho-brinco-baby-ponto",
    productId: "sarmanho-brinco-baby-ponto",
    kind: "brinco",
    image: "/provador/sarmanho-brinco-baby-ponto.webp",
    ratio: 0.943,
    size: 0.055,
    anchor: { x: 0.5, y: 0.5 },
  },
  {
    id: "sarmanho-brinco-espiral",
    productId: "sarmanho-brinco-espiral",
    kind: "brinco",
    image: "/provador/sarmanho-brinco-espiral.webp",
    ratio: 0.98,
    size: 0.075,
    anchor: { x: 0.5, y: 0.5 },
  },
  {
    id: "sarmanho-brinco-baby-pombinha",
    productId: "sarmanho-brinco-baby-pombinha",
    kind: "brinco",
    image: "/provador/sarmanho-brinco-baby-pombinha.webp",
    ratio: 1.475,
    size: 0.075,
    anchor: { x: 0.5, y: 0.45 },
  },
  {
    id: "sarmanho-argola-colorida",
    productId: "sarmanho-argola-colorida",
    kind: "brinco",
    image: "/provador/sarmanho-argola-colorida.webp",
    ratio: 0.411,
    size: 0.06,
    anchor: { x: 0.5, y: 0.06 },
  },
  {
    id: "sarmanho-argola-cravejada",
    productId: "sarmanho-argola-cravejada",
    kind: "brinco",
    image: "/provador/sarmanho-argola-cravejada.webp",
    ratio: 0.511,
    size: 0.065,
    anchor: { x: 0.5, y: 0.06 },
  },
  {
    id: "sarmanho-argola-dupla",
    productId: "sarmanho-argola-dupla",
    kind: "brinco",
    image: "/provador/sarmanho-argola-dupla.webp",
    ratio: 0.654,
    size: 0.06,
    anchor: { x: 0.5, y: 0.06 },
  },
  {
    id: "sarmanho-trio-trevo-prata",
    productId: "sarmanho-trio-trevo-prata",
    kind: "brinco",
    image: "/provador/sarmanho-trio-trevo-prata.webp",
    ratio: 1.032,
    size: 0.07,
    anchor: { x: 0.5, y: 0.5 },
  },
  {
    id: "sarmanho-conjunto-borboleta-cravejada",
    productId: "sarmanho-conjunto-borboleta-cravejada",
    kind: "brinco",
    image: "/provador/sarmanho-conjunto-borboleta-cravejada.webp",
    ratio: 1.25,
    size: 0.075,
    anchor: { x: 0.5, y: 0.5 },
  },
  {
    id: "sarmanho-conjunto-coracao",
    productId: "sarmanho-conjunto-coracao",
    kind: "brinco",
    image: "/provador/sarmanho-conjunto-coracao.webp",
    ratio: 1.035,
    size: 0.075,
    anchor: { x: 0.5, y: 0.5 },
  },
  {
    id: "sarmanho-conjunto-borboleta-colorida-pingente",
    productId: "sarmanho-conjunto-borboleta-colorida",
    kind: "colar",
    style: "pingente",
    image: "/provador/sarmanho-conjunto-borboleta-colorida-pingente.webp",
    ratio: 0.809,
    size: 0.12,
    anchor: { x: 0.5, y: 0.03 },
  },
  {
    id: "sarmanho-conjunto-cruz-pingente",
    productId: "sarmanho-conjunto-cruz",
    kind: "colar",
    style: "pingente",
    image: "/provador/sarmanho-conjunto-cruz-pingente.webp",
    ratio: 0.482,
    size: 0.08,
    anchor: { x: 0.5, y: 0.03 },
  },
  {
    id: "sarmanho-conjunto-borboleta-cravejada-pingente",
    productId: "sarmanho-conjunto-borboleta-cravejada",
    kind: "colar",
    style: "pingente",
    image: "/provador/sarmanho-conjunto-borboleta-cravejada-pingente.webp",
    ratio: 1.423,
    size: 0.18,
    anchor: { x: 0.5, y: 0.03 },
  },
  {
    id: "sarmanho-conjunto-coracao-pingente",
    productId: "sarmanho-conjunto-coracao",
    kind: "colar",
    style: "pingente",
    image: "/provador/sarmanho-conjunto-coracao-pingente.webp",
    ratio: 1.109,
    size: 0.14,
    anchor: { x: 0.5, y: 0.03 },
  },
  {
    id: "sarmanho-conjunto-aparecida-pingente",
    productId: "sarmanho-conjunto-aparecida",
    kind: "colar",
    style: "pingente",
    image: "/provador/sarmanho-conjunto-aparecida-pingente.webp",
    ratio: 0.854,
    size: 0.16,
    anchor: { x: 0.5, y: 0.03 },
  },
  {
    id: "sarmanho-escapulario",
    productId: "sarmanho-escapulario",
    kind: "colar",
    style: "pingente",
    image: "/provador/sarmanho-escapulario.webp",
    ratio: 0.771,
    size: 0.1,
    anchor: { x: 0.5, y: 0.03 },
  },
  {
    id: "sarmanho-aneis-vitrine",
    productId: "sarmanho-aneis-vitrine",
    kind: "anel",
    image: "/provador/sarmanho-aneis-vitrine.webp",
    ratio: 1.469,
    size: 1.5,
    anchor: { x: 0.5, y: 0.55 },
  },
  {
    id: "sarmanho-anel-cupcake",
    productId: "sarmanho-anel-cupcake",
    kind: "anel",
    image: "/provador/sarmanho-anel-cupcake.webp",
    ratio: 1.121,
    size: 1.6,
    anchor: { x: 0.5, y: 0.6 },
  },
];

/** Recortes de uma peça do catálogo (vazio quando a peça não está no provador). */
export function tryOnFor(productId: string, list: readonly TryOnItem[] = tryOnItems): TryOnItem[] {
  return list.filter((i) => i.productId === productId);
}

export function itemsOfKind(kind: TryOnKind, list: readonly TryOnItem[] = tryOnItems): TryOnItem[] {
  return list.filter((i) => i.kind === kind);
}

/** Câmera indicada para cada tipo: rosto pela frontal, mão pela traseira. */
export function preferredFacing(kind: TryOnKind): "user" | "environment" {
  return kind === "anel" ? "environment" : "user";
}

// ---------- geometria ----------

export interface Point {
  x: number;
  y: number;
}

/** Peça pronta para desenhar: centro do ponto de encaixe, largura em px e rotação em radianos. */
export interface Placement {
  x: number;
  y: number;
  width: number;
  angle: number;
}

const sub = (a: Point, b: Point): Point => ({ x: a.x - b.x, y: a.y - b.y });
const add = (a: Point, b: Point): Point => ({ x: a.x + b.x, y: a.y + b.y });
const mul = (a: Point, k: number): Point => ({ x: a.x * k, y: a.y * k });
export const dist = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);
export const lerp = (a: Point, b: Point, t: number): Point => add(a, mul(sub(b, a), t));

/** Índices da malha de rosto do MediaPipe (468 pontos). */
export const FACE = { leftEdge: 234, rightEdge: 454, chin: 152, forehead: 10, nose: 1 } as const;
/** Índices dos pontos da mão: base (MCP) e primeira junta (PIP) de cada dedo. */
export const FINGERS = {
  indicador: [5, 6],
  medio: [9, 10],
  anelar: [13, 14],
  minimo: [17, 18],
} as const;
export type Finger = keyof typeof FINGERS;

export interface FaceFrame {
  /** centro do rosto */
  center: Point;
  /** largura do rosto (de uma lateral à outra na altura dos olhos) */
  width: number;
  /** altura testa → queixo */
  height: number;
  /** inclinação da cabeça (radianos) */
  roll: number;
  /** -1 virado para um lado, 0 de frente, 1 para o outro */
  yaw: number;
  /** vetor unitário "para baixo" do rosto e "para a direita da imagem" */
  down: Point;
  right: Point;
  left: Point;
  rightEdge: Point;
  chin: Point;
}

/** Converte os pontos normalizados (0..1) do MediaPipe em pixels. */
export function toPixels(points: readonly Point[], width: number, height: number): Point[] {
  return points.map((p) => ({ x: p.x * width, y: p.y * height }));
}

export function faceFrame(lm: readonly Point[]): FaceFrame | null {
  const left = lm[FACE.leftEdge];
  const rightEdge = lm[FACE.rightEdge];
  const chin = lm[FACE.chin];
  const top = lm[FACE.forehead];
  const nose = lm[FACE.nose];
  if (!left || !rightEdge || !chin || !top || !nose) return null;
  const width = dist(left, rightEdge);
  const height = dist(top, chin);
  if (width < 1 || height < 1) return null;
  const roll = Math.atan2(rightEdge.y - left.y, rightEdge.x - left.x);
  const right = { x: Math.cos(roll), y: Math.sin(roll) };
  const down = { x: -Math.sin(roll), y: Math.cos(roll) };
  const dl = dist(nose, left);
  const dr = dist(nose, rightEdge);
  return {
    center: lerp(left, rightEdge, 0.5),
    width,
    height,
    roll,
    yaw: (dl - dr) / (dl + dr),
    down,
    right,
    left,
    rightEdge,
    chin,
  };
}

/**
 * Lóbulos das orelhas: um pouco abaixo e para fora das laterais do rosto.
 * A orelha que fica escondida quando a pessoa vira o rosto volta como null.
 */
export function earlobes(f: FaceFrame, hideAt = 0.45): { left: Point | null; right: Point | null } {
  const drop = mul(f.down, 0.2 * f.height);
  const out = 0.04 * f.width;
  const left = add(add(f.left, drop), mul(f.right, -out));
  const right = add(add(f.rightEdge, drop), mul(f.right, out));
  return {
    left: f.yaw < -hideAt ? null : left,
    right: f.yaw > hideAt ? null : right,
  };
}

export function earringPlacements(f: FaceFrame, item: TryOnItem, scale = 1): Placement[] {
  const lobes = earlobes(f);
  const width = f.width * item.size * scale;
  return [lobes.left, lobes.right].filter((p): p is Point => p !== null).map((p) => ({ x: p.x, y: p.y, width, angle: f.roll }));
}

/** Pontos do fio do colar: as laterais do pescoço e onde o pingente pendura. */
export function necklacePath(f: FaceFrame, scale = 1): { start: Point; end: Point; bottom: Point } {
  const neckTop = add(f.chin, mul(f.down, 0.16 * f.height));
  const half = 0.36 * f.width;
  return {
    start: add(neckTop, mul(f.right, -half)),
    end: add(neckTop, mul(f.right, half)),
    bottom: add(f.chin, mul(f.down, (0.46 + 0.18 * (scale - 1)) * f.height)),
  };
}

export function necklacePlacement(f: FaceFrame, item: TryOnItem, scale = 1): Placement {
  const width = f.width * item.size * scale;
  if (item.style === "colar") {
    const top = add(f.chin, mul(f.down, 0.18 * f.height));
    return { x: top.x, y: top.y, width, angle: f.roll };
  }
  const { bottom } = necklacePath(f, scale);
  return { x: bottom.x, y: bottom.y, width, angle: f.roll };
}

/**
 * Anel no dedo: entre a base e a primeira junta, girado na direção do dedo.
 * A largura do dedo sai da largura da palma (indicador → mínimo) dividida por 4.
 */
export function ringPlacement(hand: readonly Point[], item: TryOnItem, finger: Finger = "anelar", scale = 1): Placement | null {
  const [mcpI, pipI] = FINGERS[finger];
  const mcp = hand[mcpI];
  const pip = hand[pipI];
  const a = hand[FINGERS.indicador[0]];
  const b = hand[FINGERS.minimo[0]];
  if (!mcp || !pip || !a || !b) return null;
  const fingerWidth = dist(a, b) / 4;
  if (fingerWidth < 1) return null;
  const at = lerp(mcp, pip, 0.38);
  const angle = Math.atan2(pip.y - mcp.y, pip.x - mcp.x) + Math.PI / 2;
  return { x: at.x, y: at.y, width: fingerWidth * item.size * scale, angle };
}

/** Suaviza o tremor entre quadros (média exponencial). */
export function smooth(prev: Placement | undefined, next: Placement, alpha = 0.55): Placement {
  if (!prev) return next;
  const k = 1 - alpha;
  let da = next.angle - prev.angle;
  if (da > Math.PI) da -= 2 * Math.PI;
  if (da < -Math.PI) da += 2 * Math.PI;
  return {
    x: prev.x * k + next.x * alpha,
    y: prev.y * k + next.y * alpha,
    width: prev.width * k + next.width * alpha,
    angle: prev.angle + da * alpha,
  };
}

export const MIN_SCALE = 0.6;
export const MAX_SCALE = 1.6;
export const clampScale = (s: number): number => Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round(s * 100) / 100));
