"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export default function ProductImageLightbox({ image, onClose }) {
  const url = String(image?.url || image?.publicUrl || "").trim();

  useEffect(() => {
    if (!url) return;
    const onKeyDown = (event) => event.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [url, onClose]);

  if (!url || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[3000] flex items-center justify-center p-4 sm:p-8" role="dialog" aria-modal="true" aria-label="پیش‌نمایش بزرگ تصویر">
      <button type="button" className="absolute inset-0 bg-black/85 backdrop-blur-sm" onClick={onClose} aria-label="بستن پیش‌نمایش" />
      <button type="button" onClick={onClose} className="absolute left-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white" aria-label="بستن">
        <X className="h-6 w-6" />
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={image?.alt || "پیش‌نمایش تصویر محصول"} className="relative max-h-[calc(100vh-3rem)] max-w-[min(96vw,1200px)] rounded-2xl object-contain shadow-2xl" />
    </div>,
    document.body
  );
}
