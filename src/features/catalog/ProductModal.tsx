import { AnimatePresence, motion } from "motion/react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { categoryLabel, productPhotos } from "../../domain/catalog";
import { features } from "../../domain/features";
import { store } from "../../domain/store";
import { tryOnFor } from "../../domain/tryon";
import type { Product } from "../../domain/types";
import { productInquiryMessage, whatsappLink } from "../../domain/whatsapp";
import { track } from "../../observability/track";
import { CloseIcon, InstaIcon, LockIcon, ShieldIcon, SparkIcon, WhatsIcon } from "../../ui/Icons";
import { LazyImage } from "../../ui/LazyImage";
import { MagneticButton } from "../../ui/MagneticButton";
import { spring, useMotionSafe } from "../../ui/motion";
import { useCart } from "../cart/CartContext";

const TryOn = lazy(() => import("../tryon/TryOn"));

interface Props {
  product: Product | null;
  onClose: () => void;
}

/** Detalhe da peça: abre com escala a partir de 0.96 + blur, fecha mais rápido e sutil. */
export default function ProductModal({ product, onClose }: Props) {
  const safe = useMotionSafe();
  const { add, open } = useCart();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [lastId, setLastId] = useState<string | null>(null);
  if ((product?.id ?? null) !== lastId) {
    setLastId(product?.id ?? null);
    setPhotoIndex(0);
  }
  const photos = product ? productPhotos(product) : [];
  const [tryOnId, setTryOnId] = useState<string | null>(null);
  const tryOn = product ? tryOnFor(product.id) : [];
  const photo = photos[photoIndex] ?? photos[0];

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
    <>
      <AnimatePresence>
        {tryOnId && (
          <Suspense fallback={null}>
            <TryOn key="tryon" initialItemId={tryOnId} onClose={() => setTryOnId(null)} />
          </Suspense>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {product && !tryOnId && (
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
                <AnimatePresence initial={false} mode="popLayout">
                  {photo && (
                    <motion.div
                      key={photo.image}
                      className="modal__photo"
                      initial={safe ? { opacity: 0, filter: "blur(4px)" } : { opacity: 0 }}
                      animate={{ opacity: 1, filter: "blur(0px)" }}
                      exit={{ opacity: 0, transition: { duration: 0.15 } }}
                      transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                    >
                      <LazyImage
                        src={photo.image}
                        srcSmall={photo.imageSmall}
                        placeholder={photo.placeholder}
                        alt={photoIndex === 0 ? product.name : `${product.name}, foto ${photoIndex + 1}`}
                        className="modal__media"
                        sizes="(max-width: 860px) 100vw, 460px"
                        fit="contain"
                        ratio={photo.ratio}
                        priority
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
                {photos.length > 1 && (
                  <fieldset className="modal__thumbs">
                    <legend className="sr-only">Fotos da peça</legend>
                    {photos.map((ph, i) => (
                      <button
                        key={ph.image}
                        type="button"
                        className="modal__thumb hover-feedback"
                        aria-label={`Ver foto ${i + 1} de ${photos.length}`}
                        aria-pressed={i === photoIndex}
                        onClick={() => setPhotoIndex(i)}
                      >
                        <img src={ph.imageSmall} alt="" loading="lazy" decoding="async" />
                      </button>
                    ))}
                  </fieldset>
                )}
              </div>
              <div className="modal__body">
                <span className="eyebrow">
                  {categoryLabel(product.category)}
                  {product.brand ? ` · ${product.brand}` : ""}
                </span>
                <h2 id="modal-title" className="modal__title">
                  {product.name}
                </h2>
                <p>{product.description}</p>
                <ul className="modal__perks">
                  {product.brand ? (
                    <li>
                      <ShieldIcon size={18} /> Peça original da marca {product.brand}
                    </li>
                  ) : (
                    <>
                      <li>
                        <ShieldIcon size={18} /> Garantia de {store.warrantyYears} anos
                      </li>
                      <li>Banhada a ouro, semijoias {store.brand.replace("Semijoias ", "")}</li>
                    </>
                  )}
                  <li>Pagamento: {store.payments.join(", ")}</li>
                </ul>
                {tryOn[0] && (
                  <button
                    type="button"
                    className={`btn btn--outline-gold tryon-cta ${features.tryOn ? "hover-feedback" : "tryon-cta--locked"}`}
                    disabled={!features.tryOn}
                    onClick={() => {
                      setTryOnId(tryOn[0]?.id ?? null);
                      track({ name: "tryon_open", productId: product.id });
                    }}
                    data-testid="experimentar"
                  >
                    {features.tryOn ? (
                      <>
                        <SparkIcon size={18} /> Experimentar no provador
                      </>
                    ) : (
                      <>
                        <LockIcon size={18} /> Provador indisponível
                      </>
                    )}
                  </button>
                )}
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
                {product.instagram && (
                  <a className="link-btn" href={product.instagram} target="_blank" rel="noopener noreferrer">
                    <InstaIcon size={16} /> Ver o post no Instagram
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
