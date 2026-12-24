import type { FaceLandmarker, HandLandmarker } from "@mediapipe/tasks-vision";
import type { Point } from "../../domain/tryon";

/** WASM servido pelo próprio site (copiado no build) e modelos oficiais do MediaPipe. */
const WASM_PATH = "/mediapipe/wasm";
const FACE_MODEL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
const HAND_MODEL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

export type Detector = "face" | "hand";
export type Mode = "VIDEO" | "IMAGE";
type Source = HTMLVideoElement | HTMLImageElement | HTMLCanvasElement;

interface Loaded {
  face?: FaceLandmarker;
  hand?: HandLandmarker;
  mode: Record<Detector, Mode | undefined>;
}

const state: Loaded = { mode: { face: undefined, hand: undefined } };
let fileset: Promise<unknown> | null = null;

/** Carrega o MediaPipe só quando o provador é usado (o resto do site não paga por isso). */
async function vision() {
  const mod = await import("@mediapipe/tasks-vision");
  fileset ??= mod.FilesetResolver.forVisionTasks(WASM_PATH);
  return { mod, files: (await fileset) as Awaited<ReturnType<typeof mod.FilesetResolver.forVisionTasks>> };
}

async function create(kind: Detector, mode: Mode, delegate: "GPU" | "CPU") {
  const { mod, files } = await vision();
  if (kind === "face") {
    state.face = await mod.FaceLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: FACE_MODEL, delegate },
      runningMode: mode,
      numFaces: 1,
    });
  } else {
    state.hand = await mod.HandLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: HAND_MODEL, delegate },
      runningMode: mode,
      numHands: 1,
    });
  }
  state.mode[kind] = mode;
}

/** Garante o detector pronto no modo pedido (vídeo ao vivo ou foto). Tenta GPU e cai para CPU. */
export async function ensureDetector(kind: Detector, mode: Mode): Promise<void> {
  const current = kind === "face" ? state.face : state.hand;
  if (current) {
    if (state.mode[kind] !== mode) {
      await current.setOptions({ runningMode: mode });
      state.mode[kind] = mode;
    }
    return;
  }
  try {
    await create(kind, mode, "GPU");
  } catch {
    await create(kind, mode, "CPU");
  }
}

/** Pontos do rosto ou da mão (normalizados 0..1), ou null quando não acha. */
export function detect(kind: Detector, source: Source, timestamp?: number): Point[] | null {
  const video = state.mode[kind] === "VIDEO";
  if (kind === "face") {
    const d = state.face;
    if (!d) return null;
    const r = video ? d.detectForVideo(source, timestamp ?? performance.now()) : d.detect(source);
    return r.faceLandmarks[0] ?? null;
  }
  const d = state.hand;
  if (!d) return null;
  const r = video ? d.detectForVideo(source, timestamp ?? performance.now()) : d.detect(source);
  return r.landmarks[0] ?? null;
}
