import { MotionConfig } from "motion/react";
import { lazy, Suspense, useCallback, useState } from "react";
import type { CategoryFilter } from "../domain/catalog";
import { CartProvider, useCart } from "../features/cart/CartContext";
import { BrandShowcase } from "../features/catalog/BrandShowcase";
import { Catalog } from "../features/catalog/Catalog";
import { BackToTop } from "../ui/BackToTop";
import { CustomCursor } from "../ui/CustomCursor";
import { ScrollProgress } from "../ui/ScrollProgress";
import { TopLoader } from "../ui/TopLoader";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Benefits, ChristmasBanner, Featured, Footer, HowToBuy } from "./Sections";

const CartDrawer = lazy(() => import("../features/cart/CartDrawer"));

function LazyCart() {
  const { isOpen } = useCart();
  const [loaded, setLoaded] = useState(false);
  if (isOpen && !loaded) setLoaded(true);
  if (!loaded) return null;
  return (
    <Suspense fallback={<TopLoader />}>
      <CartDrawer />
    </Suspense>
  );
}

export function App() {
  const [category, setCategory] = useState<CategoryFilter>("todos");

  const goToCatalog = useCallback((c: CategoryFilter) => {
    setCategory(c);
    document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <CartProvider>
        <ScrollProgress />
        <CustomCursor />
        <a className="skip-link" href="#catalogo">
          Pular para o catálogo
        </a>
        <Header onCategory={goToCatalog} />
        <main>
          <Hero />
          <Benefits />
          <Featured onSeeAll={() => goToCatalog("todos")} />
          <BrandShowcase
            brand="Sarmanho"
            id="sarmanho"
            eyebrow="Marca parceira"
            title="Coleção Sarmanho"
            text="Peças selecionadas da marca Sarmanho: anéis, colares, brincos, conjuntos e peças infantis. Toque numa peça para ver as fotos e consultar o preço no WhatsApp."
          />
          <Catalog category={category} onCategory={setCategory} />
          <ChristmasBanner />
          <HowToBuy />
        </main>
        <Footer />
        <BackToTop />
        <LazyCart />
      </CartProvider>
    </MotionConfig>
  );
}
