import { motion } from "motion/react";
import { store } from "../domain/store";
import { whatsappLink } from "../domain/whatsapp";
import { BrandLogo } from "../ui/BrandLogo";
import { CursorSpotlight } from "../ui/CursorSpotlight";
import { WhatsIcon } from "../ui/Icons";
import { LazyImage } from "../ui/LazyImage";
import { MagneticButton } from "../ui/MagneticButton";
import { useMotionSafe } from "../ui/motion";

const item = {
  hidden: { opacity: 0, y: 14, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)" },
};

export function Hero() {
  const safe = useMotionSafe();
  return (
    <CursorSpotlight className="hero">
      <section id="inicio" className="hero__inner container" aria-labelledby="hero-title">
        <motion.div
          className="hero__copy"
          initial={safe ? "hidden" : false}
          animate="show"
          transition={{ staggerChildren: 0.08, delayChildren: 0.1 }}
        >
          <motion.div
            variants={item}
            transition={{ type: "spring", duration: 0.6, bounce: 0 }}
            className="hero__brands"
            data-testid="hero-marcas"
          >
            <span className="eyebrow eyebrow--gold">Trabalhamos com</span>
            <div className="hero__brand-logos">
              <a href="#catalogo" className="hover-feedback">
                <img src="/marcas/magold.webp" alt="Magold Semijoias" width={472} height={184} />
              </a>
              <a href="#sarmanho" className="hover-feedback">
                <img src="/marcas/sarmanho.svg" alt="Sarmanho Joias" width={382} height={133} />
              </a>
            </div>
          </motion.div>
          <motion.h1 variants={item} transition={{ type: "spring", duration: 0.6, bounce: 0 }} id="hero-title" className="hero__title">
            O brilho que faltava para fechar o ano <em>com chave de ouro</em>.
          </motion.h1>
          <motion.p variants={item} transition={{ type: "spring", duration: 0.6, bounce: 0 }} className="hero__lead">
            Brincos, anéis, colares e pulseiras banhados a ouro. Peças elegantes por menos de R$ 100, com entrega combinada pelo WhatsApp.
          </motion.p>
          <motion.div variants={item} transition={{ type: "spring", duration: 0.6, bounce: 0 }} className="hero__ctas">
            <MagneticButton href="#catalogo" className="btn--gold btn--lg" testId="ver-catalogo">
              Ver catálogo
            </MagneticButton>
            <MagneticButton
              href={whatsappLink("Olá, Avlys Gold Jóias! Vim pelo site e quero ver as peças disponíveis.")}
              target="_blank"
              className="btn--outline btn--lg"
            >
              <WhatsIcon /> Falar no WhatsApp
            </MagneticButton>
          </motion.div>
          <motion.ul variants={item} transition={{ type: "spring", duration: 0.6, bounce: 0 }} className="hero__trust">
            <li>
              <strong>2 anos</strong> de garantia na linha Magold
            </li>
            <li>
              <strong>Pix, cartão</strong> ou dinheiro
            </li>
            <li>
              <strong>{store.city}</strong>
            </li>
          </motion.ul>
        </motion.div>

        <motion.div
          className="hero__visual"
          initial={safe ? { opacity: 0, scale: 0.96, filter: "blur(8px)" } : false}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ type: "spring", duration: 0.9, bounce: 0, delay: 0.15 }}
        >
          <div className="hero__frame">
            <LazyImage
              src="/produtos/banner-hero.webp"
              alt="Semijoias Magold em caixas de presente de Natal"
              className="hero__img"
              priority
              sizes="(max-width: 900px) 90vw, 480px"
              ratio={0.8276}
            />
          </div>
          <div className="hero__seal" aria-hidden="true">
            <BrandLogo size={150} priority />
          </div>
        </motion.div>
      </section>
    </CursorSpotlight>
  );
}
