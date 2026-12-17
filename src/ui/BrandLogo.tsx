interface BrandLogoProps {
  size: number;
  className?: string;
  /** true só no topo da página: carrega na hora; no resto fica lazy */
  priority?: boolean;
}

/** Selo da marca Avlys Gold Jóias (guirlanda e letras douradas em 3D), recortado em círculo. */
export function BrandLogo({ size, className = "", priority = false }: BrandLogoProps) {
  return (
    <img
      className={`brand-logo ${className}`}
      src="/marca/avlys-gold-selo-256.webp"
      srcSet="/marca/avlys-gold-selo-128.webp 128w, /marca/avlys-gold-selo-256.webp 256w, /marca/avlys-gold-selo-512.webp 512w"
      sizes={`${size}px`}
      width={size}
      height={size}
      alt="Avlys Gold Jóias"
      loading={priority ? "eager" : "lazy"}
      decoding="async"
    />
  );
}
