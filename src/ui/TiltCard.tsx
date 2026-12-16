import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";
import type { ReactNode } from "react";
import { useMotionSafe } from "./motion";

/** (3) Tilt card: inclinação 3D sutil e reflexo de luz seguindo o ponteiro. */
export function TiltCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  const safe = useMotionSafe();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [6, -6]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(px, [0, 1], [-6, 6]), { stiffness: 200, damping: 20 });
  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx} ${gy}, rgba(255,243,201,0.22), transparent 55%)`;

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!safe || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  }
  function reset() {
    px.set(0.5);
    py.set(0.5);
  }

  return (
    <motion.div
      className={`tilt ${className}`}
      style={safe ? { rotateX: rx, rotateY: ry, transformPerspective: 900 } : undefined}
      onPointerMove={onMove}
      onPointerLeave={reset}
    >
      {children}
      {safe && <motion.span className="tilt__glare" style={{ background: glare }} aria-hidden="true" />}
    </motion.div>
  );
}
