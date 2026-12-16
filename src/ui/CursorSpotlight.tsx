import type { ReactNode } from "react";
import { useRef } from "react";

/** (2) Cursor spotlight: luz dourada suave que segue o ponteiro dentro da área. */
export function CursorSpotlight({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${e.clientX - r.left}px`);
    el.style.setProperty("--spot-y", `${e.clientY - r.top}px`);
  }
  return (
    <div ref={ref} className={`spotlight ${className}`} onPointerMove={onMove}>
      {children}
    </div>
  );
}
