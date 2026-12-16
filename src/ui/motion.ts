import type { Transition } from "motion/react";
import { useReducedMotion } from "motion/react";

/**
 * Tokens de movimento (design-motion-principles, contexto e-commerce):
 * Jakub Krehel primário (polimento sutil), Emil Kowalski secundário (restrição em interações frequentes).
 * Só animamos transform, opacity e filter.
 */
const ease = {
  out: [0.22, 1, 0.36, 1] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
};

export const spring: Transition = { type: "spring", duration: 0.45, bounce: 0 };

/** Entrada: opacidade + translateY + blur. Saída: mais sutil que a entrada. */
export const enter = {
  initial: { opacity: 0, y: 12, filter: "blur(4px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: -6, filter: "blur(2px)", transition: { duration: 0.18, ease: ease.out } },
};

export function useMotionSafe(): boolean {
  return !useReducedMotion();
}
