import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";
import { MAX_QUANTITY } from "../../domain/cart";
import { findProduct } from "../../domain/catalog";
import { orderMessage, whatsappLink } from "../../domain/whatsapp";
import { track } from "../../observability/track";
import { CloseIcon, WhatsIcon } from "../../ui/Icons";
import { LazyImage } from "../../ui/LazyImage";
import { MagneticButton } from "../../ui/MagneticButton";
import { spring, useMotionSafe } from "../../ui/motion";
import { useCart } from "./CartContext";

/** Sacola lateral: entra deslizando, sai de forma mais sutil, e fecha o pedido no WhatsApp. */
export default function CartDrawer() {
  const { lines, isOpen, close, dispatch, count } = useCart();
  const safe = useMotionSafe();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    document.body.classList.add("no-scroll");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("no-scroll");
    };
  }, [isOpen, close]);

  const href = whatsappLink(orderMessage(lines));

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="overlay"
            onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
          />
          <motion.aside
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Sua sacola"
            initial={safe ? { x: "100%" } : { opacity: 0 }}
            animate={safe ? { x: 0 } : { opacity: 1 }}
            exit={safe ? { x: "60%", opacity: 0, transition: { duration: 0.2 } } : { opacity: 0 }}
            transition={spring}
          >
            <header className="drawer__head">
              <h2>
                Sua sacola <span className="muted">({count})</span>
              </h2>
              <button ref={closeRef} type="button" className="icon-btn" onClick={close} aria-label="Fechar sacola">
                <CloseIcon />
              </button>
            </header>
            {lines.length === 0 ? (
              <div className="drawer__empty">
                <p>Sua sacola está vazia.</p>
                <p className="muted">Escolha suas peças favoritas e finalize pelo WhatsApp.</p>
              </div>
            ) : (
              <ul className="drawer__list">
                <AnimatePresence initial={false}>
                  {lines.map((line) => {
                    const p = findProduct(line.productId);
                    if (!p) return null;
                    return (
                      <motion.li
                        key={line.productId}
                        layout={safe}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 16, transition: { duration: 0.16 } }}
                        className="drawer__item"
                      >
                        <LazyImage src={p.imageSmall} placeholder={p.placeholder} alt={p.name} className="drawer__thumb" sizes="64px" />
                        <div className="drawer__info">
                          <strong>{p.name}</strong>
                          <fieldset className="qty">
                            <legend className="sr-only">{`Quantidade de ${p.name}`}</legend>
                            <button
                              type="button"
                              aria-label="Diminuir"
                              onClick={() => dispatch({ type: "setQuantity", productId: p.id, quantity: line.quantity - 1 })}
                            >
                              −
                            </button>
                            <span data-testid={`qty-${p.id}`}>{line.quantity}</span>
                            <button
                              type="button"
                              aria-label="Aumentar"
                              disabled={line.quantity >= MAX_QUANTITY}
                              onClick={() => dispatch({ type: "setQuantity", productId: p.id, quantity: line.quantity + 1 })}
                            >
                              +
                            </button>
                          </fieldset>
                        </div>
                        <button type="button" className="link-btn" onClick={() => dispatch({ type: "remove", productId: p.id })}>
                          Remover
                        </button>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            )}
            <footer className="drawer__foot">
              <p className="muted small">Você recebe os valores e combina a entrega direto com a Avlys. Pix, cartão ou dinheiro.</p>
              <MagneticButton
                href={href}
                target="_blank"
                className="btn--gold btn--block"
                strength={0.15}
                testId="finalizar-whatsapp"
                onClick={() => track({ name: "whatsapp_order", items: count })}
              >
                <WhatsIcon /> Finalizar pedido no WhatsApp
              </MagneticButton>
            </footer>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
