"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ImageIcon, Images, PlayCircle, Plus, Trash2, UploadCloud, X, ZoomIn } from "lucide-react";
import { AdminField, AdminInput } from "@/components/admin-ui";
import { cn } from "@/lib/utils";
import FieldHelpLabel from "@/components/Admin-Panel/Shared/FieldHelpLabel";

const getMediaType = (item) => String(item?.type || item?.kind || "image").toLowerCase();
const getMediaUrl = (item) => String(item?.url || item?.publicUrl || "").trim();
const hasMedia = (item) => !!String(item?.url || item?.publicUrl || item?.key || "").trim();

function ImageLightbox({ item, onClose }) {
  const url = getMediaUrl(item);

  useEffect(() => {
    if (!url) return;
    const onKeyDown = (event) => event.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [url, onClose]);

  if (!url || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 sm:p-8" role="dialog" aria-modal="true" aria-label="پیش‌نمایش تصویر">
      <button type="button" className="absolute inset-0 bg-black/85 backdrop-blur-sm" onClick={onClose} aria-label="بستن پیش‌نمایش" />
      <button type="button" onClick={onClose} className="absolute left-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white" aria-label="بستن">
        <X className="h-6 w-6" />
      </button>
      <img src={url} alt={item?.alt || "پیش‌نمایش تصویر محصول"} className="relative max-h-[calc(100vh-3rem)] max-w-[min(96vw,1200px)] rounded-2xl object-contain shadow-2xl" />
    </div>,
    document.body
  );
}

function MediaPreviewBox({ item, placeholder = "انتخاب نشده", compact = false, onPreview }) {
  const type = getMediaType(item);
  const url = getMediaUrl(item);

  return (
    <div className={cn("overflow-hidden rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)]", compact ? "h-36" : "h-44")}>
      {url ? (
        type === "video" ? (
          <video src={url} className="h-full w-full object-cover" muted controls={false} preload="metadata" />
        ) : (
          <button type="button" onClick={() => onPreview?.(item)} className="group relative h-full w-full cursor-zoom-in overflow-hidden text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[color:var(--adm-ring)]" aria-label="بزرگ‌نمایی تصویر">
            <img src={url} alt={item?.alt || "رسانه محصول"} className="h-full w-full object-cover" loading="lazy" />
            <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition duration-200 group-hover:bg-black/40 group-hover:opacity-100 group-focus-visible:bg-black/40 group-focus-visible:opacity-100">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/20 text-white shadow-lg backdrop-blur-sm"><ZoomIn className="h-6 w-6" /></span>
            </span>
          </button>
        )
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-2 text-xs text-[var(--adm-text-muted)]">
          {type === "video" ? <PlayCircle className="h-7 w-7" /> : <ImageIcon className="h-7 w-7" />}{placeholder}
        </div>
      )}
    </div>
  );
}

function InlineUploadButton({ label, accept, disabled, onChange }) {
  return (
    <label className={cn("inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs font-bold text-[var(--adm-text)] transition hover:bg-[var(--adm-surface-2)]", disabled ? "pointer-events-none opacity-50" : "")}>
      <UploadCloud className="ml-1.5 h-4 w-4" />{label}
      <input type="file" accept={accept} className="hidden" disabled={disabled} onChange={onChange} />
    </label>
  );
}

function TitleImageSlot({ label, help, item, required, error, uploadingMedia, onPick, onUpload, onRemove, onAltChange, onPreview }) {
  return (
    <div className="rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="text-sm font-black text-[var(--adm-text)]">
          <FieldHelpLabel label={label} description={help} />{required ? <span className="mr-1 text-[var(--adm-error)]">*</span> : null}
        </div>
        {hasMedia(item) ? <button type="button" onClick={onRemove} className="text-xs font-bold text-[var(--adm-error)] hover:underline">حذف</button> : null}
      </div>
      <MediaPreviewBox item={item} placeholder="تصویر انتخاب نشده" compact onPreview={onPreview} />
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={onPick} disabled={uploadingMedia} className="inline-flex h-10 items-center justify-center rounded-xl bg-[var(--adm-primary)] px-3 text-xs font-bold text-[var(--adm-on-primary)] transition hover:opacity-90 disabled:opacity-50">انتخاب از رسانه‌ها</button>
        <InlineUploadButton label="آپلود عکس" accept="image/*" disabled={uploadingMedia} onChange={onUpload} />
      </div>
      {hasMedia(item) ? (
        <div className="mt-3"><AdminField label="متن جایگزین"><AdminInput value={item?.alt || ""} onChange={(event) => onAltChange?.(event.target.value)} placeholder="مثلاً: نمای جلوی محصول" /></AdminField></div>
      ) : null}
      {error ? <p className="mt-2 text-xs text-[var(--adm-error)]">{error}</p> : null}
    </div>
  );
}

export default function ProductMediaEditor({
  media,
  titleImage,
  doubleTitleImage,
  isActive,
  uploadingMedia,
  uploadProgress,
  error,
  titleImageError,
  titleImageSecondError,
  onUploadFile,
  onPickFromLibrary,
  onPickTitleImage,
  onChangeTitleImage,
  onRemoveTitleImage,
  onDoubleTitleImageChange,
  onChangeMediaAlt,
  onRemove,
}) {
  const [previewItem, setPreviewItem] = useState(null);
  const mediaList = Array.isArray(media) ? media : [];
  const mainTitleImage = titleImage?.main || null;
  const secondTitleImage = titleImage?.second || null;

  return (
    <div className="space-y-5">
      <ImageLightbox item={previewItem} onClose={() => setPreviewItem(null)} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <TitleImageSlot
          label="تصویر اصلی کارت محصول"
          required={isActive}
          help="این تصویر در کارت محصول، لیست دسته‌بندی و نتایج جستجوی سایت نمایش داده می‌شود."
          item={mainTitleImage}
          error={titleImageError}
          uploadingMedia={uploadingMedia}
          onPick={() => onPickTitleImage?.("main")}
          onUpload={(event) => onUploadFile?.(event, "image", "title-main")}
          onRemove={() => onRemoveTitleImage?.("main")}
          onAltChange={(alt) => onChangeTitleImage?.("main", { ...(mainTitleImage || {}), alt })}
          onPreview={setPreviewItem}
        />

        <div className="rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] p-4">
          <label className="mb-3 flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)] px-3 py-2 text-sm font-black text-[var(--adm-text)]">
            <span><FieldHelpLabel label="نمایش تصویر دوم در کارت محصول" description="اگر فعال باشد، تصویر دوم هنگام تعامل کاربر با کارت محصول نمایش داده می‌شود." /></span>
            <input type="checkbox" checked={!!doubleTitleImage} onChange={(event) => onDoubleTitleImageChange?.(event.target.checked)} className="h-4 w-4 accent-[var(--adm-primary)]" />
          </label>
          {doubleTitleImage ? (
            <>
              <MediaPreviewBox item={secondTitleImage} placeholder="تصویر دوم انتخاب نشده" compact onPreview={setPreviewItem} />
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => onPickTitleImage?.("second")} disabled={uploadingMedia} className="inline-flex h-10 items-center justify-center rounded-xl bg-[var(--adm-primary)] px-3 text-xs font-bold text-[var(--adm-on-primary)] transition hover:opacity-90 disabled:opacity-50">انتخاب تصویر دوم</button>
                <InlineUploadButton label="آپلود عکس" accept="image/*" disabled={uploadingMedia} onChange={(event) => onUploadFile?.(event, "image", "title-second")} />
                {hasMedia(secondTitleImage) ? <button type="button" onClick={() => onRemoveTitleImage?.("second")} className="h-10 rounded-xl px-3 text-xs font-bold text-[var(--adm-error)] hover:bg-[var(--adm-error-soft)]">حذف</button> : null}
              </div>
              {hasMedia(secondTitleImage) ? (
                <div className="mt-3"><AdminField label="متن جایگزین تصویر دوم"><AdminInput value={secondTitleImage?.alt || ""} onChange={(event) => onChangeTitleImage?.("second", { ...(secondTitleImage || {}), alt: event.target.value })} placeholder="مثلاً: نمای پشت محصول" /></AdminField></div>
              ) : null}
              {titleImageSecondError ? <p className="mt-2 text-xs text-[var(--adm-error)]">{titleImageSecondError}</p> : null}
            </>
          ) : (
            <div className="flex h-36 items-center justify-center rounded-2xl border border-dashed border-[color:var(--adm-border)] bg-[var(--adm-surface)] text-center text-xs leading-6 text-[var(--adm-text-muted)]">برای استفاده از تصویر دوم، تیک بالا را فعال کن.</div>
          )}
        </div>
      </div>

      {uploadingMedia ? (
        <div className="h-2 overflow-hidden rounded-full bg-[var(--adm-surface-2)]"><div className="h-full rounded-full bg-[var(--adm-primary)] transition-all" style={{ width: `${uploadProgress || 4}%` }} /></div>
      ) : null}

      <section className="overflow-hidden rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)]">
        <div className="flex flex-col gap-4 border-b border-[color:var(--adm-border)] bg-[var(--adm-surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--adm-primary-soft)] text-[var(--adm-primary)]"><Images className="h-5 w-5" /></span>
            <div>
              <div className="flex items-center gap-2"><h3 className="text-sm font-black text-[var(--adm-text)]">گالری محصول</h3><span className="rounded-full bg-[var(--adm-surface-2)] px-2 py-0.5 text-[10px] font-bold text-[var(--adm-text-muted)]">{mediaList.length} رسانه</span></div>
              <p className="mt-1 text-xs text-[var(--adm-text-muted)]">انتخاب یا آپلود، رسانه را مستقیماً به گالری اضافه می‌کند.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={onPickFromLibrary} disabled={uploadingMedia} className="inline-flex h-10 items-center justify-center rounded-xl bg-[var(--adm-primary)] px-3 text-xs font-bold text-[var(--adm-on-primary)] transition hover:opacity-90 disabled:opacity-50"><Plus className="ml-1.5 h-4 w-4" />انتخاب از رسانه‌ها</button>
            <InlineUploadButton label="آپلود عکس" accept="image/*" disabled={uploadingMedia} onChange={(event) => onUploadFile?.(event, "image", "gallery")} />
            <InlineUploadButton label="آپلود ویدئو" accept="video/*" disabled={uploadingMedia} onChange={(event) => onUploadFile?.(event, "video", "gallery")} />
          </div>
        </div>

        <div className="p-4">
          {mediaList.length ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {mediaList.map((item, idx) => {
                const type = getMediaType(item);
                const url = getMediaUrl(item);
                return (
                  <article key={`${item.key || url}-${idx}`} className="group overflow-hidden rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                    <div className="relative aspect-[4/3] bg-[var(--adm-surface-2)]">
                      {url ? (
                        type === "video" ? <video src={url} className="h-full w-full object-cover" controls muted preload="metadata" /> : (
                          <button type="button" onClick={() => setPreviewItem(item)} className="group/preview relative h-full w-full cursor-zoom-in" aria-label="بزرگ‌نمایی تصویر گالری">
                            <img src={url} alt={item.alt || "رسانه محصول"} className="h-full w-full object-cover" loading="lazy" />
                            <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover/preview:bg-black/35 group-hover/preview:opacity-100 group-focus-visible/preview:bg-black/35 group-focus-visible/preview:opacity-100"><ZoomIn className="h-7 w-7 text-white drop-shadow" /></span>
                          </button>
                        )
                      ) : <div className="flex h-full items-center justify-center text-[var(--adm-text-muted)]">{type === "video" ? <PlayCircle className="h-8 w-8" /> : <ImageIcon className="h-8 w-8" />}</div>}
                      <span className="absolute right-2 top-2 rounded-full bg-black/60 px-2 py-1 text-[10px] font-bold text-white backdrop-blur-sm">{type === "video" ? "ویدئو" : "تصویر"}</span>
                      <button type="button" onClick={() => onRemove?.(idx)} className="absolute left-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white opacity-100 backdrop-blur-sm transition hover:bg-red-600 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100" aria-label="حذف از گالری"><Trash2 className="h-4 w-4" /></button>
                    </div>
                    <div className="p-3">
                      <AdminField label={type === "video" ? "عنوان رسانه" : "متن جایگزین تصویر"} required={isActive && type !== "video"}>
                        <AdminInput value={item?.alt || ""} onChange={(event) => onChangeMediaAlt?.(idx, event.target.value)} placeholder={type === "video" ? "مثلاً: ویدئوی معرفی محصول" : "مثلاً: نمای جانبی محصول"} />
                      </AdminField>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-[color:var(--adm-border)] bg-[var(--adm-surface)] p-6 text-center">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--adm-primary-soft)] text-[var(--adm-primary)]"><Images className="h-6 w-6" /></span>
              <p className="mt-3 text-sm font-bold text-[var(--adm-text)]">گالری هنوز خالی است</p>
              <p className="mt-1 text-xs leading-6 text-[var(--adm-text-muted)]">از کتابخانه رسانه انتخاب کن یا یک فایل جدید آپلود کن؛ نیازی به واردکردن آدرس نیست.</p>
            </div>
          )}
          {error ? <p className="mt-3 text-xs text-[var(--adm-error)]">{error}</p> : null}
        </div>
      </section>
    </div>
  );
}
