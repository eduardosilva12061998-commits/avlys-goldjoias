import { featuredProducts, imageFit } from "../domain/catalog";
import { store } from "../domain/store";
import { whatsappLink } from "../domain/whatsapp";
import { useCart } from "../features/cart/CartContext";
import { BrandLogo } from "../ui/BrandLogo";
import { CardIcon, GiftIcon, InstaIcon, ShieldIcon, SparkIcon, WhatsIcon } from "../ui/Icons";
import { LazyImage } from "../ui/LazyImage";
import { MagneticButton } from "../ui/MagneticButton";
import { Reveal } from "../ui/Reveal";

const perks = [
  { icon: <ShieldIcon />, title: "Garantia de 2 anos", text: "Semijoias Magold com garantia de dois anos em cada peça." },
  { icon: <SparkIcon />, title: "Banhadas a ouro", text: "Brilho de verdade, zircônias e acabamento delicado." },
  { icon: <CardIcon />, title: "Pague como preferir", text: `${store.payments.join(", ")}.` },
  { icon: <GiftIcon />, title: "Pronta para presentear", text: "Peças por menos de R$ 100 que cabem no seu bolso." },
];

export function Benefits() {
  return (
    <section className="section perks" aria-label="Por que comprar na Avlys">
      <div className="perks__grid container">
        {perks.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.06} className="perk hover-feedback">
            <span className="perk__icon">{p.icon}</span>
            <h3>{p.title}</h3>
            <p className="muted">{p.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Featured({ onSeeAll }: { onSeeAll: () => void }) {
  const { add, open } = useCart();
  const list = featuredProducts();
  return (
    <section id="destaques" className="section featured" aria-labelledby="destaques-title">
      <div className="container">
        <Reveal className="section__head section__head--row">
          <div>
            <span className="eyebrow eyebrow--gold">Mais procuradas</span>
            <h2 id="destaques-title" className="section__title section__title--light">
              Destaques da coleção
            </h2>
          </div>
          <button type="button" className="btn btn--outline btn--sm hover-feedback" onClick={onSeeAll}>
            Ver todas as peças
          </button>
        </Reveal>
      </div>
      <div className="rail">
        {list.map((p, i) => (
          <Reveal key={p.id} delay={Math.min(i, 5) * 0.05} className="rail__item">
            <figure className="feat hover-feedback">
              <LazyImage
                src={p.image}
                srcSmall={p.imageSmall}
                placeholder={p.placeholder}
                alt={p.name}
                className="feat__img"
                sizes="280px"
                fit={imageFit(p.ratio)}
                ratio={p.ratio}
              />
              <figcaption>
                <span>{p.name}</span>
                <button
                  type="button"
                  className="link-btn link-btn--gold"
                  onClick={() => {
                    add(p.id);
                    open();
                  }}
                >
                  + Sacola
                </button>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function ChristmasBanner() {
  return (
    <section className="section xmas" aria-labelledby="natal-title">
      <div className="xmas__inner container">
        <Reveal className="xmas__media">
          <LazyImage
            src="/produtos/banner-natal.webp"
            alt="Mãos trocando presentes com semijoias de Natal"
            className="xmas__img"
            sizes="(max-width: 900px) 90vw, 460px"
            ratio={0.75}
          />
        </Reveal>
        <Reveal delay={0.08} className="xmas__copy">
          <span className="eyebrow eyebrow--gold">Natal e Ano Novo</span>
          <h2 id="natal-title" className="section__title section__title--light">
            O Natal está nos pequenos detalhes
          </h2>
          <p>
            Peças delicadas e cheias de personalidade para compor o seu visual, ou para presentear quem você ama. Garanta a sua e arrase
            nesse Natal.
          </p>
          <MagneticButton href="#catalogo" className="btn--gold">
            Escolher presente
          </MagneticButton>
        </Reveal>
      </div>
    </section>
  );
}

const steps = [
  { n: "1", title: "Escolha", text: "Navegue pelo catálogo e adicione as peças à sacola." },
  { n: "2", title: "Envie pelo WhatsApp", text: "Sua sacola vira uma mensagem pronta para a Avlys." },
  { n: "3", title: "Combine e receba", text: "Receba os valores, pague por Pix, cartão ou dinheiro e combine a entrega." },
];

export function HowToBuy() {
  return (
    <section id="como-comprar" className="section how" aria-labelledby="como-title">
      <div className="container">
        <Reveal className="section__head">
          <span className="eyebrow">Simples e rápido</span>
          <h2 id="como-title" className="section__title">
            Como comprar
          </h2>
        </Reveal>
        <ol className="how__steps">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 0.08} className="how__step">
              <span className="how__n">{s.n}</span>
              <h3>{s.title}</h3>
              <p className="muted">{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner container">
        <div className="footer__brand">
          <BrandLogo size={96} />
          <div>
            <strong className="footer__name">Avlys Gold Jóias</strong>
            <p className="muted">
              {store.brand} · {store.city}
            </p>
          </div>
        </div>
        <div className="footer__cta">
          <MagneticButton href={whatsappLink("Olá, Avlys Gold Jóias! Vim pelo site.")} target="_blank" className="btn--gold">
            <WhatsIcon /> {store.whatsappDisplay}
          </MagneticButton>
          <a className="btn btn--outline hover-feedback" href={store.instagram} target="_blank" rel="noopener noreferrer">
            <InstaIcon /> {store.instagramHandle}
          </a>
        </div>
        <p className="footer__legal muted small">
          © {new Date().getFullYear()} Avlys Gold Jóias. Semijoias banhadas a ouro com garantia de {store.warrantyYears} anos. Formas de
          pagamento: {store.payments.join(", ")}.
        </p>
      </div>
    </footer>
  );
}
