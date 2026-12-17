import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";
import { categoryLabel } from "../../domain/catalog";
import { store } from "../../domain/store";
import type { Product } from "../../domain/types";
import { productInquiryMessage, whatsappLink } from "../../domain/whatsapp";
import { track } from "../../observability/track";
import { CloseIcon, InstaIcon, ShieldIcon, WhatsIcon } from "../../ui/Icons";
import { LazyImage } from "../../ui/LazyImage";
import { MagneticButton } from "../../ui/MagneticButton";
import { spring, useMotionSafe } from "../../ui/motion";
import { useCart } from "../cart/CartContext";

interface Props {
  product: Product | null;
  onClose: () => void;
}

/** Detalhe da peça: abre com escala a partir de 0.96 + blur, fecha mais rápido e sutil. */
export default function ProductModal({ product, onClose }: Props) {
  const safe = useMotionSafe();
  const { add, open } = useCart();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!product) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.classList.add("no-scroll");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("no-scroll");
    };
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          className="overlay overlay--center"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
        >
          <motion.div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={(e) => e.stopPropagation()}
            initial={safe ? { opacity: 0, scale: 0.96, y: 12, filter: "blur(4px)" } : { opacity: 0 }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
            exit={safe ? { opacity: 0, scale: 0.98, transition: { duration: 0.15 } } : { opacity: 0 }}
            transition={spring}
          >
            <button ref={closeRef} type="button" className="icon-btn modal__close" onClick={onClose} aria-label="Fechar">
              <CloseIcon />
            </button>
            <div className="modal__media-wrap">
              <LazyImage
                src={product.image}
                srcSmall={product.imageSmall}
                placeholder={product.placeholder}
                alt={product.name}
                className="modal__media"
                sizes="(max-width: 860px) 100vw, 460px"
                fit="contain"
                ratio={product.ratio}
                priority
              />
            </div>
            <div className="modal__body">
              <span className="eyebrow">{categoryLabel(product.category)}</span>
              <h2 id="modal-title" className="modal__title">
                {product.name}
              </h2>
              <p>{product.description}</p>
              <ul className="modal__perks">
                <li>
                  <ShieldIcon size={18} /> Garantia de {store.warrantyYears} anos
                </li>
                <li>Banhada a ouro, semijoias {store.brand.replace("Semijoias ", "")}</li>
                <li>Pagamento: {store.payments.join(", ")}</li>
              </ul>
              <div className="modal__actions">
                <MagneticButton
                  href={whatsappLink(productInquiryMessage(product))}
                  target="_blank"
                  className="btn--gold"
                  strength={0.2}
                  onClick={() => track({ name: "whatsapp_inquiry", productId: product.id })}
                  testId="consultar-whatsapp"
                >
                  <WhatsIcon /> Consultar preço no WhatsApp
                </MagneticButton>
                <button
                  type="button"
                  className="btn btn--ghost hover-feedback"
                  onClick={() => {
                    add(product.id);
                    onClose();
                    open();
                  }}
                >
                  Adicionar à sacola
                </button>
              </div>
              <a className="link-btn" href={product.instagram} target="_blank" rel="noopener noreferrer">
                <InstaIcon size={16} /> Ver o post no Instagram
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
