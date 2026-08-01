"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const TOOLTIP_WIDTH = 256;
const VIEWPORT_GAP = 16;

export default function FieldHelpLabel({ label, description, children, className }) {
  const triggerRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current || typeof window === "undefined") return;

    const rect = triggerRef.current.getBoundingClientRect();
    const maxLeft = Math.max(VIEWPORT_GAP, window.innerWidth - TOOLTIP_WIDTH - VIEWPORT_GAP);
    const left = Math.min(Math.max(rect.right - TOOLTIP_WIDTH, VIEWPORT_GAP), maxLeft);

    const estimatedHeight = 132;
    const shouldOpenAbove = rect.bottom + estimatedHeight > window.innerHeight - VIEWPORT_GAP;
    const top = shouldOpenAbove
      ? Math.max(VIEWPORT_GAP, rect.top - estimatedHeight - 8)
      : rect.bottom + 8;

    setPosition({ top, left });
  }, []);

  const show = () => {
    updatePosition();
    setOpen(true);
  };

  const hide = () => setOpen(false);

  useEffect(() => {
    if (!open) return undefined;
    const onMove = () => updatePosition();
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    return () => {
      window.removeEventListener("scroll", onMove, true);
      window.removeEventListener("resize", onMove);
    };
  }, [open, updatePosition]);

  if (!description) return children ?? label;

  const content = children ?? label;

  return (
    <span className={cn("inline-flex items-center gap-1.5 align-middle", className)}>
      <span>{content}</span>
      <span
        ref={triggerRef}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        tabIndex={0}
        className="inline-flex h-5 w-5 cursor-help items-center justify-center rounded-full border border-[color:var(--adm-border)] bg-[var(--adm-surface)] text-[var(--adm-text-muted)] transition hover:border-[color:var(--adm-primary)] hover:text-[var(--adm-primary)] focus:border-[color:var(--adm-primary)] focus:text-[var(--adm-primary)] focus:outline-none"
        aria-label="راهنمای فیلد"
      >
        <HelpCircle className="h-3.5 w-3.5" />
      </span>

      {mounted && open
        ? createPortal(
            <div
              className="pointer-events-none fixed z-[9999] rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)] p-3 text-right text-xs font-normal leading-6 text-[var(--adm-text)] opacity-100 shadow-[0_20px_60px_var(--adm-shadow)] transition duration-150"
              style={{ top: position.top, left: position.left, width: TOOLTIP_WIDTH }}
              dir="rtl"
            >
              {description}
            </div>,
            document.body
          )
        : null}
    </span>
  );
}
