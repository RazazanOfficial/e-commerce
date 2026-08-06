"use client";

import { useState } from "react";
import { Eye, Pencil, Archive, RotateCcw, Trash2, ZoomIn } from "lucide-react";
import { AdminCard, AdminCardContent, AdminIconButton } from "@/components/admin-ui";
import ProductStatusBadge from "./ProductStatusBadge";
import ProductImageLightbox from "@/components/ProductImageLightbox";
import { getPrimaryProductImage, getSecondaryProductImage } from "@/lib/productMedia";
import { formatPriceFa } from "@/lib/currency";

export default function ProductCard({
  product,
  onView,
  onEdit,
  onArchive,
  onRestore,
  onHardDelete,
}) {
  const [previewImage, setPreviewImage] = useState(null);
  const title = product?.title || "(بدون عنوان)";
  const categoryName = product?.categoryId?.name || "بدون دسته";
  const status = (product?.status || "DRAFT").toUpperCase();
  const isArchived = status === "ARCHIVED";

  const primaryImage = getPrimaryProductImage(product);
  const secondaryImage = getSecondaryProductImage(product);

  return (
    <>
      <ProductImageLightbox image={previewImage} onClose={() => setPreviewImage(null)} />
      <AdminCard elevated className="overflow-hidden">
      <AdminCardContent className="p-0">
        <div className="group/image relative">
          <div className="relative aspect-square overflow-hidden bg-[var(--adm-surface-2)]">
            {primaryImage?.url ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={primaryImage.url} alt={primaryImage.alt || title} className="h-full w-full object-contain p-3 transition duration-300" loading="lazy" />
                {secondaryImage?.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={secondaryImage.url} alt={secondaryImage.alt || `${title} - تصویر دوم`} className="absolute inset-0 h-full w-full bg-[var(--adm-surface-2)] object-contain p-3 opacity-0 transition duration-300 group-hover/image:opacity-100 group-focus-within/image:opacity-100" loading="lazy" />
                ) : null}
                <div className="absolute inset-0 bg-black/0 transition group-hover/image:bg-black/25 group-focus-within/image:bg-black/25" />
                <button type="button" onClick={() => setPreviewImage(secondaryImage || primaryImage)} className="absolute left-1/2 top-1/2 z-10 inline-flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 opacity-0 shadow-xl transition hover:scale-105 group-hover/image:opacity-100 group-focus-within/image:opacity-100" aria-label="بزرگ‌نمایی تصویر محصول">
                  <ZoomIn className="h-5 w-5" />
                </button>
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[var(--adm-text-muted)] text-sm">
                بدون تصویر
              </div>
            )}
          </div>

          <div className="absolute top-3 right-3">
            <ProductStatusBadge status={product?.status} visible={product?.visible} />
          </div>

          <div className="absolute bottom-2 left-2 right-2">
            <div className="flex items-center justify-center gap-1.5 p-1.5 rounded-2xl bg-[var(--adm-surface)]/85 backdrop-blur border border-[color:var(--adm-border)]">
              <AdminIconButton
                label="مشاهده"
                intent="primary"
                size="sm"
                onClick={() => onView?.(product)}
              >
                <Eye className="w-4 h-4" />
              </AdminIconButton>

              <AdminIconButton
                label="ویرایش"
                intent="info"
                size="sm"
                onClick={() => onEdit?.(product)}
              >
                <Pencil className="w-4 h-4" />
              </AdminIconButton>

              {isArchived ? (
                <AdminIconButton
                  label="بازگردانی"
                  intent="success"
                  size="sm"
                  onClick={() => onRestore?.(product)}
                >
                  <RotateCcw className="w-4 h-4" />
                </AdminIconButton>
              ) : (
                <AdminIconButton
                  label="آرشیو"
                  intent="muted"
                  size="sm"
                  onClick={() => onArchive?.(product)}
                >
                  <Archive className="w-4 h-4" />
                </AdminIconButton>
              )}

              <AdminIconButton
                label="حذف دائمی"
                intent="danger"
                size="sm"
                onClick={() => onHardDelete?.(product)}
              >
                <Trash2 className="w-4 h-4" />
              </AdminIconButton>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-2">
          <div className="min-h-[40px]">
            <div className="text-sm font-bold text-[var(--adm-text)] line-clamp-2">
              {title}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-semibold text-[var(--adm-text)]">
              {formatPriceFa(product?.price, product?.currency)}
            </div>
            <div className="text-xs text-[var(--adm-text-muted)] truncate">
              {categoryName}
            </div>
          </div>
        </div>
      </AdminCardContent>
      </AdminCard>
    </>
  );
}
