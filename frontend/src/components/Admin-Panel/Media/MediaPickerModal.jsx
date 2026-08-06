"use client";

import { useEffect, useMemo, useState } from "react";
import { ImageIcon, PlayCircle, RefreshCw, Search, X } from "lucide-react";
import apiClient from "@/common/apiClient";
import backApis from "@/common";
import { AdminButton, AdminField, AdminInput, AdminModal, AdminSelect } from "@/components/admin-ui";
import { cn } from "@/lib/utils";
import {
  formatMediaSize,
  getMediaDisplayTitle,
  getMediaPublicUrl,
  MEDIA_USAGE_OPTIONS,
} from "@/lib/adminMedia";

export default function MediaPickerModal({
  open,
  onClose,
  onSelect,
  usage = "other",
  title = "انتخاب از رسانه‌ها",
  description = "یک تصویر از کتابخانه رسانه انتخاب کنید.",
  kind = "image",
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");
  const [usageFilter, setUsageFilter] = useState(usage || "");
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const usageLabel = useMemo(
    () => MEDIA_USAGE_OPTIONS.find((item) => item.value === usageFilter)?.label || "همه",
    [usageFilter]
  );

  const fetchMedia = async (nextPage = 1) => {
    try {
      setLoading(true);
      const res = await apiClient.get(backApis.getMediaAssets.url, {
        params: {
          page: nextPage,
          limit: 24,
          ...(kind ? { kind } : {}),
          usage: usageFilter || undefined,
          q: q.trim() || undefined,
        },
      });
      const data = res?.data?.data || {};
      setItems(Array.isArray(data.items) ? data.items : []);
      setPage(data.page || nextPage);
      setTotalPages(data.totalPages || 1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    setUsageFilter(usage || "");
    setSelected(null);
  }, [open, usage]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      fetchMedia(1);
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, usageFilter, q]);

  const handleSubmit = () => {
    if (!selected) return;
    const url = getMediaPublicUrl(selected);
    onSelect?.({
      ...selected,
      url,
      alt: selected?.alt || selected?.title || selected?.originalName || getMediaDisplayTitle(selected),
    });
    onClose?.();
  };

  return (
    <AdminModal
      open={open}
      onClose={onClose}
      size="xl"
      title={title}
      description={description}
      footer={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[var(--adm-text-muted)]">
            فیلتر فعلی: <span className="font-semibold text-[var(--adm-text)]">{usageLabel}</span>
          </p>
          <div className="flex items-center gap-2">
            <AdminButton variant="secondary" onClick={onClose}>انصراف</AdminButton>
            <AdminButton onClick={handleSubmit} disabled={!selected}>انتخاب رسانه</AdminButton>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_220px_auto] md:items-end">
          <AdminField label="جستجو">
            <div className="relative">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--adm-text-muted)]" />
              <AdminInput
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="pr-9"
              />
            </div>
          </AdminField>
          <AdminField label="کاربرد">
            <AdminSelect value={usageFilter} onChange={(e) => setUsageFilter(e.target.value)}>
              <option value="">همه رسانه‌ها</option>
              {MEDIA_USAGE_OPTIONS.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </AdminSelect>
          </AdminField>
          <AdminButton variant="secondary" onClick={() => fetchMedia(1)} leftIcon={RefreshCw} loading={loading}>
            بروزرسانی
          </AdminButton>
        </div>

        <div className="grid min-h-[280px] grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((item) => {
            const url = getMediaPublicUrl(item);
            const active = selected?._id === item._id;
            return (
              <button
                key={item._id || item.key}
                type="button"
                onClick={() => setSelected(item)}
                className={cn(
                  "group overflow-hidden rounded-2xl border bg-[var(--adm-surface)] text-right transition hover:-translate-y-0.5 hover:shadow-[0_20px_50px_var(--adm-shadow)]",
                  active ? "border-[color:var(--adm-primary)] ring-2 ring-[color:var(--adm-ring)]" : "border-[color:var(--adm-border)]"
                )}
              >
                <div className="relative aspect-square bg-[var(--adm-surface-2)]">
                  {url ? (
                    item?.kind === "video" ? (
                      <video src={url} className="h-full w-full object-cover" muted preload="metadata" />
                    ) : (
                      <img src={url} alt={item?.alt || getMediaDisplayTitle(item)} className="h-full w-full object-contain p-2" loading="lazy" />
                    )
                  ) : (
                    <div className="flex h-full items-center justify-center text-[var(--adm-text-muted)]">
                      {item?.kind === "video" ? <PlayCircle className="h-7 w-7" /> : <ImageIcon className="h-7 w-7" />}
                    </div>
                  )}
                  {item?.kind === "video" ? (
                    <span className="absolute right-2 top-2 rounded-full bg-black/55 px-2 py-1 text-[10px] font-bold text-white">ویدئو</span>
                  ) : null}
                </div>
                <div className="space-y-1 p-2">
                  <p className="line-clamp-1 text-xs font-semibold text-[var(--adm-text)]">{getMediaDisplayTitle(item)}</p>
                  <p className="text-[10px] text-[var(--adm-text-muted)]" dir="ltr">{formatMediaSize(item?.size)}</p>
                </div>
              </button>
            );
          })}

          {!loading && !items.length ? (
            <div className="col-span-full flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-[color:var(--adm-border)] text-center text-sm text-[var(--adm-text-muted)]">
              <X className="mb-2 h-8 w-8" />
              رسانه‌ای پیدا نشد.
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between border-t border-[color:var(--adm-border)] pt-3 text-xs text-[var(--adm-text-muted)]">
          <span>صفحه {page} از {totalPages}</span>
          <div className="flex items-center gap-2">
            <AdminButton variant="secondary" size="sm" disabled={page <= 1 || loading} onClick={() => fetchMedia(page - 1)}>قبلی</AdminButton>
            <AdminButton variant="secondary" size="sm" disabled={page >= totalPages || loading} onClick={() => fetchMedia(page + 1)}>بعدی</AdminButton>
          </div>
        </div>
      </div>
    </AdminModal>
  );
}
