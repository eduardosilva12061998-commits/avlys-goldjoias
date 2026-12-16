import { useState } from "react";

interface LazyImageProps {
  src: string;
  srcSmall?: string;
  placeholder?: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

/**
 * Imagem com lazy loading nativo, placeholder desfocado (LQIP) e
 * revelação suave quando termina de carregar.
 */
export function LazyImage({ src, srcSmall, placeholder, alt, className = "", priority, sizes }: LazyImageProps) {
  const [loaded, setLoaded] = useState(false);
  return (
    <span
      className={`lazy-img ${loaded ? "is-loaded" : ""} ${className}`}
      style={placeholder ? { backgroundImage: `url(${placeholder})` } : undefined}
    >
      {!loaded && <span className="skeleton lazy-img__shimmer" aria-hidden="true" />}
      <img
        src={src}
        srcSet={srcSmall ? `${srcSmall} 320w, ${src} 640w` : undefined}
        sizes={sizes ?? "(max-width: 640px) 50vw, 320px"}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        onLoad={() => setLoaded(true)}
        width={640}
        height={640}
      />
    </span>
  );
}
