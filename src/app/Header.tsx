import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import { type CategoryFilter, categories } from "../domain/catalog";
import { features } from "../domain/features";
import { store } from "../domain/store";
import { useCart } from "../features/cart/CartContext";
import { BrandLogo } from "../ui/BrandLogo";
import { Dropdown } from "../ui/Dropdown";
import { BagIcon, InstaIcon, LockIcon } from "../ui/Icons";

interface Props {
  onCategory: (c: CategoryFilter) => void;
}

/** (5) Sticky nav: fica no topo, ganha fundo ao rolar e se esconde ao descer rápido. */
export function Header({ onCategory }: Props) {
  const { count, open } = useCart();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > 480 && y > prev + 4);
  });

  return (
    <motion.header
      className={`nav ${scrolled ? "is-scrolled" : ""}`}
      animate={{ y: hidden ? "-100%" : "0%" }}
      transition={{ type: "spring", duration: 0.35, bounce: 0 }}
    >
      <div className="nav__inner container">
        <a href="#inicio" className="nav__brand" aria-label={`${store.name}, início`}>
          <BrandLogo size={48} priority />
          <span className="nav__name">
            <span className="nav__avlys">AVLYS</span>
            <span className="nav__gold">GOLD JÓIAS</span>
          </span>
        </a>
        <nav className="nav__links" aria-label="Principal">
          <Dropdown
            label="Peças"
            items={categories.map((c) => ({ id: c.id, label: c.label }))}
            onSelect={(id) => onCategory(id as CategoryFilter)}
          />
          <a className="nav__link hide-sm" href="#destaques">
            Destaques
          </a>
          <a className="nav__link hide-sm" href="#sarmanho">
            Sarmanho
          </a>
          {features.tryOn ? (
            <a className="nav__link nav__link--accent" href="/provador">
              Provador
            </a>
          ) : (
            <button type="button" className="nav__link nav__link--locked" disabled title="Provador indisponível no momento">
              <LockIcon size={14} /> Provador
            </button>
          )}
          <a className="nav__link hide-sm" href="#como-comprar">
            Como comprar
          </a>
        </nav>
        <div className="nav__actions">
          <a className="icon-btn hide-sm" href={store.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
            <InstaIcon />
          </a>
          <button
            type="button"
            className="icon-btn bag-btn"
            onClick={open}
            aria-label={`Abrir sacola, ${count} itens`}
            data-testid="open-cart"
          >
            <BagIcon />
            <AnimatePresence>
              {count > 0 && (
                <motion.span
                  key={count}
                  className="bag-btn__count"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ type: "spring", duration: 0.3, bounce: 0.2 }}
                >
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>
    </motion.header>
  );
}
