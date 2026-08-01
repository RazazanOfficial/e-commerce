"use client";

import { ImageIcon, PlayCircle, UploadCloud } from "lucide-react";
import { AdminButton, AdminField, AdminInput } from "@/components/admin-ui";
import { cn } from "@/lib/utils";
import FieldHelpLabel from "@/components/Admin-Panel/Shared/FieldHelpLabel";

const getMediaType = (item) => String(item?.type || item?.kind || "image").toLowerCase();
const getMediaUrl = (item) => String(item?.url || item?.publicUrl || "").trim();
const hasMedia = (item) => !!String(item?.url || item?.publicUrl || item?.key || "").trim();

function MediaPreviewBox({ item, placeholder = "انتخاب نشده", compact = false }) {
  const type = getMediaType(item);
  const url = getMediaUrl(item);

  return (
    <div className={cn("overflow-hidden rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)]", compact ? "h-36" : "h-44")}>
      {url ? (
        type === "video" ? (
          <video src={url} className="h-full w-full object-cover" muted controls={false} preload="metadata" />
        ) : (
          <img src={url} alt={item?.alt || "رسانه محصول"} className="h-full w-full object-cover" loading="lazy" />
        )
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-2 text-xs text-[var(--adm-text-muted)]">
          {type === "video" ? <PlayCircle className="h-7 w-7" /> : <ImageIcon className="h-7 w-7" />}
          {placeholder}
        </div>
      )}
    </div>
  );
}

function InlineUploadButton({ label, accept, disabled, onChange }) {
  return (
    <label
      className={cn(
        "inline-flex h-9 cursor-pointer items-center justify-center rounded-xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs font-bold text-[var(--adm-text)] transition hover:bg-[var(--adm-surface-2)]",
        disabled ? "pointer-events-none opacity-50" : ""
      )}
    >
      <UploadCloud className="ml-1.5 h-3.5 w-3.5" />
      {label}
      <input type="file" accept={accept} className="hidden" disabled={disabled} onChange={onChange} />
    </label>
  );
}

function TitleImageSlot({
  label,
  help,
  item,
  required,
  error,
  uploadingMedia,
  onPick,
  onUpload,
  onRemove,
  onAltChange,
}) {
  return (
    <div className="rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="text-sm font-black text-[var(--adm-text)]">
          <FieldHelpLabel label={label} description={help} />
          {required ? <span className="mr-1 text-[var(--adm-error)]">*</span> : null}
        </div>
        {hasMedia(item) ? (
          <button type="button" onClick={onRemove} className="text-xs font-bold text-[var(--adm-error)] hover:underline">
            حذف
          </button>
        ) : null}
      </div>

      <MediaPreviewBox item={item} placeholder="تصویر انتخاب نشده" compact />

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onPick}
          disabled={uploadingMedia}
          className="inline-flex h-9 items-center justify-center rounded-xl bg-[var(--adm-primary)] px-3 text-xs font-bold text-[var(--adm-on-primary)] transition hover:opacity-90 disabled:opacity-50"
        >
          انتخاب از رسانه‌ها
        </button>
        <InlineUploadButton label="آپلود عکس" accept="image/*" disabled={uploadingMedia} onChange={onUpload} />
      </div>

      {hasMedia(item) ? (
        <div className="mt-3">
          <AdminField label="متن جایگزین">
            <AdminInput
              value={item?.alt || ""}
              onChange={(e) => onAltChange?.(e.target.value)}
              placeholder="مثلاً: نمای جلوی محصول"
            />
          </AdminField>
        </div>
      ) : null}

      {error ? <p className="mt-2 text-xs text-[var(--adm-error)]">{error}</p> : null}
    </div>
  );
}

export default function ProductMediaEditor({
  media,
  titleImage,
  doubleTitleImage,
  draftMedia,
  editingMediaIndex,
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
  onChangeDraft,
  onCancelEdit,
  onAddOrUpdate,
  onStartEdit,
  onRemove,
}) {
  const mediaList = Array.isArray(media) ? media : [];
  const draftType = getMediaType(draftMedia);
  const mainTitleImage = titleImage?.main || null;
  const secondTitleImage = titleImage?.second || null;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <TitleImageSlot
          label="تصویر اصلی کارت محصول"
          required
          help="این تصویر در کارت محصول، لیست دسته‌بندی و نتایج جستجوی سایت نمایش داده می‌شود."
          item={mainTitleImage}
          error={titleImageError}
          uploadingMedia={uploadingMedia}
          onPick={() => onPickTitleImage?.("main")}
          onUpload={(event) => onUploadFile?.(event, "image", "title-main")}
          onRemove={() => onRemoveTitleImage?.("main")}
          onAltChange={(alt) => onChangeTitleImage?.("main", { ...(mainTitleImage || {}), alt })}
        />

        <div className="rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] p-4">
          <label className="mb-3 flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)] px-3 py-2 text-sm font-black text-[var(--adm-text)]">
            <span>
              <FieldHelpLabel
                label="نمایش تصویر دوم در کارت محصول"
                description="اگر فعال باشد، می‌توانی یک تصویر دوم برای کارت محصول مشخص کنی تا در طراحی سایت هنگام تعامل کاربر با کارت محصول نمایش داده شود."
              />
            </span>
            <input
              type="checkbox"
              checked={!!doubleTitleImage}
              onChange={(e) => onDoubleTitleImageChange?.(e.target.checked)}
              className="h-4 w-4 accent-[var(--adm-primary)]"
            />
          </label>

          {doubleTitleImage ? (
            <>
              <MediaPreviewBox item={secondTitleImage} placeholder="تصویر دوم انتخاب نشده" compact />
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onPickTitleImage?.("second")}
                  disabled={uploadingMedia}
                  className="inline-flex h-9 items-center justify-center rounded-xl bg-[var(--adm-primary)] px-3 text-xs font-bold text-[var(--adm-on-primary)] transition hover:opacity-90 disabled:opacity-50"
                >
                  انتخاب تصویر دوم
                </button>
                <InlineUploadButton label="آپلود عکس" accept="image/*" disabled={uploadingMedia} onChange={(event) => onUploadFile?.(event, "image", "title-second")} />
                {hasMedia(secondTitleImage) ? (
                  <button type="button" onClick={() => onRemoveTitleImage?.("second")} className="h-9 rounded-xl px-3 text-xs font-bold text-[var(--adm-error)] hover:bg-[var(--adm-error-soft)]">
                    حذف
                  </button>
                ) : null}
              </div>
              {hasMedia(secondTitleImage) ? (
                <div className="mt-3">
                  <AdminField label="متن جایگزین تصویر دوم">
                    <AdminInput
                      value={secondTitleImage?.alt || ""}
                      onChange={(e) => onChangeTitleImage?.("second", { ...(secondTitleImage || {}), alt: e.target.value })}
                      placeholder="مثلاً: نمای پشت محصول"
                    />
                  </AdminField>
                </div>
              ) : null}
              {titleImageSecondError ? <p className="mt-2 text-xs text-[var(--adm-error)]">{titleImageSecondError}</p> : null}
            </>
          ) : (
            <div className="flex h-36 items-center justify-center rounded-2xl border border-dashed border-[color:var(--adm-border)] bg-[var(--adm-surface)] text-center text-xs leading-6 text-[var(--adm-text-muted)]">
              برای استفاده از تصویر دوم، تیک بالا را فعال کن.
            </div>
          )}
        </div>
      </div>

      {uploadingMedia ? (
        <div className="h-2 overflow-hidden rounded-full bg-[var(--adm-surface-2)]">
          <div className="h-full rounded-full bg-[var(--adm-primary)] transition-all" style={{ width: `${uploadProgress || 4}%` }} />
        </div>
      ) : null}

      <div className="rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] p-4">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-black text-[var(--adm-text)]">گالری محصول</p>
            <p className="text-xs text-[var(--adm-text-muted)]">تصاویر و ویدئوهای صفحه جزئیات محصول.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onPickFromLibrary}
              disabled={uploadingMedia}
              className="inline-flex h-9 items-center justify-center rounded-xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)] px-3 text-xs font-bold text-[var(--adm-text)] transition hover:bg-[var(--adm-surface-2)] disabled:opacity-50"
            >
              انتخاب از رسانه‌ها
            </button>
            <InlineUploadButton label="آپلود عکس" accept="image/*" disabled={uploadingMedia} onChange={(event) => onUploadFile?.(event, "image", "gallery")} />
            <InlineUploadButton label="آپلود ویدئو" accept="video/*" disabled={uploadingMedia} onChange={(event) => onUploadFile?.(event, "video", "gallery")} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-[140px_1fr_1fr_auto] md:items-end">
          <MediaPreviewBox item={draftMedia} placeholder="پیش‌نمایش" compact />

          <AdminField label="آدرس رسانه">
            <AdminInput
              value={draftMedia?.url || ""}
              onChange={(e) => onChangeDraft?.({ url: e.target.value })}
              placeholder="https://..."
              dir="ltr"
              className="text-left"
            />
          </AdminField>

          <AdminField label="متن جایگزین" required={draftType !== "video"}>
            <AdminInput
              value={draftMedia?.alt || ""}
              onChange={(e) => onChangeDraft?.({ alt: e.target.value })}
              placeholder="مثلاً: نمای جلوی محصول"
            />
          </AdminField>

          <div className="flex gap-2">
            {editingMediaIndex !== null ? (
              <AdminButton variant="secondary" onClick={onCancelEdit}>لغو</AdminButton>
            ) : null}
            <AdminButton variant="primary" onClick={onAddOrUpdate} disabled={uploadingMedia}>
              {editingMediaIndex !== null ? "ذخیره" : "افزودن"}
            </AdminButton>
          </div>
        </div>

        {error ? <p className="mt-3 text-xs text-[var(--adm-error)]">{error}</p> : null}
      </div>

      <AdminField label={`رسانه‌های گالری (${mediaList.length})`} error={error}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {mediaList.map((item, idx) => {
            const type = getMediaType(item);
            const url = getMediaUrl(item);
            return (
              <div key={`${url || item.key}-${idx}`} className="overflow-hidden rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)]">
                <div className="relative aspect-square bg-[var(--adm-surface-2)]">
                  {url ? (
                    type === "video" ? (
                      <video src={url} className="h-full w-full object-cover" controls={false} muted preload="metadata" />
                    ) : (
                      <img src={url} alt={item.alt || "رسانه محصول"} className="h-full w-full object-cover" loading="lazy" />
                    )
                  ) : (
                    <div className="flex h-full items-center justify-center text-[var(--adm-text-muted)]">
                      {type === "video" ? <PlayCircle className="h-7 w-7" /> : <ImageIcon className="h-7 w-7" />}
                    </div>
                  )}
                  <span className="absolute right-2 top-2 rounded-full bg-black/55 px-2 py-1 text-[10px] font-bold text-white">
                    {type === "video" ? "ویدئو" : "تصویر"}
                  </span>
                </div>

                <div className="p-3">
                  <div className="line-clamp-2 min-h-[32px] text-xs text-[var(--adm-text)]">{item.alt || item.key || url}</div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => onStartEdit(idx)} className="h-9 rounded-xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)] text-xs font-bold text-[var(--adm-text)] transition hover:bg-[var(--adm-surface-2)]">
                      ویرایش
                    </button>
                    <button type="button" onClick={() => onRemove(idx)} className="h-9 rounded-xl border border-[color:var(--adm-border)] bg-[var(--adm-error-soft)] text-xs font-bold text-[var(--adm-error)] transition hover:opacity-90">
                      حذف
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {mediaList.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-[color:var(--adm-border)] p-6 text-center text-sm text-[var(--adm-text-muted)]">
              هنوز رسانه‌ای برای گالری اضافه نشده است.
            </div>
          ) : null}
        </div>
      </AdminField>
    </div>
  );
}
