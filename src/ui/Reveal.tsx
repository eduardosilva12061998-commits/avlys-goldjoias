import { motion } from "motion/react";
import type { ReactNode } from "react";
import { spring, useMotionSafe } from "./motion";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li";
}

/** (4) Scroll reveal: entra com opacidade, deslocamento e blur ao aparecer na tela, uma vez só. */
export function Reveal({ children, delay = 0, className, as = "div" }: RevealProps) {
  const safe = useMotionSafe();
  const Comp = motion[as];
  if (!safe) return <Comp className={className}>{children}</Comp>;
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y: 16, filter: "blur(4px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ ...spring, delay }}
    >
      {children}
    </Comp>
  );
}
