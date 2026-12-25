import { MotionConfig } from "motion/react";
import { lazy, Suspense, useCallback, useState } from "react";
import type { CategoryFilter } from "../domain/catalog";
import { features } from "../domain/features";
import { CartProvider, useCart } from "../features/cart/CartContext";
import { BrandFilm } from "../features/catalog/BrandFilm";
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
const TryOn = lazy(() => import("../features/tryon/TryOn"));

/** /provador (ou #provador) abre o provador em tela cheia. */
export function isTryOnRoute(path: string, hash: string): boolean {
  return /^\/provador\/?$/.test(path) || hash === "#provador";
}

function TryOnPage() {
  const params = new URLSearchParams(window.location.search);
  return (
    <main className="tryon-page">
      <Suspense fallback={<TopLoader />}>
        <TryOn page initialItemId={params.get("peca") ?? undefined} onClose={() => window.location.assign("/")} />
      </Suspense>
    </main>
  );
}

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
  const [tryOnRoute] = useState(() => features.tryOn && isTryOnRoute(window.location.pathname, window.location.hash));

  const goToCatalog = useCallback((c: CategoryFilter) => {
    setCategory(c);
    document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  if (tryOnRoute) {
    return (
      <MotionConfig reducedMotion="user">
        <CartProvider>
          <TryOnPage />
        </CartProvider>
      </MotionConfig>
    );
  }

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
          <BrandFilm target="sarmanho" />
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
