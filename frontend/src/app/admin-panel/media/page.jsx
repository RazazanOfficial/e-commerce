"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import {
  Check,
  Copy,
  Edit3,
  FileImage,
  HelpCircle,
  ImageIcon,
  Maximize2,
  RefreshCw,
  Search,
  Trash2,
  UploadCloud,
  Video,
  X,
} from "lucide-react";
import apiClient from "@/common/apiClient";
import backApis from "@/common";
import {
  AdminBadge,
  AdminButton,
  AdminConfirmDialog,
  AdminField,
  AdminInput,
  AdminModal,
  AdminSelect,
} from "@/components/admin-ui";
import { cn } from "@/lib/utils";
import {
  formatMediaSize,
  getMediaDisplayTitle,
  getMediaPublicUrl,
  MEDIA_USAGE_OPTIONS,
  normalizeMediaUsage,
  parseMediaTags,
  uploadAdminMedia,
} from "@/lib/adminMedia";

const fileBaseName = (name = "") => String(name || "").replace(/\.[^.]+$/, "");

const defaultUploadForm = (file = null, kind = "image") => ({
  displayName: file?.name || "",
  usage: [kind === "video" ? "banners" : "products"],
  alt: "",
  tags: [],
  tagDraft: "",
});

const formatMediaValue = (bytes) =>
  formatMediaSize(bytes).replace(/^حجم فایل\s*/, "");

const getMediaFileName = (item) =>
  item?.originalName ||
  item?.fileName ||
  item?.title ||
  (item?.key ? item.key.split("/").pop() : "رسانه");

const getUsageLabel = (usage) =>
  MEDIA_USAGE_OPTIONS.find((item) => item.value === usage)?.label ||
  usage ||
  "سایر";

const initialUsageCounts = MEDIA_USAGE_OPTIONS.reduce((acc, item) => {
  acc[item.value] = 0;
  return acc;
}, {});

function FieldHelpLabel({ label, description }) {
  return (
    <span className="relative inline-flex items-center gap-1.5 align-middle group/help">
      <span>{label}</span>
      <span
        className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] text-[var(--adm-text-muted)] transition group-hover/help:border-[color:var(--adm-primary)] group-hover/help:text-[var(--adm-primary)]"
        aria-hidden="true"
      >
        <HelpCircle className="h-3.5 w-3.5" />
      </span>
      <span className="pointer-events-none absolute right-0 top-full z-[80] mt-2 w-72 translate-y-1 rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] p-3 text-xs leading-6 text-[var(--adm-text)] opacity-0 shadow-[0_20px_60px_var(--adm-shadow)] transition duration-150 group-hover/help:translate-y-0 group-hover/help:opacity-100">
        {description}
      </span>
    </span>
  );
}

function UsageCheckboxes({ value, onChange }) {
  const current = normalizeMediaUsage(value);
  const toggle = (usage) => {
    const next = current.includes(usage)
      ? current.filter((item) => item !== usage)
      : [...current, usage];
    onChange(next.length ? next : ["other"]);
  };

  return (
    <div className="flex flex-wrap gap-2">
      {MEDIA_USAGE_OPTIONS.map((item) => (
        <button
          key={item.value}
          type="button"
          onClick={() => toggle(item.value)}
          className={cn(
            "inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition",
            current.includes(item.value)
              ? "border-[color:var(--adm-primary)] bg-[var(--adm-primary-soft)] text-[var(--adm-primary)]"
              : "border-[color:var(--adm-border)] bg-[var(--adm-surface)] text-[var(--adm-text-muted)] hover:bg-[var(--adm-surface-2)]",
          )}
        >
          {current.includes(item.value) ? <Check className="h-4 w-4" /> : null}
          {item.label}
        </button>
      ))}
    </div>
  );
}

function TagChipsInput({
  tags,
  draft,
  onTagsChange,
  onDraftChange,
  placeholder,
}) {
  const commitTags = (raw) => {
    const parsed = parseMediaTags(raw);
    if (!parsed.length) return;

    const existing = Array.isArray(tags) ? tags : [];
    const seen = new Set(existing.map((tag) => String(tag).toLowerCase()));
    const next = [...existing];

    parsed.forEach((tag) => {
      const key = String(tag).toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        next.push(tag);
      }
    });

    onTagsChange(next);
    onDraftChange("");
  };

  const removeTag = (tag) => {
    onTagsChange((tags || []).filter((item) => item !== tag));
  };

  const handleChange = (event) => {
    const value = event.target.value;
    if (/[،,]/.test(value)) {
      commitTags(value);
      return;
    }
    onDraftChange(value);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commitTags(draft);
      return;
    }

    if (event.key === "Backspace" && !draft && tags?.length) {
      event.preventDefault();
      onTagsChange(tags.slice(0, -1));
    }
  };

  return (
    <div className="min-h-12 rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)] px-3 py-2 transition focus-within:border-[color:var(--adm-primary)] focus-within:ring-2 focus-within:ring-[color:var(--adm-ring)]">
      <div className="flex flex-wrap items-center gap-2">
        {(tags || []).map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] px-2.5 py-1 text-xs font-semibold text-[var(--adm-text)]"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[var(--adm-error)] transition hover:bg-[var(--adm-error-soft)]"
              aria-label={`حذف ${tag}`}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={() => commitTags(draft)}
          placeholder={tags?.length ? "" : placeholder}
          className="h-8 min-w-[180px] flex-1 bg-transparent text-sm text-[var(--adm-text)] outline-none placeholder:text-[var(--adm-text-muted)]"
        />
      </div>
    </div>
  );
}

function FilePreview({ file, kind, className }) {
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return undefined;
    }

    let alive = true;
    const reader = new FileReader();
    reader.onload = () => {
      if (alive) setPreviewUrl(String(reader.result || ""));
    };
    reader.onerror = () => {
      if (alive) setPreviewUrl("");
    };
    reader.readAsDataURL(file);

    return () => {
      alive = false;
      reader.abort?.();
    };
  }, [file]);

  if (!previewUrl) {
    return (
      <div
        className={cn(
          "flex h-full w-full items-center justify-center bg-[var(--adm-surface-2)] text-[var(--adm-text-muted)]",
          className,
        )}
      >
        {kind === "video" ? (
          <Video className="h-8 w-8" />
        ) : (
          <ImageIcon className="h-8 w-8" />
        )}
      </div>
    );
  }

  if (kind === "video" || file?.type?.startsWith("video/")) {
    return (
      <video
        src={previewUrl}
        className={cn("h-full w-full object-cover", className)}
        muted
        controls
        preload="metadata"
      />
    );
  }

  return (
    <img
      src={previewUrl}
      alt={file?.name || "preview"}
      className={cn("h-full w-full object-contain p-2", className)}
    />
  );
}

function MediaPreview({ item, className }) {
  const url = getMediaPublicUrl(item);
  const kind = item?.kind || "image";

  if (!url) {
    return (
      <div
        className={cn(
          "flex h-full w-full items-center justify-center bg-[var(--adm-surface-2)] text-[var(--adm-text-muted)]",
          className,
        )}
      >
        <ImageIcon className="h-8 w-8" />
      </div>
    );
  }

  if (kind === "video") {
    return (
      <video
        src={url}
        className={cn("h-full w-full object-cover", className)}
        muted
        controls
        preload="metadata"
      />
    );
  }

  return (
    <img
      src={url}
      alt={item?.alt || getMediaDisplayTitle(item)}
      className={cn("h-full w-full object-contain p-2", className)}
      loading="lazy"
    />
  );
}

function MediaCard({ item, onDelete, onPreview, onEdit }) {
  const url = getMediaPublicUrl(item);
  const title = getMediaDisplayTitle(item);
  const fileName = getMediaFileName(item);
  const isVideo = item?.kind === "video";
  const usages = normalizeMediaUsage(item?.usage || ["other"]);
  const tags = Array.isArray(item?.tags) ? item.tags.filter(Boolean) : [];

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("آدرس رسانه کپی شد");
    } catch {
      toast.error("کپی آدرس ناموفق بود");
    }
  };

  return (
    <article className="overflow-hidden rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)] shadow-[0_18px_45px_var(--adm-shadow)]">
      <div className="group/preview relative aspect-square overflow-hidden bg-[var(--adm-surface-2)]">
        {url ? (
          <MediaPreview item={item} />
        ) : (
          <div className="flex h-full items-center justify-center text-[var(--adm-text-muted)]">
            <ImageIcon className="h-8 w-8" />
          </div>
        )}
        <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-[10px] font-bold text-white backdrop-blur">
          {isVideo ? (
            <Video className="h-3 w-3" />
          ) : (
            <FileImage className="h-3 w-3" />
          )}
          {isVideo ? "ویدئو" : "تصویر"}
        </span>
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition duration-200 group-hover/preview:bg-black/45 group-hover/preview:opacity-100">
          <button
            type="button"
            onClick={() => onPreview(item)}
            className="inline-flex items-center gap-2 rounded-2xl bg-white/95 px-4 py-2 text-sm font-black text-slate-900 shadow-xl transition hover:scale-105"
          >
            <Maximize2 className="h-4 w-4" />
            بزرگنمایی
          </button>
        </div>
      </div>
      <div className="space-y-3 p-3">
        <div className="space-y-2 text-xs leading-6">
          <div className="flex gap-5">
            <span className="font-black text-[var(--adm-text-muted)]">
              اسم فایل:
            </span>
            <AdminBadge key={fileName} variant="success">
              {getUsageLabel(fileName)}
            </AdminBadge>
          </div>
          <div className="flex gap-5">
            <span className="font-black text-[var(--adm-text-muted)]">
              فیلتربندی:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {usages.map((usage) => (
                <AdminBadge key={usage} variant="info">
                  {getUsageLabel(usage)}
                </AdminBadge>
              ))}
            </div>
          </div>
          <div className="flex gap-5">
            <span className="font-black text-[var(--adm-text-muted)]">
              تگ ها:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {tags.length ? (
                tags.slice(0, 4).map((tag) => (
                  <AdminBadge key={tag} variant="neutral">
                    {getUsageLabel(tag)}
                  </AdminBadge>
                ))
              ) : (
                <span className="text-[var(--adm-text-muted)]">—</span>
              )}
              {tags.length > 4 ? (
                <span className="text-[10px] font-bold text-[var(--adm-text-muted)]">
                  +{tags.length - 4}
                </span>
              ) : null}
            </div>
          </div>
          <div className="flex gap-5">
            <span className="font-black text-[var(--adm-text-muted)]">
              حجم فایل:
            </span>
            <span className="font-bold text-[var(--adm-text)]">
              {formatMediaValue(item?.size)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <AdminButton
            variant="secondary"
            size="sm"
            onClick={copyUrl}
            leftIcon={Copy}
          >
            کپی
          </AdminButton>
          <AdminButton
            variant="secondary"
            size="sm"
            onClick={() => onEdit(item)}
            leftIcon={Edit3}
          >
            ویرایش
          </AdminButton>
          <AdminButton
            variant="danger"
            size="sm"
            onClick={() => onDelete(item)}
            leftIcon={Trash2}
          >
            حذف
          </AdminButton>
        </div>
      </div>
    </article>
  );
}

export default function AdminMediaPage() {
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [q, setQ] = useState("");
  const [usageFilter, setUsageFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);
  const [pendingKind, setPendingKind] = useState("image");
  const [uploadForm, setUploadForm] = useState(defaultUploadForm);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [previewTarget, setPreviewTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({ displayName: "", usage: ["other"], alt: "", tags: [], tagDraft: "" });
  const [editing, setEditing] = useState(false);
  const [mediaStats, setMediaStats] = useState({
    total: 0,
    usageCounts: initialUsageCounts,
  });

  const usageStats = useMemo(
    () => ({ ...initialUsageCounts, ...(mediaStats?.usageCounts || {}) }),
    [mediaStats],
  );

  const fetchMediaStats = async () => {
    try {
      setStatsLoading(true);
      const res = await apiClient.get(backApis.getMediaStats.url);
      const data = res?.data?.data || {};
      setMediaStats({
        total: Number(data.total || 0),
        usageCounts: { ...initialUsageCounts, ...(data.usageCounts || {}) },
      });
    } catch (err) {
      console.error(err);
    } finally {
      setStatsLoading(false);
    }
  };

  const fetchMedia = async (nextPage = 1) => {
    try {
      setLoading(true);
      const res = await apiClient.get(backApis.getMediaAssets.url, {
        params: {
          page: nextPage,
          limit: 30,
          usage: usageFilter || undefined,
          q: q.trim() || undefined,
        },
      });
      const data = res?.data?.data || {};
      setItems(Array.isArray(data.items) ? data.items : []);
      setPage(data.page || nextPage);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "دریافت رسانه‌ها ناموفق بود");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMediaStats();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMedia(1);
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, usageFilter]);

  const openFilePicker = (kind) => {
    if (uploading) return;
    if (kind === "video") videoInputRef.current?.click();
    else imageInputRef.current?.click();
  };

  const handleFilePicked = (kind, event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (kind === "image" && !file.type?.startsWith("image/")) {
      toast.error("لطفاً یک فایل تصویر انتخاب کن");
      return;
    }

    if (kind === "video" && !file.type?.startsWith("video/")) {
      toast.error("لطفاً یک فایل ویدئو انتخاب کن");
      return;
    }

    setPendingFile(file);
    setPendingKind(kind);
    setUploadForm(defaultUploadForm(file, kind));
    setUploadProgress(0);
    setUploadModalOpen(true);
  };

  const closeUploadModal = () => {
    if (uploading) return;
    setUploadModalOpen(false);
    setPendingFile(null);
    setUploadProgress(0);
    setUploadForm(defaultUploadForm());
  };

  const refreshCurrentData = async (nextPage = 1) => {
    await Promise.all([fetchMedia(nextPage), fetchMediaStats()]);
  };

  const handleUploadSubmit = async () => {
    if (!pendingFile) return;
    if (!uploadForm.displayName.trim()) {
      toast.error("اسم رسانه را وارد کن");
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(0);
      const displayName = uploadForm.displayName.trim();
      await uploadAdminMedia({
        file: pendingFile,
        kind: pendingKind,
        displayName,
        usage: uploadForm.usage,
        title: fileBaseName(displayName),
        alt: uploadForm.alt,
        tags: uploadForm.tags,
        onProgress: setUploadProgress,
      });
      toast.success(
        `${pendingKind === "video" ? "ویدئو" : "تصویر"} داخل media آپلود شد`,
      );
      setUploadModalOpen(false);
      setPendingFile(null);
      setUploadProgress(0);
      setUploadForm(defaultUploadForm());
      refreshCurrentData(1);
    } catch (err) {
      console.error(err);
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "آپلود رسانه ناموفق بود",
      );
    } finally {
      setUploading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget?._id) return;
    try {
      setDeleting(true);
      const { url, method } = backApis.deleteMediaAsset(deleteTarget._id);
      await apiClient({ url, method });
      toast.success("رسانه حذف شد");
      setDeleteTarget(null);
      refreshCurrentData(page);
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "حذف رسانه ناموفق بود");
    } finally {
      setDeleting(false);
    }
  };


  const openEditModal = (item) => {
    setEditTarget(item);
    setEditForm({
      displayName: getMediaDisplayTitle(item),
      usage: normalizeMediaUsage(item?.usage || ["other"]),
      alt: item?.alt || "",
      tags: Array.isArray(item?.tags) ? item.tags.filter(Boolean) : [],
      tagDraft: "",
    });
  };

  const closeEditModal = () => {
    if (editing) return;
    setEditTarget(null);
    setEditForm({ displayName: "", usage: ["other"], alt: "", tags: [], tagDraft: "" });
  };

  const handleEditSubmit = async () => {
    if (!editTarget?._id) return;
    try {
      setEditing(true);
      const { url, method } = backApis.updateMediaAsset(editTarget._id);
      const res = await apiClient({
        url,
        method,
        data: {
          title: editForm.displayName,
          alt: editForm.alt,
          usage: editForm.usage,
          tags: parseMediaTags([...editForm.tags, editForm.tagDraft]),
        },
      });

      const updated = res?.data?.data;
      if (updated?._id) {
        setItems((prev) => prev.map((item) => (item._id === updated._id ? updated : item)));
      }
      toast.success("رسانه بروزرسانی شد");
      closeEditModal();
      refreshCurrentData(page);
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "ویرایش رسانه ناموفق بود");
    } finally {
      setEditing(false);
    }
  };

  const uploadKindLabel = pendingKind === "video" ? "ویدئو" : "عکس";

  return (
    <div className="space-y-6">
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => handleFilePicked("image", event)}
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={(event) => handleFilePicked("video", event)}
      />

      <div className="rounded-3xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] p-5 shadow-[0_20px_60px_var(--adm-shadow)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[color:var(--adm-border)] bg-[var(--adm-surface)] px-3 py-1 text-xs font-semibold text-[var(--adm-text-muted)]">
              <UploadCloud className="h-4 w-4" />
              مدیریت رسانه ها
            </div>
            <h1 className="mt-2 text-2xl font-black text-[var(--adm-text)] md:text-3xl">
              کتابخانه رسانه فروشگاه
            </h1>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:min-w-[440px]">
            {MEDIA_USAGE_OPTIONS.map((item) => (
              <div
                key={item.value}
                className="rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)] p-3"
              >
                <p className="text-xs text-[var(--adm-text-muted)]">
                  {item.label}
                </p>
                <p className="mt-1 text-xl font-black text-[var(--adm-text)]">
                  {statsLoading ? "…" : usageStats[item.value] || 0}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="rounded-3xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] p-5 shadow-[0_20px_60px_var(--adm-shadow)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--adm-primary-soft)] text-[var(--adm-primary)]">
              <UploadCloud className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[var(--adm-text)]">
                آپلود رسانه جدید
              </h2>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <AdminButton
              variant="secondary"
              onClick={() => openFilePicker("image")}
              leftIcon={FileImage}
              disabled={uploading}
            >
              آپلود عکس
            </AdminButton>
            <AdminButton
              onClick={() => openFilePicker("video")}
              leftIcon={Video}
              disabled={uploading}
            >
              آپلود ویدئو
            </AdminButton>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="grid grid-cols-1 gap-3 rounded-3xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] p-4 shadow-[0_20px_60px_var(--adm-shadow)] md:grid-cols-[1fr_220px_auto] md:items-end">
          <AdminField label="جستجو">
            <div className="relative">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--adm-text-muted)]" />
              <AdminInput
                value={q}
                onChange={(event) => setQ(event.target.value)}
                placeholder="اسم رسانه، متن جایگزین یا تگ"
                className="pr-9"
              />
            </div>
          </AdminField>
          <AdminField label="فیلتر کاربرد">
            <AdminSelect
              value={usageFilter}
              onChange={(event) => setUsageFilter(event.target.value)}
            >
              <option value="">همه رسانه‌ها</option>
              {MEDIA_USAGE_OPTIONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </AdminSelect>
          </AdminField>
          <AdminButton
            variant="secondary"
            onClick={() => refreshCurrentData(1)}
            leftIcon={RefreshCw}
            loading={loading}
          >
            بروزرسانی
          </AdminButton>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {items.map((item) => (
            <MediaCard
              key={item._id || item.key}
              item={item}
              onDelete={setDeleteTarget}
              onPreview={setPreviewTarget}
              onEdit={openEditModal}
            />
          ))}
          {!loading && !items.length ? (
            <div className="col-span-full rounded-3xl border border-dashed border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] p-10 text-center text-sm text-[var(--adm-text-muted)]">
              رسانه‌ای پیدا نشد.
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] p-3 text-sm text-[var(--adm-text-muted)]">
          <span>
            صفحه {page} از {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <AdminButton
              variant="secondary"
              size="sm"
              disabled={page <= 1 || loading}
              onClick={() => fetchMedia(page - 1)}
            >
              قبلی
            </AdminButton>
            <AdminButton
              variant="secondary"
              size="sm"
              disabled={page >= totalPages || loading}
              onClick={() => fetchMedia(page + 1)}
            >
              بعدی
            </AdminButton>
          </div>
        </div>
      </section>

      <AdminModal
        open={uploadModalOpen}
        onClose={closeUploadModal}
        size="lg"
        title={`آپلود ${uploadKindLabel}`}
        footer={
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 text-xs text-[var(--adm-text-muted)]">
              {uploading
                ? `در حال آپلود ${uploadProgress || 0}%`
                : pendingFile
                  ? formatMediaSize(pendingFile.size)
                  : ""}
            </div>
            <div className="flex items-center gap-2">
              <AdminButton
                variant="secondary"
                onClick={closeUploadModal}
                disabled={uploading}
              >
                انصراف
              </AdminButton>
              <AdminButton
                onClick={handleUploadSubmit}
                loading={uploading}
                leftIcon={UploadCloud}
              >
                آپلود
              </AdminButton>
            </div>
          </div>
        }
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[220px_1fr]">
            <div className="overflow-hidden rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)]">
              <div className="aspect-square">
                {pendingFile ? (
                  <FilePreview file={pendingFile} kind={pendingKind} />
                ) : null}
              </div>
            </div>

            <div className="space-y-4">
              <AdminField
                label={
                  <FieldHelpLabel
                    label={pendingKind === "video" ? "اسم ویدئو" : "اسم عکس"}
                    description={"یک نام مناسب برای عکس انتخاب کنید تا در پایگاه داده ذخیره شود."}
                    />
                }
              >
                <AdminInput
                  value={uploadForm.displayName}
                  onChange={(event) =>
                    setUploadForm((prev) => ({
                      ...prev,
                      displayName: event.target.value,
                    }))
                  }
                  placeholder={pendingFile?.name || "media.png"}
                  dir="ltr"
                />
              </AdminField>

              <AdminField
                label={
                  <FieldHelpLabel
                    label="کاربرد رسانه"
                    description="کاربرد فقط برای فیلتر و پیدا کردن سریع‌تر رسانه داخل پنل است؛ یک عکس می‌تواند همزمان چندین تیک داشته باشد."
                  />
                }
              >
                <UsageCheckboxes
                  value={uploadForm.usage}
                  onChange={(usage) =>
                    setUploadForm((prev) => ({ ...prev, usage }))
                  }
                />
              </AdminField>

              <AdminField
                label={
                  <FieldHelpLabel
                    label="متن جایگزین"
                    description="متن جایگزین برای SEO و دسترسی‌پذیری است؛ اگر تصویر برای کاربر لود نشود این متن بجای عکس نمایش داده میشود."
                  />
                }
              >
                <AdminInput
                  value={uploadForm.alt}
                  onChange={(event) =>
                    setUploadForm((prev) => ({
                      ...prev,
                      alt: event.target.value,
                    }))
                  }
                />
              </AdminField>
            </div>
          </div>

          <AdminField
            label={
              <FieldHelpLabel
                label="تگ‌ها"
                description="تگ‌ها کلمات کمکی برای پیدا کردن سریع‌تر رسانه داخل پنل هستند."
              />
            }
          >
            <TagChipsInput
              tags={uploadForm.tags}
              draft={uploadForm.tagDraft}
              onTagsChange={(tags) =>
                setUploadForm((prev) => ({ ...prev, tags }))
              }
              onDraftChange={(tagDraft) =>
                setUploadForm((prev) => ({ ...prev, tagDraft }))
              }
            />
          </AdminField>

          {uploading ? (
            <div className="h-2 overflow-hidden rounded-full bg-[var(--adm-surface-2)]">
              <div
                className="h-full rounded-full bg-[var(--adm-primary)] transition-all"
                style={{ width: `${uploadProgress || 4}%` }}
              />
            </div>
          ) : null}
        </div>
      </AdminModal>

      <AdminModal
        open={!!previewTarget}
        onClose={() => setPreviewTarget(null)}
        size="xl"
        title={
          previewTarget
            ? getMediaDisplayTitle(previewTarget)
            : "پیش‌نمایش رسانه"
        }
        description={previewTarget ? getMediaFileName(previewTarget) : ""}
        className="animate-[adminMediaZoomIn_180ms_ease-out]"
      >
        <div className="flex min-h-[55vh] items-center justify-center rounded-3xl bg-black/90 p-3">
          {previewTarget?.kind === "video" ? (
            <video
              src={getMediaPublicUrl(previewTarget)}
              className="max-h-[70vh] w-full rounded-2xl object-contain"
              controls
              autoPlay
            />
          ) : (
            <img
              src={getMediaPublicUrl(previewTarget)}
              alt={previewTarget?.alt || getMediaDisplayTitle(previewTarget)}
              className="max-h-[70vh] w-full rounded-2xl object-contain"
            />
          )}
        </div>
      </AdminModal>

      <style jsx global>{`
        @keyframes adminMediaZoomIn {
          from {
            opacity: 0;
            transform: scale(0.96) translateY(8px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
      `}</style>



      <AdminModal
        open={!!editTarget}
        onClose={closeEditModal}
        size="lg"
        title="ویرایش رسانه"
        footer={
          <div className="flex items-center justify-end gap-2">
            <AdminButton variant="secondary" onClick={closeEditModal} disabled={editing}>
              انصراف
            </AdminButton>
            <AdminButton onClick={handleEditSubmit} loading={editing}>
              ذخیره تغییرات
            </AdminButton>
          </div>
        }
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-[180px_1fr]">
            <div className="h-40 overflow-hidden rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)]">
              {editTarget ? <MediaPreview item={editTarget} /> : null}
            </div>
            <div className="space-y-4">
              <AdminField label="اسم رسانه">
                <AdminInput
                  value={editForm.displayName}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, displayName: event.target.value }))}
                  placeholder="اسم قابل فهم برای پنل"
                />
              </AdminField>
              <AdminField label="متن جایگزین">
                <AdminInput
                  value={editForm.alt}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, alt: event.target.value }))}
                />
              </AdminField>
            </div>
          </div>

          <AdminField label="کاربرد رسانه">
            <UsageCheckboxes
              value={editForm.usage}
              onChange={(usage) => setEditForm((prev) => ({ ...prev, usage }))}
            />
          </AdminField>

          <AdminField label="تگ‌ها">
            <TagChipsInput
              tags={editForm.tags}
              draft={editForm.tagDraft}
              onTagsChange={(tags) => setEditForm((prev) => ({ ...prev, tags }))}
              onDraftChange={(tagDraft) => setEditForm((prev) => ({ ...prev, tagDraft }))}
            />
          </AdminField>
        </div>
      </AdminModal>

      <AdminConfirmDialog
        open={!!deleteTarget}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="حذف رسانه"
        description={
          deleteTarget
            ? `آیا از حذف «${getMediaDisplayTitle(deleteTarget)}» مطمئنی؟`
            : ""
        }
        confirmLabel="حذف رسانه"
        cancelLabel="انصراف"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
