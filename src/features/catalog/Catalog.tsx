import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { lazy, Suspense, useDeferredValue, useEffect, useMemo, useState } from "react";
import { type CategoryFilter, categories, countByCategory, filterProducts } from "../../domain/catalog";
import { products } from "../../domain/products";
import type { Product } from "../../domain/types";
import { track } from "../../observability/track";
import { SearchIcon } from "../../ui/Icons";
import { useMotionSafe } from "../../ui/motion";
import { Reveal } from "../../ui/Reveal";
import { CardSkeleton } from "../../ui/Skeleton";
import { TopLoader } from "../../ui/TopLoader";
import { ProductCard } from "./ProductCard";

const ProductModal = lazy(() => import("./ProductModal"));

interface Props {
  category: CategoryFilter;
  onCategory: (c: CategoryFilter) => void;
}

export function Catalog({ category, onCategory }: Props) {
  const safe = useMotionSafe();
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [selected, setSelected] = useState<Product | null>(null);
  const [modalLoaded, setModalLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const counts = useMemo(() => countByCategory(products), []);
  const list = useMemo(() => filterProducts(products, category, deferredQuery), [category, deferredQuery]);

  // Mostra o esqueleto no primeiro quadro, enquanto as fotos começam a chegar.
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  function openProduct(p: Product) {
    setSelected(p);
    setModalLoaded(true);
    track({ name: "open_product", productId: p.id });
  }

  const tabs: { id: CategoryFilter; label: string }[] = [{ id: "todos", label: "Todas" }, ...categories];

  return (
    <section id="catalogo" className="section catalog" aria-labelledby="catalogo-title">
      <Reveal className="section__head">
        <span className="eyebrow">Catálogo</span>
        <h2 id="catalogo-title" className="section__title">
          Escolha sua peça
        </h2>
        <p className="muted">Peças banhadas a ouro, com garantia de 2 anos. Toque numa peça para ver detalhes e consultar o preço.</p>
      </Reveal>

      <div className="catalog__tools">
        <LayoutGroup id="tabs">
          <div className="tabs" role="tablist" aria-label="Categorias">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={category === t.id}
                className={`tab ${category === t.id ? "is-active" : ""}`}
                onClick={() => {
                  onCategory(t.id);
                  track({ name: "filter_category", category: t.id });
                }}
              >
                {category === t.id && (
                  <motion.span layoutId="tab-pill" className="tab__pill" transition={{ type: "spring", duration: 0.35, bounce: 0 }} />
                )}
                <span className="tab__label">{t.label}</span>
                <span className="tab__count">{counts[t.id]}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>
        <label className="search">
          <SearchIcon />
          <span className="sr-only">Buscar peça</span>
          <input type="search" placeholder="Buscar: coração, argola, prata…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>

      <div className="grid" data-testid="product-grid">
        {!ready ? (
          Array.from({ length: 8 }, (_, i) => <CardSkeleton key={i} />)
        ) : (
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((p, i) => (
              <motion.div
                key={p.id}
                layout={safe ? "position" : false}
                initial={safe ? { opacity: 0, y: 12, filter: "blur(4px)" } : false}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={safe ? { opacity: 0, scale: 0.98, transition: { duration: 0.15 } } : { opacity: 0 }}
                transition={{ type: "spring", duration: 0.45, bounce: 0, delay: safe ? Math.min(i, 8) * 0.03 : 0 }}
              >
                <ProductCard product={p} onOpen={openProduct} priority={i < 4} />
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
      {ready && list.length === 0 && (
        <p className="empty" role="status">
          Nenhuma peça encontrada. Tente outra busca ou chame no WhatsApp que a gente encontra para você.
        </p>
      )}

      {modalLoaded && (
        <Suspense fallback={<TopLoader />}>
          <ProductModal product={selected} onClose={() => setSelected(null)} />
        </Suspense>
      )}
    </section>
  );
}
