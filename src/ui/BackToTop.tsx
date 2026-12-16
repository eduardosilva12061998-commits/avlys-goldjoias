import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import { enter, spring, useMotionSafe } from "./motion";

/** (10) Back to top: aparece depois de rolar e mostra o progresso da página no anel. */
export function BackToTop() {
  const safe = useMotionSafe();
  const { scrollY, scrollYProgress } = useScroll();
  const [visible, setVisible] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setVisible(v > 600));

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          className="back-to-top"
          aria-label="Voltar ao topo"
          onClick={() => window.scrollTo({ top: 0, behavior: safe ? "smooth" : "auto" })}
          initial={enter.initial}
          animate={enter.animate}
          exit={enter.exit}
          transition={spring}
          whileTap={{ scale: 0.94 }}
        >
          <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
            <circle cx="24" cy="24" r="21" className="back-to-top__track" />
            <motion.circle cx="24" cy="24" r="21" className="back-to-top__bar" style={{ pathLength: scrollYProgress }} />
            <path d="M24 31V17M17 23l7-7 7 7" className="back-to-top__arrow" />
          </svg>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
