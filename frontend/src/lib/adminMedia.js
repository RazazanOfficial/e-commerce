import axios from "axios";
import apiClient from "@/common/apiClient";
import backApis from "@/common";

export const MEDIA_USAGE_OPTIONS = [
  { value: "categories", label: "دسته‌بندی‌ها" },
  { value: "products", label: "محصولات" },
  { value: "banners", label: "بنرها" },
  { value: "other", label: "سایر" },
];

export const getMediaPublicUrl = (item) => item?.publicUrl || item?.url || item?.previewUrl || "";

export const getMediaDisplayTitle = (item) =>
  item?.title || item?.originalName || item?.alt || (item?.key ? item.key.split("/").pop() : "رسانه");

export const parseMediaTags = (value) =>
  (Array.isArray(value) ? value : String(value || "").split(/[،,]/))
    .map((tag) => String(tag || "").trim())
    .filter(Boolean);

export const normalizeMediaUsage = (usage) => {
  const allowed = new Set(MEDIA_USAGE_OPTIONS.map((item) => item.value));
  const values = Array.isArray(usage) ? usage : String(usage || "").split(/[،,]/);
  const normalized = values
    .map((item) => String(item || "").trim().toLowerCase())
    .map((item) => (item === "general" ? "other" : item))
    .filter((item, index, arr) => allowed.has(item) && arr.indexOf(item) === index);
  return normalized.length ? normalized : ["other"];
};

export const formatMediaSize = (bytes) => {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n <= 0) return "حجم فایل —";
  if (n < 1024) return `حجم فایل ${n} بایت`;

  const kb = n / 1024;
  if (kb < 1024) return `حجم فایل ${kb < 10 ? kb.toFixed(1) : Math.round(kb)} کیلوبایت`;

  const mb = kb / 1024;
  if (mb < 1024) return `حجم فایل ${mb < 10 ? mb.toFixed(1) : Math.round(mb)} مگابایت`;

  const gb = mb / 1024;
  return `حجم فایل ${gb < 10 ? gb.toFixed(1) : Math.round(gb)} گیگابایت`;
};

export const uploadAdminMedia = async ({
  file,
  usage = ["other"],
  title = "",
  alt = "",
  tags = [],
  kind = "image",
  displayName = "",
  onProgress,
}) => {
  if (!file) throw new Error("فایل انتخاب نشده است");

  const presignRes = await apiClient.post(backApis.mediaPresign.url, {
    mimeType: file.type,
    fileName: file.name,
    originalName: displayName || file.name,
  });

  const presigned = presignRes?.data;
  const upload = presigned?.upload;
  if (!upload?.url || !upload?.method) {
    throw new Error("پاسخ presign نامعتبر است");
  }

  await axios({
    method: upload.method,
    url: upload.url,
    data: file,
    headers: upload.headers || { "Content-Type": file.type },
    onUploadProgress: (progressEvent) => {
      if (!progressEvent.total) return;
      onProgress?.(Math.round((progressEvent.loaded * 100) / progressEvent.total));
    },
  });

  const commitRes = await apiClient.post(backApis.mediaCommit.url, {
    key: presigned.key,
    originalName: displayName || file.name,
    kind,
    usage: normalizeMediaUsage(usage),
    title: title || String(displayName || file.name).replace(/\.[^.]+$/, ""),
    alt: alt || title || String(displayName || file.name).replace(/\.[^.]+$/, ""),
    tags: parseMediaTags(tags),
  });

  return {
    ...(commitRes?.data?.data || {}),
    publicUrl: commitRes?.data?.data?.publicUrl || presigned.publicUrl,
  };
};
