import { motion } from "motion/react";
import { categoryLabel, imageFit } from "../../domain/catalog";
import type { Product } from "../../domain/types";
import { LazyImage } from "../../ui/LazyImage";
import { TiltCard } from "../../ui/TiltCard";
import { useCart } from "../cart/CartContext";

interface Props {
  product: Product;
  onOpen: (p: Product) => void;
  priority?: boolean;
}

export function ProductCard({ product, onOpen, priority }: Props) {
  const { add, open } = useCart();
  return (
    <TiltCard className="card">
      <button type="button" className="card__media-btn" onClick={() => onOpen(product)} aria-label={`Ver detalhes de ${product.name}`}>
        <LazyImage
          src={product.image}
          srcSmall={product.imageSmall}
          placeholder={product.placeholder}
          alt={product.name}
          className="card__media"
          fit={imageFit(product.ratio)}
          ratio={product.ratio}
          priority={priority}
        />
        {product.featured && <span className="badge">Destaque</span>}
        {product.brand && <span className="badge badge--brand">{product.brand}</span>}
      </button>
      <div className="card__body">
        <span className="eyebrow">{categoryLabel(product.category)}</span>
        <h3 className="card__title">{product.name}</h3>
        <div className="card__actions">
          <motion.button
            type="button"
            className="btn btn--gold btn--sm hover-feedback"
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              add(product.id);
              open();
            }}
            data-testid={`add-${product.id}`}
          >
            Adicionar à sacola
          </motion.button>
          <button type="button" className="btn btn--ghost btn--sm hover-feedback" onClick={() => onOpen(product)}>
            Consultar preço
          </button>
        </div>
      </div>
    </TiltCard>
  );
}
