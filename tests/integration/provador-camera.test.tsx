import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FACE, type Point } from "../../src/domain/tryon";

const engine = vi.hoisted(() => ({
  ensureDetector: vi.fn(async () => undefined),
  detect: vi.fn((): Point[] | null => null),
}));
vi.mock("../../src/features/tryon/engine", () => engine);

import TryOn from "../../src/features/tryon/TryOn";

function face(): Point[] {
  const lm: Point[] = Array.from({ length: 468 }, () => ({ x: 0.5, y: 0.5 }));
  lm[FACE.leftEdge] = { x: 0.3, y: 0.4 };
  lm[FACE.rightEdge] = { x: 0.7, y: 0.4 };
  lm[FACE.forehead] = { x: 0.5, y: 0.2 };
  lm[FACE.chin] = { x: 0.5, y: 0.75 };
  lm[FACE.nose] = { x: 0.5, y: 0.5 };
  return lm;
}

const drawImage = vi.fn();
const stop = vi.fn();

beforeEach(() => {
  engine.ensureDetector.mockClear();
  engine.detect.mockReset();
  engine.detect.mockReturnValue(null);
  drawImage.mockClear();
  stop.mockClear();
  const ctx = {
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    stroke: vi.fn(),
    createLinearGradient: () => ({ addColorStop: vi.fn() }),
    drawImage,
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((cb) => cb(new Blob(["x"], { type: "image/jpeg" })));
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  Object.defineProperty(HTMLVideoElement.prototype, "videoWidth", { configurable: true, get: () => 640 });
  Object.defineProperty(HTMLVideoElement.prototype, "videoHeight", { configurable: true, get: () => 480 });
  Object.defineProperty(HTMLMediaElement.prototype, "readyState", { configurable: true, get: () => 4 });
  let t = 0;
  Object.defineProperty(HTMLMediaElement.prototype, "currentTime", { configurable: true, get: () => ++t });
  Object.defineProperty(HTMLImageElement.prototype, "naturalWidth", { configurable: true, get: () => 600 });
  Object.defineProperty(HTMLImageElement.prototype, "naturalHeight", { configurable: true, get: () => 800 });
  Object.defineProperty(HTMLImageElement.prototype, "complete", { configurable: true, get: () => true });
  HTMLImageElement.prototype.decode = () => Promise.resolve();
  URL.createObjectURL = vi.fn(() => "blob:teste");
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  vi.restoreAllMocks();
  Reflect.deleteProperty(navigator, "mediaDevices");
});

function withCamera(impl: () => Promise<unknown>) {
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: vi.fn(impl) } });
}

describe("provador com câmera e foto (simulado)", () => {
  it("abre a câmera, encaixa a peça a cada quadro e salva a foto", async () => {
    const user = userEvent.setup();
    withCamera(async () => ({ getTracks: () => [{ stop }] }));
    engine.detect.mockReturnValue(face());
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
    render(<TryOn initialItemId="ddrbrorttfl" onClose={() => undefined} />);

    await user.click(screen.getByRole("button", { name: "Abrir câmera" }));
    expect(await screen.findByRole("button", { name: "Trocar câmera" })).toBeInTheDocument();
    expect(engine.ensureDetector).toHaveBeenCalledWith("face", "VIDEO");
    await waitFor(() => expect(engine.detect).toHaveBeenCalled());
    await waitFor(() => expect(drawImage.mock.calls.length).toBeGreaterThan(2));
    expect(screen.queryByText(/Não achei o rosto/)).not.toBeInTheDocument();

    await user.click(screen.getByTestId("tryon-capture"));
    await waitFor(() => expect(click).toHaveBeenCalled());

    await user.click(screen.getByRole("tab", { name: "Anéis" }));
    await waitFor(() => expect(engine.ensureDetector).toHaveBeenCalledWith("hand", "VIDEO"));
    expect(stop).toHaveBeenCalled();
  });

  it("explica quando a câmera não é liberada", async () => {
    const user = userEvent.setup();
    withCamera(async () => {
      throw new DOMException("negado", "NotAllowedError");
    });
    render(<TryOn onClose={() => undefined} />);
    await user.click(screen.getByRole("button", { name: "Abrir câmera" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/não liberou a câmera/);
  });

  it("avisa quando o aparelho não tem câmera", async () => {
    const user = userEvent.setup();
    withCamera(async () => {
      throw new Error("sem câmera");
    });
    render(<TryOn onClose={() => undefined} />);
    await user.click(screen.getByRole("button", { name: "Abrir câmera" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/Não deu para abrir a câmera/);
  });

  it("prova numa foto enviada e avisa quando não acha o rosto", async () => {
    render(<TryOn initialItemId="sarmanho-colar-coracao" onClose={() => undefined} />);
    const input = document.querySelector<HTMLInputElement>('input[type="file"]');
    if (!input) throw new Error("sem campo de foto");
    await act(async () => {
      fireEvent.change(input, { target: { files: [new File(["x"], "selfie.jpg", { type: "image/jpeg" })] } });
    });
    await waitFor(() => expect(engine.ensureDetector).toHaveBeenCalledWith("face", "IMAGE"));
    expect(await screen.findByText(/Não achei o rosto/)).toBeInTheDocument();
    expect(screen.getByTestId("tryon-capture")).toBeInTheDocument();

    engine.detect.mockReturnValue(face());
    fireEvent.change(screen.getByRole("slider"), { target: { value: "1.4" } });
    await waitFor(() => expect(screen.queryByText(/Não achei o rosto/)).not.toBeInTheDocument());

    fireEvent.click(screen.getByRole("tab", { name: "Brincos" }));
    await waitFor(() => expect(engine.detect.mock.calls.length).toBeGreaterThan(2));

    expect(screen.getByRole("button", { name: "Usar câmera" })).toBeInTheDocument();
    const trocar = screen.getByTestId("tryon-trocar-foto");
    expect(screen.getByText("Trocar foto")).toBeInTheDocument();
    const antes = engine.ensureDetector.mock.calls.length;
    await act(async () => {
      fireEvent.change(trocar, { target: { files: [new File(["y"], "outra.jpg", { type: "image/jpeg" })] } });
    });
    await waitFor(() => expect(engine.ensureDetector.mock.calls.length).toBeGreaterThan(antes));
  });

  it("fecha com Esc", () => {
    const onClose = vi.fn();
    render(<TryOn onClose={onClose} />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });
});
