import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BrandFilm } from "../../src/features/catalog/BrandFilm";

describe("vídeo da Coleção Sarmanho (integração)", () => {
  let observers: { cb: IntersectionObserverCallback; els: Element[] }[] = [];
  const fire = (isIntersecting: boolean) => {
    for (const o of observers) {
      o.cb(
        o.els.map(
          (target) => ({ isIntersecting, target, intersectionRatio: isIntersecting ? 1 : 0 }) as unknown as IntersectionObserverEntry,
        ),
        {} as IntersectionObserver,
      );
    }
  };

  beforeEach(() => {
    observers = [];
    vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (this: HTMLMediaElement) {
      this.dispatchEvent(new Event("play"));
      return Promise.resolve();
    });
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (this: HTMLMediaElement) {
      this.dispatchEvent(new Event("pause"));
    });
    Object.defineProperty(HTMLMediaElement.prototype, "paused", { configurable: true, get: () => true });
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        o: { cb: IntersectionObserverCallback; els: Element[] };
        constructor(cb: IntersectionObserverCallback) {
          this.o = { cb, els: [] };
          observers.push(this.o);
        }
        observe(el: Element) {
          this.o.els.push(el);
        }
        unobserve() {}
        disconnect() {}
      },
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("destaca a marca Sarmanho, leva à coleção e só toca o vídeo quando a cliente pede", async () => {
    const user = userEvent.setup();
    render(<BrandFilm target="sarmanho" />);

    const section = screen.getByRole("region", { name: "Sarmanho Joias" });
    expect(within(section).getByText("Peças originais da marca")).toBeInTheDocument();
    expect(within(section).getByRole("link", { name: "Ver Coleção Sarmanho" })).toHaveAttribute("href", "#sarmanho");

    const video = section.querySelector("video");
    if (!video) throw new Error("sem vídeo");
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.getAttribute("poster")).toBe("/video/sarmanho-vitrine-poster.webp");
    expect(video.querySelectorAll("source")).toHaveLength(2);

    // nos testes vale "prefere menos movimento": aparecer na tela não dá play sozinho
    fire(true);
    const toggle = screen.getByTestId("film-toggle");
    expect(toggle).toHaveAttribute("aria-label", "Reproduzir vídeo");

    // a cliente dá play
    await user.click(toggle);
    await vi.waitFor(() => expect(toggle).toHaveAttribute("aria-label", "Pausar vídeo"));

    // depois do play, sair da tela pausa e voltar retoma
    fire(false);
    await vi.waitFor(() => expect(toggle).toHaveAttribute("aria-pressed", "false"));
    fire(true);
    await vi.waitFor(() => expect(toggle).toHaveAttribute("aria-pressed", "true"));
  });
});
