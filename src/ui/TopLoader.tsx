import { motion } from "motion/react";

/** Barra de carregamento no topo, usada enquanto partes da página chegam (lazy). */
export function TopLoader() {
  return (
    <div className="top-loader" role="progressbar" aria-label="Carregando" aria-busy="true">
      <motion.span
        className="top-loader__bar"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 0.85 }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}
