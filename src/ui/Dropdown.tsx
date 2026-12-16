import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";

interface DropdownItem {
  id: string;
  label: string;
  hint?: string;
}

interface DropdownProps {
  label: ReactNode;
  items: readonly DropdownItem[];
  onSelect: (id: string) => void;
}

/** (7) Dropdown menu: abre a partir do botão (transform-origin no topo), fecha com Esc e clique fora. */
export function Dropdown({ label, items, onSelect }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [viaKeyboard, setViaKeyboard] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="dropdown" ref={ref}>
      <button
        type="button"
        className="nav__link dropdown__trigger"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={(e) => {
          setViaKeyboard(e.detail === 0);
          setOpen((o) => !o);
        }}
      >
        {label}
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className={open ? "chev is-open" : "chev"}>
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            id={menuId}
            className="dropdown__menu"
            initial={viaKeyboard ? false : { opacity: 0, scale: 0.96, y: -4, filter: "blur(2px)" }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
            exit={viaKeyboard ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.98, transition: { duration: 0.12 } }}
            transition={{ type: "spring", duration: 0.28, bounce: 0 }}
            style={{ transformOrigin: "top center" }}
          >
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="dropdown__item"
                  onClick={() => {
                    onSelect(item.id);
                    setOpen(false);
                  }}
                >
                  <span>{item.label}</span>
                  {item.hint && <span className="dropdown__hint">{item.hint}</span>}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
