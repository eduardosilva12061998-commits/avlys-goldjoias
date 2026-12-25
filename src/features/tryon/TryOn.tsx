import { AnimatePresence, motion } from "motion/react";
import { type ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { findProduct } from "../../domain/catalog";
import {
  clampScale,
  type Finger,
  itemsOfKind,
  MAX_SCALE,
  MIN_SCALE,
  preferredFacing,
  TRYON_KINDS,
  type TryOnItem,
  type TryOnKind,
  tryOnItems,
} from "../../domain/tryon";
import { productInquiryMessage, whatsappLink } from "../../domain/whatsapp";
import { track } from "../../observability/track";
import { CloseIcon, WhatsIcon } from "../../ui/Icons";
import { spring, useMotionSafe } from "../../ui/motion";
import { type Memory, renderPiece } from "./draw";

type Status = "idle" | "loading" | "live" | "photo" | "error";

const FINGER_LABEL: Record<Finger, string> = { indicador: "Indicador", medio: "Médio", anelar: "Anelar", minimo: "Mínimo" };

interface Props {
  /** peça que abre selecionada (vinda do botão Experimentar) */
  initialItemId?: string;
  onClose: () => void;
  /** página /provador: ocupa a tela inteira em vez de abrir por cima */
  page?: boolean;
}

/** Provador virtual: câmera ou foto + peça encaixada no rosto (brincos, colares) ou no dedo (anéis). Tudo no aparelho. */
export default function TryOn({ initialItemId, onClose, page = false }: Props) {
  const safe = useMotionSafe();
  const first = tryOnItems.find((i) => i.id === initialItemId) ?? tryOnItems[0];
  const [item, setItem] = useState<TryOnItem | undefined>(first);
  const [kind, setKind] = useState<TryOnKind>(first?.kind ?? "brinco");
  const [scale, setScale] = useState(1);
  const [finger, setFinger] = useState<Finger>("anelar");
  const [status, setStatus] = useState<Status>("idle");
  const [found, setFound] = useState(true);
  const [flash, setFlash] = useState(0);
  const [error, setError] = useState("");

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const photoRef = useRef<HTMLImageElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const facingRef = useRef<"user" | "environment">(preferredFacing(first?.kind ?? "brinco"));
  const pieceRef = useRef<HTMLImageElement | null>(null);
  const memory = useRef<Memory>(new Map());
  const live = useRef({ item, scale, finger });
  live.current = { item, scale, finger };

  const list = useMemo(() => itemsOfKind(kind), [kind]);
  const product = item ? findProduct(item.productId) : undefined;

  // Carrega o recorte da peça escolhida.
  useEffect(() => {
    if (!item) return;
    const img = new Image();
    img.decoding = "async";
    img.src = item.image;
    pieceRef.current = img;
    memory.current.clear();
  }, [item]);

  const stopCamera = useCallback(() => {
    for (const t of streamRef.current?.getTracks() ?? []) t.stop();
    streamRef.current = null;
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  useEffect(() => {
    if (page) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [onClose, page]);

  /** Desenha um quadro: fundo (vídeo ou foto) + peça. */
  const paint = useCallback(async (source: HTMLVideoElement | HTMLImageElement, video: boolean) => {
    const canvas = canvasRef.current;
    const piece = pieceRef.current;
    const { item: it, scale: sc, finger: fi } = live.current;
    if (!canvas || !it) return;
    const w = video ? (source as HTMLVideoElement).videoWidth : (source as HTMLImageElement).naturalWidth;
    const h = video ? (source as HTMLVideoElement).videoHeight : (source as HTMLImageElement).naturalHeight;
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(source, 0, 0, w, h);
    const { detect } = await import("./engine");
    const landmarks = detect(it.kind === "anel" ? "hand" : "face", source, video ? performance.now() : undefined);
    const ok =
      !!landmarks &&
      !!piece?.complete &&
      renderPiece({
        ctx,
        img: piece,
        item: it,
        landmarks,
        width: w,
        height: h,
        scale: sc,
        finger: fi,
        memory: video ? memory.current : undefined,
      });
    setFound(ok);
  }, []);

  // Laço do vídeo ao vivo.
  useEffect(() => {
    if (status !== "live") return;
    let raf = 0;
    let last = -1;
    let busy = false;
    const loop = () => {
      const v = videoRef.current;
      if (v && !busy && v.readyState >= 2 && v.currentTime !== last) {
        last = v.currentTime;
        busy = true;
        void paint(v, true).finally(() => {
          busy = false;
        });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [status, paint]);

  // Foto parada: redesenha quando muda peça, tamanho ou dedo.
  // biome-ignore lint/correctness/useExhaustiveDependencies: item, scale e finger chegam ao paint por live.current e disparam o redesenho
  useEffect(() => {
    if (status !== "photo" || !photoRef.current) return;
    const img = photoRef.current;
    const piece = pieceRef.current;
    const go = () => void paint(img, false);
    if (piece && !piece.complete) piece.onload = go;
    else go();
  }, [status, paint, item, scale, finger]);

  const prepare = useCallback(async (k: TryOnKind, mode: "VIDEO" | "IMAGE") => {
    const { ensureDetector } = await import("./engine");
    await ensureDetector(k === "anel" ? "hand" : "face", mode);
  }, []);

  const startCamera = useCallback(
    async (facing: "user" | "environment" = facingRef.current) => {
      setError("");
      setStatus("loading");
      stopCamera();
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false,
        });
        streamRef.current = stream;
        facingRef.current = facing;
        const v = videoRef.current;
        if (v) {
          v.srcObject = stream;
          await v.play();
        }
        await prepare(live.current.item?.kind ?? "brinco", "VIDEO");
        memory.current.clear();
        setStatus("live");
        track({ name: "tryon_start", productId: live.current.item?.productId ?? "" });
      } catch (e) {
        stopCamera();
        setStatus("error");
        setError(
          e instanceof DOMException && e.name === "NotAllowedError"
            ? "Você não liberou a câmera. Libere nas configurações do navegador ou envie uma foto."
            : "Não deu para abrir a câmera neste aparelho. Tente enviar uma foto.",
        );
      }
    },
    [prepare, stopCamera],
  );

  const onPhoto = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      stopCamera();
      setError("");
      setStatus("loading");
      try {
        const img = new Image();
        img.src = URL.createObjectURL(file);
        await img.decode();
        photoRef.current = img;
        await prepare(live.current.item?.kind ?? "brinco", "IMAGE");
        setStatus("photo");
        track({ name: "tryon_photo", productId: live.current.item?.productId ?? "" });
      } catch {
        setStatus("error");
        setError("Não deu para abrir essa foto. Tente outra.");
      }
    },
    [prepare, stopCamera],
  );

  /** Troca de tipo (brinco ↔ anel) pode exigir outro detector e outra câmera. */
  const pickKind = useCallback(
    async (k: TryOnKind) => {
      setKind(k);
      const next = itemsOfKind(k)[0];
      if (next) setItem(next);
      if (status === "live") {
        const facing = preferredFacing(k);
        if (facing !== facingRef.current) await startCamera(facing);
        else await prepare(k, "VIDEO");
      } else if (status === "photo") {
        await prepare(k, "IMAGE");
        if (photoRef.current) void paint(photoRef.current, false);
      }
    },
    [status, startCamera, prepare, paint],
  );

  const capture = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setFlash((n) => n + 1);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.92));
    if (!blob) return;
    const name = `provador-avlys-${item?.productId ?? "peca"}.jpg`;
    const file = new File([blob], name, { type: "image/jpeg" });
    track({ name: "tryon_capture", productId: item?.productId ?? "" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "Provador Avlys Gold", text: product ? `Provei: ${product.name}` : "" });
        return;
      } catch {
        /* a pessoa cancelou o compartilhamento: cai para o download */
      }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }, [item, product]);

  const mirrored = status === "live" && facingRef.current === "user";
  const active = status === "live" || status === "photo";

  const body = (
    <div className={`tryon${page ? " tryon--page" : ""}`}>
      <header className="tryon__bar">
        <div>
          <span className="eyebrow eyebrow--gold">Provador virtual</span>
          <h2 id="tryon-title" className="tryon__title">
            {product ? product.name : "Experimente as peças"}
          </h2>
        </div>
        <button
          type="button"
          className="icon-btn tryon__close"
          onClick={onClose}
          aria-label={page ? "Voltar para a loja" : "Fechar provador"}
        >
          <CloseIcon />
        </button>
      </header>

      <div className="tryon__stage" data-status={status}>
        <video ref={videoRef} className="tryon__video" playsInline muted tabIndex={-1} />
        <canvas
          ref={canvasRef}
          className={`tryon__canvas${mirrored ? " is-mirrored" : ""}`}
          role="img"
          aria-label={product ? `Você usando ${product.name}` : "Prévia do provador"}
          hidden={!active}
        />
        <AnimatePresence>
          {flash > 0 && (
            <motion.div
              key={flash}
              className="tryon__flash"
              initial={{ opacity: safe ? 0.85 : 0 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
            />
          )}
        </AnimatePresence>

        {!active && (
          <div className="tryon__intro">
            {status === "loading" ? (
              <p role="status" className="tryon__loading">
                Preparando o provador…
              </p>
            ) : (
              <>
                <p className="tryon__lead">
                  {kind === "anel" ? "Mostre a mão para a câmera." : "Olhe para a câmera com o rosto e o pescoço à mostra."} A imagem fica
                  só no seu aparelho.
                </p>
                {error && (
                  <p className="tryon__error" role="alert">
                    {error}
                  </p>
                )}
                <div className="tryon__start">
                  <button type="button" className="btn btn--gold hover-feedback" onClick={() => void startCamera(preferredFacing(kind))}>
                    Abrir câmera
                  </button>
                  <label className="btn btn--ghost hover-feedback tryon__upload">
                    Enviar foto
                    <input type="file" accept="image/*" onChange={(e) => void onPhoto(e)} className="sr-only" />
                  </label>
                </div>
              </>
            )}
          </div>
        )}

        {active && !found && (
          <p className="tryon__hint" role="status">
            {kind === "anel" ? "Não achei a mão. Mostre a palma ou o dorso inteiro." : "Não achei o rosto. Aproxime e olhe para a câmera."}
          </p>
        )}
      </div>

      <div className="tryon__panel">
        <div className="tryon__kinds" role="tablist" aria-label="Tipo de peça">
          {TRYON_KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              role="tab"
              aria-selected={kind === k.id}
              className="tryon__kind hover-feedback"
              onClick={() => void pickKind(k.id)}
            >
              {kind === k.id && (
                <motion.span
                  layoutId="tryon-kind"
                  className="tryon__kind-pill"
                  transition={{ type: "spring", duration: 0.35, bounce: 0 }}
                />
              )}
              <span className="tryon__kind-label">{k.label}</span>
            </button>
          ))}
        </div>

        <ul className="tryon__pieces" aria-label="Peças para provar">
          {list.map((it) => {
            const p = findProduct(it.productId);
            return (
              <li key={it.id}>
                <button
                  type="button"
                  className="tryon__piece hover-feedback"
                  aria-pressed={item?.id === it.id}
                  aria-label={p?.name ?? it.id}
                  onClick={() => setItem(it)}
                >
                  <img src={it.image} alt="" loading="lazy" decoding="async" />
                </button>
              </li>
            );
          })}
        </ul>

        <div className="tryon__controls">
          <label className="tryon__size">
            <span>Tamanho</span>
            <input
              type="range"
              min={MIN_SCALE}
              max={MAX_SCALE}
              step={0.05}
              value={scale}
              onChange={(e) => setScale(clampScale(Number(e.target.value)))}
            />
          </label>
          {kind === "anel" && (
            <label className="tryon__finger">
              <span>Dedo</span>
              <select value={finger} onChange={(e) => setFinger(e.target.value as Finger)}>
                {(Object.keys(FINGER_LABEL) as Finger[]).map((f) => (
                  <option key={f} value={f}>
                    {FINGER_LABEL[f]}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="tryon__actions">
          {status === "photo" && (
            <button type="button" className="btn btn--ghost btn--sm hover-feedback" onClick={() => void startCamera(preferredFacing(kind))}>
              Usar câmera
            </button>
          )}
          {active && (
            <label className="btn btn--ghost btn--sm hover-feedback tryon__upload">
              {status === "photo" ? "Trocar foto" : "Enviar foto"}
              <input type="file" accept="image/*" onChange={(e) => void onPhoto(e)} className="sr-only" data-testid="tryon-trocar-foto" />
            </label>
          )}
          {status === "live" && (
            <button
              type="button"
              className="btn btn--ghost btn--sm hover-feedback"
              onClick={() => void startCamera(facingRef.current === "user" ? "environment" : "user")}
            >
              Trocar câmera
            </button>
          )}
          {active && (
            <button
              type="button"
              className="btn btn--gold btn--sm hover-feedback"
              onClick={() => void capture()}
              data-testid="tryon-capture"
            >
              Salvar foto
            </button>
          )}
          {product && (
            <a
              className="btn btn--ghost btn--sm hover-feedback"
              href={whatsappLink(productInquiryMessage(product))}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track({ name: "whatsapp_inquiry", productId: product.id })}
            >
              <WhatsIcon /> Consultar preço
            </a>
          )}
        </div>
      </div>
    </div>
  );

  if (page) return body;

  return (
    <motion.div
      className="overlay overlay--center tryon-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tryon-title"
        className="tryon-dialog"
        initial={safe ? { opacity: 0, scale: 0.97, y: 12, filter: "blur(4px)" } : { opacity: 0 }}
        animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
        exit={safe ? { opacity: 0, scale: 0.98, transition: { duration: 0.15 } } : { opacity: 0 }}
        transition={spring}
      >
        {body}
      </motion.div>
    </motion.div>
  );
}
