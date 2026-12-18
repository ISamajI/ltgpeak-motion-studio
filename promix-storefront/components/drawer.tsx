"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { CloseIcon } from "./icons";

const FOCUSABLE = 'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';

/** Accessible slide-over: focus trap, Escape to close, scroll lock, focus restore. */
export function Drawer({ open, onClose, title, side = "right", children, wide }: { open: boolean; onClose: () => void; title: string; side?: "right" | "left" | "bottom"; children: ReactNode; wide?: boolean }) {
  const panel = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus() ?? panel.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !panel.current) return;
      const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open, onClose]);

  const hidden = side === "right" ? { x: "100%" } : side === "left" ? { x: "-100%" } : { y: "100%" };
  const pos =
    side === "right"
      ? `right-0 top-0 h-dvh w-full ${wide ? "max-w-[560px]" : "max-w-[460px]"}`
      : side === "left"
        ? "left-0 top-0 h-dvh w-full max-w-[420px]"
        : "bottom-0 left-0 right-0 max-h-[88dvh] rounded-t-3xl md:left-1/2 md:right-auto md:w-[720px] md:-translate-x-1/2";

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80]">
          <motion.div className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} onClick={onClose} aria-hidden />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            className={`absolute flex flex-col bg-paper shadow-2xl outline-none ${pos}`}
            initial={reduce ? { opacity: 0 } : hidden}
            animate={reduce ? { opacity: 1 } : { x: side === "bottom" ? undefined : 0, y: 0 }}
            exit={reduce ? { opacity: 0 } : hidden}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5 md:px-7">
              <h2 className="text-[12px] font-semibold uppercase tracking-[0.2em]">{title}</h2>
              <button onClick={onClose} aria-label={`Close ${title.toLowerCase()}`} className="-mr-2 grid h-10 w-10 place-items-center rounded-full hover:bg-sand">
                <CloseIcon />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
