"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { getProductMediaGroups } from "@/lib/productMedia";

const itemUrl = (item) => String(item?.url || item?.publicUrl || "").trim();
const identity = (item) => item?.key ? `key:${item.key}` : `url:${itemUrl(item)}`;
const isVideo = (item) => ["video", "embed"].includes(String(item?.type || item?.kind || "").toLowerCase());

export default function ProductImageLightbox({ image, product, initialItem, onClose }) {
  const groups = useMemo(() => {
    if (product) return getProductMediaGroups(product);
    const single = initialItem || image;
    return [{ id: "single", label: "رسانه", items: itemUrl(single) ? [single] : [] }];
  }, [image, initialItem, product]);
  const items = useMemo(() => groups.flatMap((group) => group.items), [groups]);
  const requestedItem = initialItem || image;
  const requestedIdentity = identity(requestedItem);
  const [activeIndex, setActiveIndex] = useState(0);
  const open = items.length > 0;
  const current = items[activeIndex] || items[0];

  useEffect(() => {
    if (!open) return;
    const index = requestedIdentity ? items.findIndex((item) => identity(item) === requestedIdentity) : 0;
    setActiveIndex(index >= 0 ? index : 0);
  }, [open, requestedIdentity, items]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
      if (event.key === "ArrowLeft") setActiveIndex((index) => (index + 1) % items.length);
      if (event.key === "ArrowRight") setActiveIndex((index) => (index - 1 + items.length) % items.length);
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [items.length, onClose, open]);

  if (!open || !current || typeof document === "undefined") return null;
  const goPrevious = () => setActiveIndex((index) => (index - 1 + items.length) % items.length);
  const goNext = () => setActiveIndex((index) => (index + 1) % items.length);

  return createPortal(
    <div className="fixed inset-0 z-[3000] flex items-center justify-center p-2 sm:p-5" role="dialog" aria-modal="true" aria-label="گالری رسانه‌های محصول">
      <button type="button" className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={onClose} aria-label="بستن گالری" />
      <div className="relative z-10 flex max-h-[96vh] w-full max-w-7xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-slate-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-white">
          <div className="text-sm font-bold">{product?.title || current?.alt || "رسانه محصول"}</div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-white/65">{new Intl.NumberFormat("fa-IR").format(activeIndex + 1)} از {new Intl.NumberFormat("fa-IR").format(items.length)}</span>
            <button type="button" onClick={onClose} className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20" aria-label="بستن">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center justify-center bg-black px-14 py-3 sm:min-h-[420px]">
          {isVideo(current) ? (
            <video key={itemUrl(current)} src={itemUrl(current)} poster={current?.posterUrl || current?.poster || undefined} controls autoPlay className="max-h-[58vh] max-w-full rounded-2xl object-contain" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={itemUrl(current)} alt={current?.alt || product?.title || "تصویر محصول"} className="max-h-[58vh] max-w-full rounded-2xl object-contain" />
          )}

          {items.length > 1 ? (
            <>
              <button type="button" onClick={goPrevious} className="absolute right-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25" aria-label="رسانه قبلی">
                <ChevronRight className="h-7 w-7" />
              </button>
              <button type="button" onClick={goNext} className="absolute left-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25" aria-label="رسانه بعدی">
                <ChevronLeft className="h-7 w-7" />
              </button>
            </>
          ) : null}
        </div>

        <div className="max-h-[34vh] overflow-y-auto border-t border-white/10 bg-slate-950 p-3 sm:p-4">
          <div className={`grid gap-3 ${product ? "lg:grid-cols-2" : "grid-cols-1"}`}>
            {groups.map((group) => (
              <section key={group.id} className="rounded-2xl border border-white/15 bg-white/[0.04] p-3">
                <div className="mb-2 flex items-center justify-between text-xs font-black text-white">
                  <span>{group.label}</span>
                  <span className="text-white/50">{new Intl.NumberFormat("fa-IR").format(group.items.length)}</span>
                </div>
                {group.items.length ? (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {group.items.map((item) => {
                      const globalIndex = items.findIndex((candidate) => identity(candidate) === identity(item));
                      const active = globalIndex === activeIndex;
                      return (
                        <button key={identity(item)} type="button" onClick={() => setActiveIndex(globalIndex)} className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-black transition ${active ? "ring-2 ring-blue-400 ring-offset-2 ring-offset-slate-950" : "opacity-65 hover:opacity-100"}`} aria-label={`نمایش ${item?.alt || group.label}`}>
                          {isVideo(item) ? (
                            <>
                              {item?.posterUrl || item?.poster ? <img src={item.posterUrl || item.poster} alt="" className="h-full w-full object-contain" /> : <div className="h-full w-full bg-slate-900" />}
                              <span className="absolute inset-0 flex items-center justify-center bg-black/35"><Play className="h-6 w-6 fill-white text-white" /></span>
                            </>
                          ) : (
                            <img src={itemUrl(item)} alt={item?.alt || ""} className="h-full w-full object-contain p-1" loading="lazy" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex h-20 items-center justify-center rounded-xl border border-dashed border-white/10 text-xs text-white/35">رسانه‌ای ثبت نشده</div>
                )}
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
