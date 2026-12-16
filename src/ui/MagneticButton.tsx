import { motion, useMotionValue, useSpring } from "motion/react";
import type { ReactNode } from "react";
import { useMotionSafe } from "./motion";

interface MagneticProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  className?: string;
  strength?: number;
  ariaLabel?: string;
  target?: string;
  testId?: string;
}

/** (1) Magnetic button: o botão acompanha levemente o ponteiro. */
export function MagneticButton({ children, href, onClick, className = "", strength = 0.3, ariaLabel, target, testId }: MagneticProps) {
  const safe = useMotionSafe();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });

  function onMove(e: React.PointerEvent<HTMLElement>) {
    if (!safe || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  }
  function reset() {
    x.set(0);
    y.set(0);
  }

  const common = {
    className: `btn magnetic ${className}`,
    style: { x: sx, y: sy },
    onPointerMove: onMove,
    onPointerLeave: reset,
    whileTap: { scale: 0.97 },
    "aria-label": ariaLabel,
    "data-cursor": "hover",
    "data-testid": testId,
  };

  if (href) {
    return (
      <motion.a href={href} target={target} rel={target ? "noopener noreferrer" : undefined} onClick={onClick} {...common}>
        {children}
      </motion.a>
    );
  }
  return (
    <motion.button type="button" onClick={onClick} {...common}>
      {children}
    </motion.button>
  );
}
