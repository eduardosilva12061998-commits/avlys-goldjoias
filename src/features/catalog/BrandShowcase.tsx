import { lazy, Suspense, useMemo, useState } from "react";
import { brandProducts } from "../../domain/catalog";
import type { Product } from "../../domain/types";
import { track } from "../../observability/track";
import { Reveal } from "../../ui/Reveal";
import { TopLoader } from "../../ui/TopLoader";
import { ProductCard } from "./ProductCard";

const ProductModal = lazy(() => import("./ProductModal"));

interface Props {
  brand: string;
  /** âncora da seção, por exemplo "sarmanho" */
  id: string;
  eyebrow: string;
  title: string;
  text: string;
}

/** Vitrine de uma marca parceira: grade de peças que entram com Reveal escalonado e abrem o mesmo detalhe do catálogo. */
export function BrandShowcase({ brand, id, eyebrow, title, text }: Props) {
  const list = useMemo(() => brandProducts(brand), [brand]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [modalLoaded, setModalLoaded] = useState(false);

  if (list.length === 0) return null;

  function openProduct(p: Product) {
    setSelected(p);
    setModalLoaded(true);
    track({ name: "open_product", productId: p.id });
  }

  return (
    <section id={id} className="section brand" aria-labelledby={`${id}-title`}>
      <div className="container">
        <Reveal className="section__head brand__head">
          <span className="eyebrow eyebrow--gold">{eyebrow}</span>
          <h2 id={`${id}-title`} className="section__title">
            {title}
          </h2>
          <p className="muted">{text}</p>
        </Reveal>
        <div className="grid brand__grid" data-testid={`brand-${id}`}>
          {list.map((p, i) => (
            <Reveal key={p.id} delay={Math.min(i, 6) * 0.05}>
              <ProductCard product={p} onOpen={openProduct} />
            </Reveal>
          ))}
        </div>
      </div>
      {modalLoaded && (
        <Suspense fallback={<TopLoader />}>
          <ProductModal product={selected} onClose={() => setSelected(null)} />
        </Suspense>
      )}
    </section>
  );
}
