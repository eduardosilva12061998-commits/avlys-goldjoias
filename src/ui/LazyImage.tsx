import { useState } from "react";

interface LazyImageProps {
  src: string;
  srcSmall?: string;
  placeholder?: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  /** "cover" preenche o quadro; "contain" mostra a foto inteira sobre o fundo desfocado. */
  fit?: "cover" | "contain";
  /** largura / altura da foto, para reservar o espaço certo antes de carregar */
  ratio?: number;
}

/**
 * Imagem com lazy loading nativo, placeholder desfocado (LQIP) e
 * revelação suave quando termina de carregar.
 */
export function LazyImage({ src, srcSmall, placeholder, alt, className = "", priority, sizes, fit = "cover", ratio = 1 }: LazyImageProps) {
  const [loaded, setLoaded] = useState(false);
  return (
    <span
      className={`lazy-img lazy-img--${fit} ${loaded ? "is-loaded" : ""} ${className}`}
      style={placeholder ? { backgroundImage: `url(${placeholder})` } : undefined}
    >
      {!loaded && <span className="skeleton lazy-img__shimmer" aria-hidden="true" />}
      <img
        src={src}
        srcSet={srcSmall ? `${srcSmall} 400w, ${src} 800w` : undefined}
        sizes={sizes ?? "(max-width: 640px) 50vw, 320px"}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        onLoad={() => setLoaded(true)}
        width={800}
        height={Math.round(800 / ratio)}
      />
    </span>
  );
}
