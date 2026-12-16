interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
  radius?: string | number;
}

/** Bloco de carregamento com brilho deslizante (para de animar com movimento reduzido). */
function Skeleton({ className = "", width, height, radius }: SkeletonProps) {
  return <span className={`skeleton ${className}`} style={{ width, height, borderRadius: radius }} aria-hidden="true" />;
}

export function CardSkeleton() {
  return (
    <div className="card card--skeleton" aria-hidden="true">
      <Skeleton className="card__media" />
      <div className="card__body">
        <Skeleton width="40%" height={12} radius={6} />
        <Skeleton width="80%" height={18} radius={6} />
        <Skeleton width="100%" height={44} radius={999} />
      </div>
    </div>
  );
}
