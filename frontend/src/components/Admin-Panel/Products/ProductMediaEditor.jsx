"use client";

import { ImageIcon, PlayCircle } from "lucide-react";
import { AdminButton, AdminField, AdminInput } from "@/components/admin-ui";
import { cn } from "@/lib/utils";

const getMediaType = (item) => String(item?.type || item?.kind || "image").toLowerCase();

const getMediaUrl = (item) => String(item?.url || item?.publicUrl || "").trim();

export default function ProductMediaEditor({
  media,
  draftMedia,
  editingMediaIndex,
  uploadingMedia,
  uploadProgress,
  error,
  onUploadFile,
  onPickFromLibrary,
  onChangeDraft,
  onCancelEdit,
  onAddOrUpdate,
  onSetPrimary,
  onStartEdit,
  onRemove,
}) {
  const mediaList = Array.isArray(media) ? media : [];
  const draftType = getMediaType(draftMedia);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] p-4">
        <div className="mb-4 rounded-xl border border-dashed border-[color:var(--adm-border)] bg-[var(--adm-surface)] p-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-[var(--adm-text)]">افزودن رسانه محصول</p>
              <p className="text-xs text-[var(--adm-text-muted)]">
                می‌توانید رسانه را از کتابخانه انتخاب کنید یا تصویر/ویدئو جدید آپلود کنید.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onPickFromLibrary}
                disabled={uploadingMedia}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)] px-4 text-sm font-semibold text-[var(--adm-text)] transition hover:bg-[var(--adm-surface-2)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                انتخاب از رسانه‌ها
              </button>

              <label
                className={cn(
                  "inline-flex h-10 cursor-pointer items-center justify-center rounded-xl px-4 text-sm font-semibold transition",
                  uploadingMedia
                    ? "pointer-events-none bg-[var(--adm-surface-2)] text-[var(--adm-text-muted)]"
                    : "bg-[var(--adm-primary)] text-[var(--adm-on-primary)] hover:opacity-90"
                )}
              >
                آپلود عکس
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingMedia}
                  onChange={(event) => onUploadFile?.(event, "image")}
                />
              </label>

              <label
                className={cn(
                  "inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border px-4 text-sm font-semibold transition",
                  uploadingMedia
                    ? "pointer-events-none border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] text-[var(--adm-text-muted)]"
                    : "border-[color:var(--adm-border)] bg-[var(--adm-surface)] text-[var(--adm-text)] hover:bg-[var(--adm-surface-2)]"
                )}
              >
                آپلود ویدئو
                <input
                  type="file"
                  accept="video/*"
                  className="hidden"
                  disabled={uploadingMedia}
                  onChange={(event) => onUploadFile?.(event, "video")}
                />
              </label>
            </div>
          </div>
          {uploadingMedia ? (
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--adm-surface-2)]">
              <div className="h-full rounded-full bg-[var(--adm-primary)] transition-all" style={{ width: `${uploadProgress || 4}%` }} />
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-[160px_1fr_1fr]">
          <div className="overflow-hidden rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)]">
            <div className="aspect-square bg-[var(--adm-surface-2)]">
              {getMediaUrl(draftMedia) ? (
                draftType === "video" ? (
                  <video src={getMediaUrl(draftMedia)} className="h-full w-full object-cover" controls />
                ) : (
                  <img src={getMediaUrl(draftMedia)} alt={draftMedia?.alt || "رسانه محصول"} className="h-full w-full object-cover" />
                )
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-xs text-[var(--adm-text-muted)]">
                  <ImageIcon className="h-7 w-7" />
                  پیش‌نمایش
                </div>
              )}
            </div>
          </div>

          <AdminField label="آدرس رسانه" required>
            <AdminInput
              value={draftMedia?.url || ""}
              onChange={(e) => onChangeDraft?.({ url: e.target.value })}
              placeholder="https://..."
              dir="ltr"
              className="text-left"
            />
          </AdminField>

          <AdminField label="متن جایگزین تصویر" required={draftType !== "video"}>
            <AdminInput
              value={draftMedia?.alt || ""}
              onChange={(e) => onChangeDraft?.({ alt: e.target.value })}
              placeholder="مثلاً: نمای جلوی محصول"
            />
          </AdminField>
        </div>

        <div className="mt-3 flex items-center justify-end gap-2">
          {editingMediaIndex !== null ? (
            <AdminButton variant="secondary" onClick={onCancelEdit}>لغو</AdminButton>
          ) : null}
          <AdminButton variant="primary" onClick={onAddOrUpdate} disabled={uploadingMedia}>
            {editingMediaIndex !== null ? "ذخیره تغییرات" : "افزودن به گالری"}
          </AdminButton>
        </div>

        {error ? <p className="mt-3 text-xs text-[var(--adm-error)]">{error}</p> : null}
      </div>

      <AdminField label={`گالری رسانه‌ها (${mediaList.length})`} required error={error}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {mediaList.map((item, idx) => {
            const isPrimary = !!item.isPrimary;
            const type = getMediaType(item);
            const url = getMediaUrl(item);
            return (
              <div
                key={`${url || item.key}-${idx}`}
                className={cn(
                  "overflow-hidden rounded-2xl border bg-[var(--adm-surface)]",
                  isPrimary ? "border-[color:var(--adm-primary)]" : "border-[color:var(--adm-border)]"
                )}
              >
                <div className="relative aspect-square bg-[var(--adm-surface-2)]">
                  {url ? (
                    type === "video" ? (
                      <video src={url} className="h-full w-full object-cover" controls={false} muted />
                    ) : (
                      <img src={url} alt={item.alt || "رسانه محصول"} className="h-full w-full object-cover" loading="lazy" />
                    )
                  ) : (
                    <div className="flex h-full items-center justify-center text-[var(--adm-text-muted)]">
                      {type === "video" ? <PlayCircle className="h-7 w-7" /> : <ImageIcon className="h-7 w-7" />}
                    </div>
                  )}
                  <span className="absolute right-2 top-2 rounded-full bg-black/55 px-2 py-1 text-[10px] font-semibold text-white">
                    {type === "video" ? "ویدئو" : "تصویر"}
                  </span>
                </div>

                <div className="p-3">
                  <div className="line-clamp-2 min-h-[32px] text-xs text-[var(--adm-text)]">{item.alt || item.key || url}</div>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => onSetPrimary(idx)}
                      className={cn(
                        "h-9 rounded-xl border text-xs font-semibold transition",
                        isPrimary
                          ? "border-[color:var(--adm-primary)] bg-[var(--adm-primary)] text-[var(--adm-on-primary)]"
                          : "border-[color:var(--adm-border)] bg-[var(--adm-surface)] text-[var(--adm-text)] hover:bg-[var(--adm-surface-2)]"
                      )}
                    >
                      {isPrimary ? "اصلی" : "اصلی کن"}
                    </button>
                    <button type="button" onClick={() => onStartEdit(idx)} className="h-9 rounded-xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)] text-xs font-semibold text-[var(--adm-text)] transition hover:bg-[var(--adm-surface-2)]">
                      ویرایش
                    </button>
                    <button type="button" onClick={() => onRemove(idx)} className="h-9 rounded-xl border border-[color:var(--adm-border)] bg-[var(--adm-error-soft)] text-xs font-semibold text-[var(--adm-error)] transition hover:opacity-90">
                      حذف
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {mediaList.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-[color:var(--adm-border)] p-6 text-center text-sm text-[var(--adm-text-muted)]">
              هنوز رسانه‌ای اضافه نشده است.
            </div>
          ) : null}
        </div>
      </AdminField>
    </div>
  );
}
