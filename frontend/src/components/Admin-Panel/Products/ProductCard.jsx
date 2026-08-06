"use client";

import { useState } from "react";
import { Archive, Eye, Pencil, RotateCcw, Trash2, ZoomIn } from "lucide-react";
import { AdminBadge, AdminButton, AdminCard, AdminCardContent } from "@/components/admin-ui";
import ProductStatusBadge from "./ProductStatusBadge";
import ProductImageLightbox from "@/components/ProductImageLightbox";
import { getPrimaryProductImage, getSecondaryProductImage } from "@/lib/productMedia";
import { formatPriceFa } from "@/lib/currency";

export default function ProductCard({ product, onView, onEdit, onArchive, onRestore, onHardDelete }) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const title = product?.title || "(بدون عنوان)";
  const categoryName = product?.categoryId?.name || "بدون دسته";
  const status = String(product?.status || "DRAFT").toUpperCase();
  const isArchived = status === "ARCHIVED";
  const primaryImage = getPrimaryProductImage(product);
  const secondaryImage = getSecondaryProductImage(product);

  return (
    <>
      <ProductImageLightbox product={previewOpen ? product : null} onClose={() => setPreviewOpen(false)} />
      <AdminCard elevated className="overflow-hidden">
        <AdminCardContent className="p-0">
          <div className="group/image relative aspect-square overflow-hidden bg-[var(--adm-surface-2)]">
            {primaryImage?.url ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={primaryImage.url} alt={primaryImage.alt || title} className="h-full w-full object-contain p-3 transition duration-300" loading="lazy" />
                {secondaryImage?.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={secondaryImage.url} alt={secondaryImage.alt || `${title} - تصویر دوم`} className="absolute inset-0 h-full w-full bg-[var(--adm-surface-2)] object-contain p-3 opacity-0 transition duration-300 group-hover/image:opacity-100 group-focus-within/image:opacity-100" loading="lazy" />
                ) : null}
                <div className="absolute inset-0 bg-black/0 transition group-hover/image:bg-black/30 group-focus-within/image:bg-black/30" />
                <button type="button" onClick={() => setPreviewOpen(true)} className="absolute left-1/2 top-1/2 z-10 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-2xl bg-white/95 px-4 py-2 text-sm font-black text-slate-900 opacity-0 shadow-xl transition hover:scale-105 group-hover/image:opacity-100 group-focus-within/image:opacity-100" aria-label="بازکردن گالری محصول">
                  <ZoomIn className="h-5 w-5" />
                  گالری
                </button>
              </>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[var(--adm-text-muted)]">بدون تصویر</div>
            )}
            <div className="absolute right-3 top-3"><ProductStatusBadge status={product?.status} visible={product?.visible} /></div>
          </div>

          <div className="space-y-3 p-3">
            <div className="space-y-2 text-xs leading-6">
              <div className="flex items-start gap-4">
                <span className="w-20 shrink-0 font-black text-[var(--adm-text-muted)]">نام محصول:</span>
                <span className="line-clamp-2 font-bold text-[var(--adm-text)]">{title}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="w-20 shrink-0 font-black text-[var(--adm-text-muted)]">دسته‌بندی:</span>
                <AdminBadge variant="info">{categoryName}</AdminBadge>
              </div>
              <div className="flex items-center gap-4">
                <span className="w-20 shrink-0 font-black text-[var(--adm-text-muted)]">قیمت:</span>
                <span className="font-black text-[var(--adm-primary)]">{formatPriceFa(product?.price, product?.currency)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-[color:var(--adm-border)] pt-3">
              <AdminButton variant="secondary" size="sm" leftIcon={Eye} onClick={() => onView?.(product)}>مشاهده</AdminButton>
              <AdminButton variant="secondary" size="sm" leftIcon={Pencil} onClick={() => onEdit?.(product)}>ویرایش</AdminButton>
              {isArchived ? (
                <AdminButton variant="success" size="sm" leftIcon={RotateCcw} onClick={() => onRestore?.(product)}>بازگردانی</AdminButton>
              ) : (
                <AdminButton variant="secondary" size="sm" leftIcon={Archive} onClick={() => onArchive?.(product)}>آرشیو</AdminButton>
              )}
              <AdminButton variant="danger" size="sm" leftIcon={Trash2} onClick={() => onHardDelete?.(product)}>حذف دائمی</AdminButton>
            </div>
          </div>
        </AdminCardContent>
      </AdminCard>
    </>
  );
}
