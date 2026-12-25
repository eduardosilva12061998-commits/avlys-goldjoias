import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { track } from "../../observability/track";
import { spring, useMotionSafe } from "../../ui/motion";

interface Props {
  /** âncora da vitrine da marca, para o botão "Ver coleção" */
  target: string;
}

const POSTER =
  "data:image/webp;base64,UklGRlYAAABXRUJQVlA4IEoAAADwAQCdASoQAAkAA4BaJQBOgCP9EPuIEAAA/rQlZXmYeufLqmnNKfwxpE1mnJA9uxdwFllFafumuJ44yTSpem/ZU0a2xCwOx7XAAA==";

/**
 * Vídeo da Coleção Sarmanho em destaque, logo depois da abertura do site.
 * Toca sem som e em loop só quando aparece na tela; quem prefere menos movimento vê a capa e decide se dá play.
 */
export function BrandFilm({ target }: Props) {
  const safe = useMotionSafe();
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(!safe);

  useEffect(() => {
    const el = frame.current;
    const v = video.current;
    if (!el || !v || userPaused || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void v.play().catch(() => setPlaying(false));
        else v.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [userPaused]);

  function toggle() {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      setUserPaused(false);
      void v.play().catch(() => setPlaying(false));
      track({ name: "brand_video_play", brand: "Sarmanho" });
    } else {
      setUserPaused(true);
      v.pause();
    }
  }

  return (
    <section className="film" aria-labelledby="film-title" data-testid="sarmanho-film">
      <div className="container">
        <motion.div
          ref={frame}
          className="film__frame"
          initial={safe ? { opacity: 0, scale: 0.97 } : false}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "0px 0px -15% 0px" }}
          transition={spring}
        >
          <video
            ref={video}
            className="film__video"
            muted
            loop
            playsInline
            preload="none"
            poster="/video/sarmanho-vitrine-poster.webp"
            style={{ backgroundImage: `url(${POSTER})` }}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            aria-label="Vídeo das peças da Coleção Sarmanho Joias"
            tabIndex={-1}
          >
            <source src="/video/sarmanho-vitrine-640.mp4" type="video/mp4" media="(max-width: 640px)" />
            <source src="/video/sarmanho-vitrine.mp4" type="video/mp4" />
          </video>
          <div className="film__shade" />
          <div className="film__copy">
            <span className="film__badge">Peças originais da marca</span>
            <h2 id="film-title" className="film__title">
              <img src="/marcas/sarmanho-claro.svg" alt="Sarmanho Joias" width={382} height={133} loading="lazy" />
            </h2>
            <p className="film__text">
              A coleção Sarmanho chegou à Avlys Gold. Brincos, conjuntos, anéis e pulseiras da marca, com o selo original.
            </p>
            <div className="film__actions">
              <a className="btn btn--gold" href={`#${target}`}>
                Ver Coleção Sarmanho
              </a>
              <button
                type="button"
                className="film__toggle"
                onClick={toggle}
                aria-label={playing ? "Pausar vídeo" : "Reproduzir vídeo"}
                aria-pressed={playing}
                data-testid="film-toggle"
              >
                <span aria-hidden="true" className={playing ? "film__icon film__icon--pause" : "film__icon film__icon--play"} />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
