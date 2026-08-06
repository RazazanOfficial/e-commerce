"use client";

//? 🔵 Required Modules
import { useEffect, useMemo, useRef, useState } from "react";
import apiClient from "@/common/apiClient";
import { toast } from "react-toastify";
import {
  AdminButton,
  AdminField,
  AdminInput,
  AdminModal,
  AdminSelect,
  AdminTextarea,
} from "@/components/admin-ui";
import backApis from "@/common";
import { cn } from "@/lib/utils";
import ProductMediaEditor from "./ProductMediaEditor";
import MediaPickerModal from "@/components/Admin-Panel/Media/MediaPickerModal";
import FieldHelpLabel from "@/components/Admin-Panel/Shared/FieldHelpLabel";
import { uploadAdminMedia } from "@/lib/adminMedia";
import ProductSpecificationsEditor from "./ProductSpecificationsEditor";
import ProductReviewEditor from "./ProductReviewEditor";
import { EMPTY_TIPTAP_DOCUMENT, extractReviewPlainText, normalizeReviewContent, normalizeSpecificationsForForm } from "@/lib/productContent";

//* 🟢 Editor Constants
const TABS = [
  { id: "basic", label: "عمومی" },
  { id: "pricing", label: "قیمت‌گذاری" },
  { id: "inventory", label: "موجودی" },
  { id: "media", label: "رسانه" },
  { id: "specifications", label: "مشخصات" },
  { id: "review", label: "بررسی تخصصی" },
  { id: "seo", label: "نمایش در گوگل" },
];

const ERROR_TAB_BY_FIELD = {
  title: "basic",
  slug: "basic",
  categoryId: "basic",
  currency: "pricing",
  price: "pricing",
  cost: "pricing",
  discountValue: "pricing",
  inventoryQty: "inventory",
  lowStockThreshold: "inventory",
  titleImage: "media",
  titleImageSecond: "media",
  media: "media",
  specifications: "specifications",
};

const FIELD_HELP = {
  title: "نام اصلی محصول که در پنل و صفحه محصول نمایش داده می‌شود.",
  slug: "آدرس یکتای محصول در سایت. فقط حروف انگلیسی، عدد و خط تیره مجاز است.",
  categoryId: "دسته بندی که میخواهید محصول در آن قرار بگیرد.",
  status: "پیش‌نویس برای ذخیره ناقص، فعال برای نمایش در سایت، و آرشیو برای خارج کردن محصول از چرخه فروش استفاده می‌شود.",
  visible: "اگر روی حالت فعال باشد محصول در سایت نمایش داده خواهد شد در غیر این صورت نمایش داده نخواهد شد.",
  tags: "تگ‌ها برای مدیریت و سرچ بهتر محصول استفاده میشود. از ویرگول برای جداسازی تگ‌ها استفاده کنید.",
  price: "قیمت اصلی محصول برای فروش در سایت می‌باشد. (اگر بر روی محصول تخفیف اعمال شود مبلغ تخفیف نمایش داده می‌شود.)",
  currency: "واحد پول محصول را مشخص کنید.",
  cost: "قیمتی که فروشگاه برای خرید یا تامین این محصول پرداخت کرده است؛ فقط برای محاسبات داخلی است و در سایت نمایش داده نمی‌شود.",
  discount: "برای قراردادن تخفیف بر روی محصول این تیک را فعال کنید.",
  discountType: "نوع برچسب تخفیف را مشخص کنید. (میتوانید از بخش تنظیمات، برچسب های تخفیف را تغییر دهید.)",
  discountValue: "قیمت بعد از اعمال تخفیف را می‌توانید وارد کنید.",
  inventoryManage: "اگر فعال باشد، سیستم تعداد موجودی محصول را دنبال می‌کند.",
  inventoryQty: "تعداد فعلی محصول در انبار.",
  stockStatus: "وضعیت قابل نمایش محصول از نظر موجودی.",
  lowStockThreshold: "وقتی موجودی به این عدد یا کمتر برسد، محصول می‌تواند در لیست هشدار اتمام موجودی قرار بگیرد.",
  allowBackorder: "اگر فعال باشد، امکان ثبت سفارش حتی وقتی موجودی صفر است وجود دارد.",
  media: "رسانه‌های گالری در صفحه جزئیات محصول نمایش داده می‌شوند و جدا از تصویر اصلی کارت محصول هستند.",
  titleImage: "این تصویر به عنوان عکس اصلی محصول نمایش داده می‌شود.",
  doubleTitleImage: "اگر این گزینه فعال باشه موقعی که کاربر موس را روی تصویر اصلی محصول نگه دارد، تصویر دوم نمایش داده می‌شود.",
  seoTitle: "عنوانی که در نتیجه گوگل و عنوان صفحه مرورگر نمایش داده می‌شود. بهتر است کوتاه، واضح و شامل نام محصول باشد.",
  seoDescription: "متنی که معمولاً زیر عنوان سایت در گوگل نمایش داده می‌شود و باید کاربر را برای کلیک کردن قانع کند.",
  seoShareImage: "تصویری که هنگام اشتراک‌گذاری لینک محصول در پیام‌رسان‌ها و شبکه‌های اجتماعی نمایش داده می‌شود. اگر انتخاب نشود، تصویر اصلی کارت محصول استفاده می‌شود.",
  specifications: "ویژگی‌های ساختاریافته محصول؛ مقدار هر ویژگی می‌تواند متن یا بله/خیر باشد.",
  expertReview: "محتوای تحلیلی و کامل محصول که با Tiptap و به‌صورت JSON امن ذخیره می‌شود.",
};

//* 🟢 Form Defaults
const emptyProduct = () => ({
  title: "",
  slug: "",
  specifications: [],
  expertReview: EMPTY_TIPTAP_DOCUMENT,
  categoryId: "",
  tags: [],
  tagInput: "",
  status: "DRAFT",
  visible: false,
  price: "",
  currency: "",
  compareAt: "",
  cost: "",
  discountEnabled: false,
  discountType: "DISCOUNT",
  discountMode: "price",
  discountValue: "",
  inventoryManage: true,
  inventoryQty: "0",
  stockStatus: "IN_STOCK",
  lowStockThreshold: "",
  allowBackorder: false,
  seoTitle: "",
  seoDescription: "",
  seoShareImage: null,
  doubleTitleImage: false,
  titleImage: { main: null, second: null },
  media: [],
});

//* 🟢 Form Utilities
const stripNumberSeparators = (value) => String(value || "").replace(/[٬,\s]/g, "");

const toIntOrEmpty = (v) => {
  const raw = stripNumberSeparators(v);
  if (raw === "" || raw === undefined || raw === null) return "";
  const n = Number(raw);
  if (!Number.isFinite(n)) return "";
  return String(Math.trunc(n));
};

const formatNumberInput = (value) => {
  if (value === "" || value === undefined || value === null) return "";
  const raw = stripNumberSeparators(value);
  if (!/^\d+$/.test(raw)) return String(value);
  return Number(raw).toLocaleString("en-US");
};

const sanitizeSlugInput = (value) => {
  return String(value || "")
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-");
};

const slugify = (value) => sanitizeSlugInput(value).replace(/^-+|-+$/g, "");

const isValidFinalSlug = (value) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(value || ""));

const getCurrencyItems = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.items)) return payload.data.items;
  return [];
};

const normalizeCurrencyCode = (value) => String(value || "").trim().toUpperCase();

const currencyPersianLabel = (currency) => {
  const code = normalizeCurrencyCode(currency?.code || currency);
  const name = String(currency?.nameFa || "").trim();
  if (name) return name;
  const fallback = {
    TOMAN: "تومان",
    RIAL: "ریال",
    DOLLAR: "دلار",
    EURO: "یورو",
    IRT: "تومان",
    IRR: "ریال",
    USD: "دلار",
    EUR: "یورو",
  };
  return fallback[code] || code || "واحد پول";
};

const formatCurrencyOption = (currency) => currencyPersianLabel(currency);


const isActiveStatus = (status) => status === "ACTIVE";

const hasValue = (value) => {
  if (value === undefined || value === null) return false;
  if (typeof value === "string") return !!value.trim();
  return true;
};

const validateNonNegativeInteger = (value) => {
  const n = Number(stripNumberSeparators(value));
  return Number.isInteger(n) && n >= 0;
};

const toNumberOrNull = (value) => {
  const raw = stripNumberSeparators(value);
  if (raw === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
};

const formatPercent = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return "0";
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, "");
};

const getDiscountMeta = ({ salePrice, enabled, mode, value }) => {
  const sale = toNumberOrNull(salePrice);
  const raw = toNumberOrNull(value);

  if (!enabled || sale === null || sale <= 0 || raw === null) {
    return { finalPrice: null, percent: null, valid: !enabled };
  }

  if (mode === "percent") {
    const percent = Math.max(0, Math.min(100, raw));
    const finalPrice = Math.round(sale * (100 - percent) / 100);
    return { finalPrice, percent, valid: percent >= 0 && percent <= 100 };
  }

  const finalPrice = Math.max(0, Math.trunc(raw));
  const percent = sale > 0 ? ((sale - finalPrice) / sale) * 100 : 0;
  return { finalPrice, percent: Math.max(0, percent), valid: finalPrice >= 0 && finalPrice <= sale };
};

const parseTags = (value) => {
  const values = Array.isArray(value) ? value : String(value || "").split(/[،,]/);
  return values
    .map((item) => String(item || "").trim())
    .filter(Boolean)
    .filter((item, index, arr) => arr.indexOf(item) === index);
};

const getCategoryId = (cat) => String(cat?._id || cat?.id || "");

const getCategoryParentId = (cat) => {
  const parent = cat?.parentId ?? cat?.parent ?? cat?.parentCategory ?? cat?.parent_id;
  if (!parent) return "";
  if (typeof parent === "object") return String(parent?._id || parent?.id || "");
  return String(parent);
};

const buildCategoryOptions = (categories) => {
  const list = Array.isArray(categories) ? categories : [];
  const byParent = new Map();
  const byId = new Map();

  for (const cat of list) {
    const id = getCategoryId(cat);
    if (!id) continue;
    byId.set(id, cat);
    const parentId = getCategoryParentId(cat);
    if (!byParent.has(parentId)) byParent.set(parentId, []);
    byParent.get(parentId).push(cat);
  }

  const sortCats = (arr) =>
    [...(arr || [])].sort((a, b) => {
      const sortA = Number.isFinite(Number(a?.sortOrder)) ? Number(a.sortOrder) : 0;
      const sortB = Number.isFinite(Number(b?.sortOrder)) ? Number(b.sortOrder) : 0;
      if (sortA !== sortB) return sortA - sortB;
      return String(a?.name || "").localeCompare(String(b?.name || ""), "fa");
    });

  const roots = sortCats([
    ...(byParent.get("") || []),
    ...list.filter((cat) => {
      const parentId = getCategoryParentId(cat);
      return parentId && !byId.has(parentId);
    }),
  ]);

  const visited = new Set();
  const output = [];

  const walk = (cat, depth = 0) => {
    const id = getCategoryId(cat);
    if (!id || visited.has(id)) return;
    visited.add(id);
    output.push({ ...cat, depth, optionLabel: `${"-".repeat(depth)}${depth ? " " : ""}${cat?.name || "بدون نام"}` });
    for (const child of sortCats(byParent.get(id))) walk(child, depth + 1);
  };

  for (const root of roots) walk(root, 0);
  for (const cat of sortCats(list)) walk(cat, 0);

  return output;
};

const getMediaType = (media) => {
  const kind = String(media?.kind || media?.type || media?.mediaType || "").toLowerCase();
  if (kind.includes("video")) return "video";
  if (kind.includes("gif")) return "gif";
  return "image";
};

const mediaFromImage = (img, idx = 0) => ({
  type: "image",
  url: String(img?.url || "").trim(),
  alt: String(img?.alt || "").trim(),
  isPrimary: !!img?.isPrimary,
  order: idx,
});

const mediaToPayload = (item, idx) => ({
  type: getMediaType(item),
  key: item?.key ? String(item.key).trim() : undefined,
  url: String(item?.url || item?.publicUrl || "").trim() || undefined,
  posterKey: item?.posterKey ? String(item.posterKey).trim() : undefined,
  posterUrl: String(item?.posterUrl || item?.poster || "").trim() || undefined,
  alt: String(item?.alt || "").trim() || undefined,
  order: Number.isInteger(Number(item?.order)) ? Number(item.order) : idx,
});

const hasMediaRef = (item) => !!String(item?.url || item?.publicUrl || item?.key || "").trim();

const titleImageToPayload = (item) => {
  if (!hasMediaRef(item)) return undefined;
  return {
    type: getMediaType(item),
    key: item?.key ? String(item.key).trim() : undefined,
    url: String(item?.url || item?.publicUrl || "").trim() || undefined,
    alt: String(item?.alt || "").trim() || undefined,
  };
};

const normalizeTitleImageForForm = (titleImage, media = []) => {
  const main = titleImage?.main || titleImage?.primary || titleImage?.first || null;
  const second = titleImage?.second || titleImage?.secondary || null;
  if (hasMediaRef(main) || hasMediaRef(second)) return { main: hasMediaRef(main) ? main : null, second: hasMediaRef(second) ? second : null };
  const primaryMedia = Array.isArray(media) ? media.find((item) => item?.isPrimary && getMediaType(item) !== "video") : null;
  return { main: primaryMedia || null, second: null };
};


function ProductField({ name, label, children, ...props }) {
  return (
    <AdminField label={<FieldHelpLabel label={label} description={FIELD_HELP[name]} />} {...props}>
      {children}
    </AdminField>
  );
}

//* 🟢 Tag Input
function TagInput({ value = [], inputValue = "", onChange, onInputChange, placeholder }) {
  const tags = Array.isArray(value) ? value : [];

  const commit = (raw) => {
    const parsed = parseTags(raw);
    if (!parsed.length) return;
    onChange?.([...tags, ...parsed].filter((item, index, arr) => arr.indexOf(item) === index));
    onInputChange?.("");
  };

  const remove = (tag) => onChange?.(tags.filter((item) => item !== tag));

  return (
    <div className="min-h-10 rounded-xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)] px-2 py-1.5 focus-within:ring-2 focus-within:ring-[color:var(--adm-ring)]">
      <div className="flex flex-wrap items-center gap-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex h-8 items-center gap-1 rounded-full border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] px-2 text-xs font-semibold text-[var(--adm-text)]"
          >
            {tag}
            <button
              type="button"
              onClick={() => remove(tag)}
              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[var(--adm-error)] transition hover:bg-[var(--adm-error-soft)]"
              aria-label={`حذف ${tag}`}
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={inputValue}
          onChange={(e) => {
            const next = e.target.value;
            if (/[،,]$/.test(next)) {
              commit(next.replace(/[،,]+$/g, ""));
            } else {
              onInputChange?.(next);
            }
          }}
          onBlur={() => commit(inputValue)}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !inputValue && tags.length) {
              e.preventDefault();
              onChange?.(tags.slice(0, -1));
            }
            if (e.key === "Enter") {
              e.preventDefault();
              commit(inputValue);
            }
          }}
          placeholder={tags.length ? "" : placeholder}
          className="h-7 min-w-[160px] flex-1 bg-transparent px-1 text-right text-sm text-[var(--adm-text)] outline-none placeholder:text-[var(--adm-text-muted)]"
        />
      </div>
    </div>
  );
}

//* 🟢 Tab Button
function TabButton({ active, hasError, children, ...props }) {
  return (
    <button
      type="button"
      className={cn(
        "h-10 px-4 rounded-xl text-sm font-semibold whitespace-nowrap transition border",
        active
          ? "bg-[var(--adm-primary-soft)] text-[var(--adm-primary)] border-[color:var(--adm-border)]"
          : "bg-[var(--adm-surface)] text-[var(--adm-text)] border-[color:var(--adm-border)] hover:bg-[var(--adm-surface-2)]"
      )}
      {...props}
    >
      <span className="inline-flex items-center gap-2">
        {children}
        {hasError ? <span className="h-2 w-2 rounded-full bg-[var(--adm-error)]" aria-label="این تب دارای خطاست" /> : null}
      </span>
    </button>
  );
}

//* 🟢 Product Editor Modal
export default function ProductEditorModal({
  open,
  onClose,
  mode = "create",
  productId,
  categories = [],
  onSaved,
}) {
  const isEdit = mode === "edit";
  const [activeTab, setActiveTab] = useState("basic");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  const [form, setForm] = useState(emptyProduct);
  const [errors, setErrors] = useState({});

  const [currencyOptions, setCurrencyOptions] = useState([]);
  const [currencyLoading, setCurrencyLoading] = useState(false);
  const [currencyError, setCurrencyError] = useState("");

  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [mediaPickerTarget, setMediaPickerTarget] = useState("gallery");
  const reviewEditorRef = useRef(null);

  const titleText = isEdit ? "ویرایش محصول" : "ایجاد محصول";
  const isActiveProduct = isActiveStatus(form.status);

  const categoryOptions = useMemo(() => buildCategoryOptions(categories), [categories]);

  const currenciesSorted = useMemo(() => {
    const unique = new Map();

    for (const item of Array.isArray(currencyOptions) ? currencyOptions : []) {
      const code = normalizeCurrencyCode(item?.code);
      if (!code) continue;
      unique.set(code, { ...item, code });
    }

    const selectedCode = normalizeCurrencyCode(form.currency);
    if (selectedCode && !unique.has(selectedCode)) {
      unique.set(selectedCode, {
        code: selectedCode,
        nameFa: "واحد پول فعلی محصول",
        symbol: "",
        isCurrentOnly: true,
      });
    }

    return Array.from(unique.values()).sort((a, b) => {
      const sortA = Number.isFinite(Number(a?.sortOrder)) ? Number(a.sortOrder) : 0;
      const sortB = Number.isFinite(Number(b?.sortOrder)) ? Number(b.sortOrder) : 0;
      if (sortA !== sortB) return sortA - sortB;
      return currencyPersianLabel(a).localeCompare(currencyPersianLabel(b), "fa");
    });
  }, [currencyOptions, form.currency]);

  const selectedCurrency = useMemo(
    () => currenciesSorted.find((item) => normalizeCurrencyCode(item?.code) === normalizeCurrencyCode(form.currency)),
    [currenciesSorted, form.currency]
  );

  const selectedCurrencyLabel = currencyPersianLabel(selectedCurrency || form.currency);
  const reviewPreview = useMemo(() => extractReviewPlainText(form.expertReview).slice(0, 160), [form.expertReview]);
  const discountPreview = useMemo(
    () => getDiscountMeta({
      salePrice: form.price,
      enabled: !!form.discountEnabled,
      mode: form.discountMode,
      value: form.discountValue,
    }),
    [form.discountEnabled, form.discountMode, form.discountValue, form.price]
  );

  useEffect(() => {
    if (!open) return;

    let ignore = false;

    (async () => {
      try {
        setCurrencyLoading(true);
        setCurrencyError("");

        const { url, method } = backApis.getCurrencyCatalogs;
        const res = await apiClient({ url, method, params: { isActive: "true" } });

        if (ignore) return;

        const items = getCurrencyItems(res?.data)
          .map((item) => ({ ...item, code: normalizeCurrencyCode(item?.code) }))
          .filter((item) => item.code && item?.isActive !== false);

        setCurrencyOptions(items);
      } catch (err) {
        if (ignore) return;
        console.error(err);
        setCurrencyOptions([]);
        setCurrencyError("دریافت واحدهای پول از کاتالوگ ناموفق بود");
      } finally {
        if (!ignore) setCurrencyLoading(false);
      }
    })();

    return () => {
      ignore = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (form.currency) return;

    const firstCurrency = currenciesSorted.find((item) => !item?.isCurrentOnly)?.code;
    if (firstCurrency) {
      setForm((prev) => ({ ...prev, currency: firstCurrency }));
      setErrors((prev) => ({ ...prev, currency: undefined }));
    }
  }, [open, form.currency, currenciesSorted]);

  useEffect(() => {
    if (!open) return;
    if (!isActiveStatus(form.status) && form.visible !== false) {
      setForm((prev) => ({ ...prev, visible: false }));
    }
  }, [open, form.status, form.visible]);

  useEffect(() => {
    if (!open) return;
    setActiveTab("basic");
    setErrors({});

    if (!isEdit) {
      setForm(emptyProduct());
      setUploadingMedia(false);
      setUploadProgress(0);
      return;
    }

    if (!productId) return;

    (async () => {
      try {
        setFetching(true);
        const { url } = backApis.getSingleProduct(productId);
        const res = await apiClient.get(url);
        const p = res?.data?.data || res?.data?.data?.data || res?.data?.data;

        const normalizedMedia = Array.isArray(p?.media) && p.media.length
          ? p.media.map((item, idx) => ({ ...item, order: item?.order ?? idx }))
          : (Array.isArray(p?.images) ? p.images.map(mediaFromImage) : []);

        const invManage = typeof p?.inventory?.manage === "boolean" ? p.inventory.manage : true;
        const invQty = p?.inventory?.qty ?? 0;

        setForm((prev) => ({
          ...prev,
          title: p?.title || "",
          slug: p?.slug || "",
          specifications: normalizeSpecificationsForForm(p?.specifications),
          expertReview: normalizeReviewContent(p?.expertReview?.content),
          categoryId: p?.categoryId?._id || p?.categoryId || "",
          tags: parseTags(p?.tags || []),
          tagInput: "",
          status: p?.status || "DRAFT",
          visible: typeof p?.visible === "boolean" ? p.visible : isActiveStatus(p?.status),
          price: (p?.discount?.isActive || (p?.compareAt && p?.price && Number(p.compareAt) > Number(p.price)))
            ? (p?.compareAt ?? "")
            : (p?.price ?? ""),
          currency: normalizeCurrencyCode(p?.currency),
          compareAt: p?.compareAt ?? "",
          cost: p?.cost ?? "",
          discountEnabled: !!(p?.discount?.isActive || (p?.compareAt && p?.price && Number(p.compareAt) > Number(p.price))),
          discountType: p?.discount?.type || "DISCOUNT",
          discountMode: String(p?.discount?.mode || "PRICE").toLowerCase() === "percent" ? "percent" : "price",
          discountValue: (() => {
            if (p?.discount?.isActive && p?.discount?.value != null) return p.discount.value;
            if (p?.compareAt && p?.price && Number(p.compareAt) > Number(p.price)) return p.price;
            return "";
          })(),
          inventoryManage: invManage,
          inventoryQty: invQty,
          stockStatus: p?.stockStatus || "IN_STOCK",
          lowStockThreshold: p?.lowStockThreshold ?? "",
          allowBackorder: !!p?.allowBackorder,
          seoTitle: p?.seo?.title || "",
          seoDescription: p?.seo?.description || "",
          seoShareImage: p?.seo?.shareImage || null,
          doubleTitleImage: !!p?.doubleTitleImage,
          titleImage: normalizeTitleImageForForm(p?.titleImage, normalizedMedia),
          media: normalizedMedia.map((item) => ({ ...item, isPrimary: undefined })),
        }));

        setUploadingMedia(false);
        setUploadProgress(0);
      } catch (err) {
        console.error(err);
        toast.error("خطا در دریافت اطلاعات محصول");
      } finally {
        setFetching(false);
      }
    })();
  }, [open, isEdit, productId]);

  useEffect(() => {
    if (!open) return;
    if (isEdit) return;
    if (form.slug) return;
    const suggested = slugify(form.title);
    if (suggested && suggested !== form.slug) {
      setForm((p) => ({ ...p, slug: suggested }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.title]);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const setStatus = (nextStatus) => {
    setForm((prev) => ({
      ...prev,
      status: nextStatus,
      visible: isActiveStatus(nextStatus) ? true : false,
    }));
    setErrors((prev) => ({ ...prev, status: undefined, visible: undefined }));
  };

  const validate = () => {
    const e = {};
    const isActive = isActiveStatus(form.status);

    if (isActive && !String(form.title).trim()) e.title = "برای فعال‌سازی محصول، عنوان الزامی است";

    const s = String(form.slug || "").trim().toLowerCase();
    if (isActive && !s) e.slug = "برای فعال‌سازی محصول، اسلاگ الزامی است";
    else if (s && !isValidFinalSlug(s)) {
      if (s.endsWith("-")) e.slug = "اسلاگ نباید با خط تیره تمام شود";
      else if (s.startsWith("-")) e.slug = "اسلاگ نباید با خط تیره شروع شود";
      else e.slug = "اسلاگ فقط می‌تواند شامل حروف انگلیسی، عدد و خط تیره بین کلمات باشد";
    }

    if (isActive && !String(form.categoryId).trim()) {
      e.categoryId = "برای فعال‌سازی محصول، دسته‌بندی را انتخاب کنید";
    }

    if (isActive && !hasValue(form.price)) {
      e.price = "برای فعال‌سازی محصول، قیمت فروش الزامی است";
    } else if (hasValue(form.price) && !validateNonNegativeInteger(form.price)) {
      e.price = "قیمت فروش باید عدد صحیح و بزرگ‌تر یا مساوی صفر باشد";
    }

    const selectedCurrencyCode = normalizeCurrencyCode(form.currency);
    if (isActive && !selectedCurrencyCode) {
      e.currency = "برای فعال‌سازی محصول، واحد پول الزامی است";
    } else if (selectedCurrencyCode && !currenciesSorted.some((item) => normalizeCurrencyCode(item?.code) === selectedCurrencyCode && !item?.isCurrentOnly)) {
      e.currency = "واحد پول انتخاب‌شده در کاتالوگ فعال نیست";
    }

    if (isActive && !hasMediaRef(form.titleImage?.main)) {
      e.titleImage = "برای فعال‌سازی محصول، تصویر اصلی کارت محصول الزامی است";
    }
    if (isActive && form.doubleTitleImage && !hasMediaRef(form.titleImage?.second)) {
      e.titleImageSecond = "وقتی تصویر دوم فعال است، انتخاب تصویر دوم الزامی است";
    }

    const media = Array.isArray(form.media) ? form.media : [];
    if (media.length) {
      for (let idx = 0; idx < media.length; idx++) {
        const it = media[idx];
        if (!String(it?.url || it?.key || "").trim()) {
          e.media = "برای هر رسانه گالری، آدرس یا key الزامی است";
          break;
        }
        if (isActive && (getMediaType(it) === "image" || getMediaType(it) === "gif") && !String(it?.alt || "").trim()) {
          e.media = "برای هر تصویر گالری، متن جایگزین الزامی است";
          break;
        }
      }
    }

    const specifications = Array.isArray(form.specifications) ? form.specifications : [];
    for (let index = 0; index < specifications.length; index++) {
      const item = specifications[index];
      if (!String(item?.label || "").trim()) {
        e.specifications = `نام ویژگی در ردیف ${index + 1} الزامی است`;
        break;
      }
      if (item?.valueType !== "boolean" && !String(item?.textValue || "").trim()) {
        e.specifications = `مقدار ویژگی در ردیف ${index + 1} الزامی است`;
        break;
      }
    }

    for (const key of ["cost", "inventoryQty", "lowStockThreshold"]) {
      const v = form[key];
      if (!hasValue(v)) continue;
      if (!validateNonNegativeInteger(v)) e[key] = "باید عدد صحیح و بزرگ‌تر یا مساوی صفر باشد";
    }

    if (form.discountEnabled) {
      const salePrice = toNumberOrNull(form.price);
      const rawDiscount = toNumberOrNull(form.discountValue);
      const meta = getDiscountMeta({
        salePrice: form.price,
        enabled: true,
        mode: form.discountMode,
        value: form.discountValue,
      });

      if (salePrice === null || salePrice <= 0) {
        e.price = "برای فعال‌کردن تخفیف، قیمت فروش باید بزرگ‌تر از صفر باشد";
      }
      if (rawDiscount === null) {
        e.discountValue = form.discountMode === "percent" ? "درصد تخفیف را وارد کنید" : "قیمت بعد از تخفیف را وارد کنید";
      } else if (form.discountMode === "percent" && (rawDiscount < 0 || rawDiscount > 100)) {
        e.discountValue = "درصد تخفیف باید بین ۰ تا ۱۰۰ باشد";
      } else if (form.discountMode === "price" && !meta.valid) {
        e.discountValue = "قیمت بعد از تخفیف باید کمتر یا مساوی قیمت فروش باشد";
      }
    }

    setErrors(e);
    return e;
  };

  const buildPayload = () => {
    const isActive = isActiveStatus(form.status);
    const mediaPayload = (Array.isArray(form.media) ? form.media : []).map(mediaToPayload).filter((item) => item.url || item.key);
    const titleImagePayload = {
      main: titleImageToPayload(form.titleImage?.main),
      second: form.doubleTitleImage ? titleImageToPayload(form.titleImage?.second) : undefined,
    };

    const payload = {
      status: form.status,
      visible: isActive ? !!form.visible : false,
      tags: parseTags([...form.tags, form.tagInput]),
      specifications: (Array.isArray(form.specifications) ? form.specifications : []).map((item, index) => ({
        label: String(item?.label || "").trim(),
        valueType: item?.valueType === "boolean" ? "boolean" : "text",
        textValue: item?.valueType === "boolean" ? "" : String(item?.textValue || "").trim(),
        booleanValue: item?.valueType === "boolean" ? Boolean(item?.booleanValue) : false,
        order: index,
      })),
      expertReview: {
        content: reviewEditorRef.current?.getJSON?.() || normalizeReviewContent(form.expertReview),
        schemaVersion: 1,
      },
      media: mediaPayload,
      doubleTitleImage: !!form.doubleTitleImage,
      titleImage: titleImagePayload,
      images: [],
      inventory: {
        manage: !!form.inventoryManage,
        qty: hasValue(form.inventoryQty) ? Number(stripNumberSeparators(form.inventoryQty)) : 0,
      },
      stockStatus: form.stockStatus,
      allowBackorder: !!form.allowBackorder,
    };

    const title = String(form.title || "").trim();
    const slug = String(form.slug || "").trim().toLowerCase();
    const categoryId = String(form.categoryId || "").trim();
    const currency = normalizeCurrencyCode(form.currency);

    if (isActive || title) payload.title = title;
    if (isActive || slug) payload.slug = slug;
    if (isActive || categoryId) payload.categoryId = categoryId;
    const salePrice = toNumberOrNull(form.price);
    const discountMeta = getDiscountMeta({
      salePrice: form.price,
      enabled: !!form.discountEnabled,
      mode: form.discountMode,
      value: form.discountValue,
    });

    if (salePrice !== null) {
      if (form.discountEnabled && discountMeta.finalPrice !== null) {
        payload.price = discountMeta.finalPrice;
        payload.compareAt = salePrice;
        payload.discount = {
          isActive: true,
          type: form.discountType || "DISCOUNT",
          mode: form.discountMode === "percent" ? "PERCENT" : "PRICE",
          value: toNumberOrNull(form.discountValue),
          finalPrice: discountMeta.finalPrice,
          percent: Number(Number(discountMeta.percent || 0).toFixed(1)),
        };
      } else {
        payload.price = salePrice;
        payload.compareAt = null;
        payload.discount = { isActive: false };
      }
    } else if (!form.discountEnabled) {
      payload.compareAt = null;
      payload.discount = { isActive: false };
    }

    if (currency) payload.currency = currency;
    if (hasValue(form.cost)) payload.cost = Number(stripNumberSeparators(form.cost));
    if (hasValue(form.lowStockThreshold)) payload.lowStockThreshold = Number(stripNumberSeparators(form.lowStockThreshold));

    const seo = {
      title: String(form.seoTitle || "").trim(),
      description: String(form.seoDescription || "").trim(),
      shareImage: titleImageToPayload(form.seoShareImage),
    };
    if (seo.title || seo.description || seo.shareImage) payload.seo = seo;

    return payload;
  };

  const onSubmit = async () => {
    const validationErrors = validate();
    const invalidFields = Object.keys(validationErrors);
    if (invalidFields.length) {
      const firstField = invalidFields[0];
      setActiveTab(ERROR_TAB_BY_FIELD[firstField] || "basic");
      toast.error(validationErrors[firstField] || "اطلاعات واردشده را بررسی کنید");
      return;
    }

    try {
      setLoading(true);
      const payload = buildPayload();

      if (isEdit) {
        const { url, method } = backApis.updateProduct(productId);
        await apiClient({ method, url, data: payload });
        toast.success("محصول بروزرسانی شد");
      } else {
        const { url, method } = backApis.createProduct;
        await apiClient({ method, url, data: payload });
        toast.success("محصول ایجاد شد");
      }

      onSaved?.();
      onClose?.();
    } catch (err) {
      console.error(err);
      const msg = err?.response?.data?.message;
      toast.error(msg || "خطا در ذخیره محصول");
    } finally {
      setLoading(false);
    }
  };

  const handleMediaFileUpload = async (event, kind = "image", target = "gallery") => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const isVideo = kind === "video";
    if (isVideo && !file.type?.startsWith("video/")) {
      toast.error("فقط فایل ویدئو مجاز است");
      return;
    }
    if (!isVideo && !file.type?.startsWith("image/")) {
      toast.error("فقط فایل تصویر مجاز است");
      return;
    }

    try {
      setUploadingMedia(true);
      setUploadProgress(0);

      const nameWithoutExt = file.name.replace(/\.[^.]+$/, "");
      const media = await uploadAdminMedia({
        file,
        usage: ["products"],
        title: form.title || nameWithoutExt,
        alt: form.title || nameWithoutExt,
        kind: isVideo ? "video" : "image",
        onProgress: setUploadProgress,
      });

      const publicUrl = media?.publicUrl || media?.url;
      if (!publicUrl) throw new Error("آدرس عمومی فایل دریافت نشد");

      const nextMedia = {
        type: isVideo ? "video" : "image",
        key: media?.key,
        url: publicUrl,
        alt: form.title || media?.alt || media?.title || nameWithoutExt,
      };

      if (target === "title-main") {
        setTitleImageSlot("main", nextMedia);
        toast.success("تصویر اصلی کارت محصول آپلود و انتخاب شد");
      } else if (target === "title-second") {
        setTitleImageSlot("second", nextMedia);
        toast.success("تصویر دوم کارت محصول آپلود و انتخاب شد");
      } else {
        addMediaToGallery(nextMedia);
        toast.success("رسانه آپلود و به گالری اضافه شد");
      }
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || err?.message || "آپلود رسانه ناموفق بود");
    } finally {
      setUploadingMedia(false);
    }
  };

  const normalizePickedMedia = (media) => {
    const url = String(media?.url || media?.publicUrl || "").trim();
    const key = media?.key ? String(media.key).trim() : undefined;
    if (!url && !key) return null;
    return {
      type: getMediaType(media),
      key,
      url,
      alt: media?.alt || media?.title || media?.originalName || form.title || "رسانه محصول",
    };
  };

  const setTitleImageSlot = (slot, media) => {
    setForm((prev) => ({
      ...prev,
      titleImage: {
        ...(prev.titleImage || {}),
        [slot === "second" ? "second" : "main"]: media,
      },
    }));
    setErrors((prev) => ({ ...prev, titleImage: undefined, titleImageSecond: undefined }));
  };

  const removeTitleImageSlot = (slot) => {
    setForm((prev) => ({
      ...prev,
      titleImage: {
        ...(prev.titleImage || {}),
        [slot === "second" ? "second" : "main"]: null,
      },
    }));
  };

  const handlePickMedia = (media) => {
    const picked = normalizePickedMedia(media);
    if (!picked) return;

    if (mediaPickerTarget === "title-main") {
      setTitleImageSlot("main", picked);
      toast.success("تصویر اصلی کارت محصول انتخاب شد");
    } else if (mediaPickerTarget === "title-second") {
      setTitleImageSlot("second", picked);
      toast.success("تصویر دوم کارت محصول انتخاب شد");
    } else if (mediaPickerTarget === "seo-share") {
      setField("seoShareImage", picked);
      toast.success("تصویر اشتراک‌گذاری انتخاب شد");
    } else if (mediaPickerTarget === "review-image") {
      reviewEditorRef.current?.insertImage?.({
        src: picked.url,
        alt: picked.alt || form.title || "تصویر بررسی تخصصی",
        title: picked.alt || "",
      });
      toast.success("تصویر داخل بررسی تخصصی قرار گرفت");
    } else {
      if (addMediaToGallery(picked)) {
        toast.success("رسانه به گالری اضافه شد");
      } else {
        toast.info("این رسانه قبلاً در گالری وجود دارد");
      }
    }
  };

  const openMediaPicker = (target = "gallery") => {
    setMediaPickerTarget(target);
    setMediaPickerOpen(true);
  };

  const addMediaToGallery = (item) => {
    if (!hasMediaRef(item)) return false;

    const identity = String(item?.key || item?.url || item?.publicUrl || "").trim();
    const exists = (Array.isArray(form.media) ? form.media : []).some(
      (current) => String(current?.key || current?.url || current?.publicUrl || "").trim() === identity
    );
    if (identity && exists) return false;

    setForm((prev) => {
      const media = Array.isArray(prev.media) ? prev.media : [];
      return {
        ...prev,
        media: [...media, { ...item, type: getMediaType(item), order: media.length }],
      };
    });
    setErrors((prev) => ({ ...prev, media: undefined }));
    return true;
  };

  const changeMediaAlt = (idx, alt) => {
    setForm((prev) => ({
      ...prev,
      media: (Array.isArray(prev.media) ? prev.media : []).map((item, index) =>
        index === idx ? { ...item, alt } : item
      ),
    }));
    setErrors((prev) => ({ ...prev, media: undefined }));
  };

  const removeMedia = (idx) => {
    setForm((prev) => {
      const media = prev.media.filter((_, i) => i !== idx);
      if (media.length && media.filter((item) => item.isPrimary).length !== 1) {
        media.forEach((item) => (item.isPrimary = false));
        media[0].isPrimary = true;
      }
      return { ...prev, media: media.map((item, index) => ({ ...item, order: index })) };
    });
    setErrors((prev) => ({ ...prev, media: undefined }));
  };

  const tabsHeader = (
    <div className="-mx-5 px-5 pb-4 border-b border-[color:var(--adm-border)]">
      <div className="flex items-center gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <TabButton key={t.id} active={activeTab === t.id} hasError={Object.keys(errors).some((field) => ERROR_TAB_BY_FIELD[field] === t.id)} onClick={() => setActiveTab(t.id)}>
            {t.label}
          </TabButton>
        ))}
      </div>
    </div>
  );

  const footer = (
    <div className="flex items-center justify-between gap-3">
      <div className="text-xs text-[var(--adm-text-muted)]">
        {isActiveProduct
          ? ""
          : ""}
      </div>
      <div className="flex items-center gap-2">
        <AdminButton variant="secondary" onClick={onClose} disabled={loading}>
          انصراف
        </AdminButton>
        <AdminButton onClick={onSubmit} loading={loading} disabled={fetching}>
          ذخیره
        </AdminButton>
      </div>
    </div>
  );

  return (
    <AdminModal
      open={open}
      onClose={onClose}
      size="xl"
      title={titleText}
      description={isEdit ? "اطلاعات محصول را ویرایش کنید." : "یک محصول جدید ایجاد کنید."}
      footer={footer}
    >
      {tabsHeader}

      {fetching ? (
        <div className="py-10 flex items-center justify-center">
          <div
            className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin"
            style={{ borderColor: "var(--adm-primary)", borderTopColor: "transparent" }}
            aria-label="loading"
          />
        </div>
      ) : null}

      {!fetching ? (
        <div className="pt-4">
          {!isActiveProduct ? (
            <div className="mb-4 rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] px-4 py-3 text-xs leading-6 text-[var(--adm-text-muted)]">
              این محصول در وضعیت پیش‌نویس/آرشیو می‌تواند با اطلاعات ناقص ذخیره شود. برای نمایش در سایت، وضعیت را روی «فعال» بگذارید و فیلدهای الزامی را کامل کنید.
            </div>
          ) : null}

          {activeTab === "basic" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ProductField name="title" label="نام محصول" required={isActiveProduct} error={errors.title}>
                <AdminInput
                  value={form.title}
                  onChange={(e) => setField("title", e.target.value)}
                />
              </ProductField>

              <ProductField name="slug" label="اسلاگ" required={isActiveProduct} error={errors.slug}>
                <AdminInput
                  value={form.slug}
                  onChange={(e) => setField("slug", sanitizeSlugInput(e.target.value))}
                  dir="ltr"
                  className="text-left"
                />
              </ProductField>

              <ProductField name="categoryId" label="دسته‌بندی" required={isActiveProduct} error={errors.categoryId}>
                <AdminSelect value={form.categoryId} onChange={(e) => setField("categoryId", e.target.value)}>
                  <option value="">انتخاب کنید…</option>
                  {categoryOptions.map((c) => (
                    <option key={getCategoryId(c)} value={getCategoryId(c)}>
                      {c.optionLabel}
                    </option>
                  ))}
                </AdminSelect>
              </ProductField>

              <ProductField name="status" label="وضعیت">
                <AdminSelect value={form.status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="DRAFT">پیش‌نویس</option>
                  <option value="ACTIVE">فعال</option>
                  <option value="ARCHIVED">آرشیو</option>
                </AdminSelect>
              </ProductField>

              <ProductField name="visible" label="نمایش در سایت">
                <AdminSelect
                  value={isActiveProduct && form.visible ? "true" : "false"}
                  disabled={!isActiveProduct}
                  onChange={(e) => setField("visible", e.target.value === "true")}
                >
                  <option value="true">فعال</option>
                  <option value="false">مخفی</option>
                </AdminSelect>
              </ProductField>

              <ProductField name="tags" label="تگ‌ها" className="md:col-span-2">
                <TagInput
                  value={form.tags}
                  inputValue={form.tagInput}
                  onChange={(tags) => setField("tags", tags)}
                  onInputChange={(value) => setField("tagInput", value)}
                />
              </ProductField>
            </div>
          ) : null}

          {activeTab === "pricing" ? (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ProductField name="currency" label="واحد پول" required={isActiveProduct} error={errors.currency || currencyError} className="md:col-span-2">
                  <AdminSelect
                    value={form.currency}
                    disabled={currencyLoading || (!currenciesSorted.length && !form.currency)}
                    onChange={(e) => setField("currency", e.target.value)}
                  >
                    <option value="">انتخاب واحد پول…</option>
                    {currenciesSorted.map((currency) => (
                      <option key={currency.code} value={currency.code} disabled={!!currency?.isCurrentOnly}>
                        {formatCurrencyOption(currency)}
                        {currency?.isCurrentOnly ? " - غیرفعال یا حذف‌شده از کاتالوگ" : ""}
                      </option>
                    ))}
                  </AdminSelect>
                  {!currencyLoading && !currencyError && !currenciesSorted.length ? (
                    <p className="text-xs text-[var(--adm-warning)]">
                      هیچ واحد پول فعالی در کاتالوگ پیدا نشد. واحدهای پیش‌فرض باید از backend seed شوند.
                    </p>
                  ) : null}
                </ProductField>
              </div>

              <div className="h-px bg-[var(--adm-border)]" />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ProductField name="cost" label={`قیمت خریداری‌شده (${selectedCurrencyLabel})`} error={errors.cost}>
                  <AdminInput
                    inputMode="numeric"
                    value={formatNumberInput(form.cost)}
                    onChange={(e) => setField("cost", toIntOrEmpty(e.target.value))}
                    dir="ltr"
                    className="text-left"
                  />
                </ProductField>

                <ProductField name="price" label={`قیمت فروش (${selectedCurrencyLabel})`} required={isActiveProduct} error={errors.price}>
                  <AdminInput
                    inputMode="numeric"
                    value={formatNumberInput(form.price)}
                    onChange={(e) => setField("price", toIntOrEmpty(e.target.value))}
                    dir="ltr"
                    className="text-left"
                  />
                </ProductField>
              </div>

              <div className="h-px bg-[var(--adm-border)]" />

              <section className="rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] p-4">
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--adm-text)]">
                      <FieldHelpLabel label="تخفیف محصول" description={FIELD_HELP.discount} />
                    </h3>
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[var(--adm-text)]">
                    <input
                      type="checkbox"
                      checked={!!form.discountEnabled}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setForm((prev) => ({
                          ...prev,
                          discountEnabled: checked,
                          discountValue: checked ? prev.discountValue : "",
                        }));
                        setErrors((prev) => ({ ...prev, discountValue: undefined }));
                      }}
                      className="h-4 w-4 accent-[var(--adm-primary)]"
                    />
                    فعال‌سازی تخفیف
                  </label>
                </div>

                {form.discountEnabled ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <ProductField name="discountType" label="نوع تخفیف">
                      <AdminSelect value={form.discountType} onChange={(e) => setField("discountType", e.target.value)}>
                        <option value="DISCOUNT">تخفیف</option>
                        <option value="SPECIAL">تخفیف ویژه</option>
                      </AdminSelect>
                    </ProductField>

                    <ProductField
                      name="discountValue"
                      label={form.discountMode === "percent" ? "درصد تخفیف" : `قیمت بعد از تخفیف (${selectedCurrencyLabel})`}
                      required
                      error={errors.discountValue}
                    >
                      <div className="relative">
                        <AdminInput
                          inputMode="numeric"
                          value={formatNumberInput(form.discountValue)}
                          onChange={(e) => setField("discountValue", toIntOrEmpty(e.target.value))}
                          dir="ltr"
                          className="text-right pl-24"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setForm((prev) => ({
                              ...prev,
                              discountMode: prev.discountMode === "percent" ? "price" : "percent",
                              discountValue: "",
                            }));
                            setErrors((prev) => ({ ...prev, discountValue: undefined }));
                          }}
                          className="absolute left-2 top-1/2 inline-flex h-7 -translate-y-1/2 items-center rounded-lg border border-[color:var(--adm-border)] bg-[var(--adm-surface)] px-2 text-[11px] font-bold text-[var(--adm-primary)] transition hover:bg-[var(--adm-primary-soft)]"
                        >
                          {form.discountMode === "percent" ? "محاسبه به قیمت" : "محاسبه به درصد"}
                        </button>
                      </div>
                      <p className="text-xs leading-6 text-[var(--adm-text-muted)]">
                        {form.discountMode === "percent"
                          ? discountPreview.finalPrice !== null
                            ? `قیمت بعد از تخفیف: ${formatNumberInput(discountPreview.finalPrice)} ${selectedCurrencyLabel}`
                            : "با وارد کردن درصد، قیمت بعد از تخفیف محاسبه می‌شود."
                          : discountPreview.percent !== null
                            ? `${formatPercent(discountPreview.percent)}٪ تخفیف`
                            : "با وارد کردن قیمت، درصد تخفیف محاسبه می‌شود."}
                      </p>
                    </ProductField>
                  </div>
                ) : null}
              </section>
            </div>
          ) : null}

          {activeTab === "inventory" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ProductField name="inventoryManage" label="پیگیری موجودی">
                <AdminSelect value={form.inventoryManage ? "true" : "false"} onChange={(e) => setField("inventoryManage", e.target.value === "true")}>
                  <option value="true">فعال</option>
                  <option value="false">غیرفعال</option>
                </AdminSelect>
              </ProductField>

              <ProductField name="inventoryQty" label="تعداد موجودی" error={errors.inventoryQty}>
                <AdminInput
                  inputMode="numeric"
                  value={formatNumberInput(form.inventoryQty)}
                  onChange={(e) => setField("inventoryQty", toIntOrEmpty(e.target.value))}
                  dir="ltr"
                  className="text-left"
                />
              </ProductField>

              <ProductField name="stockStatus" label="وضعیت انبار">
                <AdminSelect value={form.stockStatus} onChange={(e) => setField("stockStatus", e.target.value)}>
                  <option value="IN_STOCK">موجود</option>
                  <option value="OUT_OF_STOCK">ناموجود</option>
                  <option value="PREORDER">پیش‌فروش</option>
                </AdminSelect>
              </ProductField>

              <ProductField name="lowStockThreshold" label="اخطار اتمام موجودی" error={errors.lowStockThreshold}>
                <AdminInput
                  inputMode="numeric"
                  value={formatNumberInput(form.lowStockThreshold)}
                  onChange={(e) => setField("lowStockThreshold", toIntOrEmpty(e.target.value))}
                  dir="ltr"
                  className="text-left"
                />
              </ProductField>

              <ProductField name="allowBackorder" label="ثبت سفارش در ناموجودی">
                <AdminSelect value={form.allowBackorder ? "true" : "false"} onChange={(e) => setField("allowBackorder", e.target.value === "true")}>
                  <option value="false">خیر</option>
                  <option value="true">بله</option>
                </AdminSelect>
              </ProductField>
            </div>
          ) : null}

          {activeTab === "media" ? (
            <>
              <ProductMediaEditor
                media={form.media}
                titleImage={form.titleImage}
                doubleTitleImage={form.doubleTitleImage}
                isActive={isActiveProduct}
                uploadingMedia={uploadingMedia}
                uploadProgress={uploadProgress}
                error={errors.media}
                titleImageError={errors.titleImage}
                titleImageSecondError={errors.titleImageSecond}
                onUploadFile={handleMediaFileUpload}
                onPickFromLibrary={() => openMediaPicker("gallery")}
                onPickTitleImage={(slot) => openMediaPicker(slot === "second" ? "title-second" : "title-main")}
                onChangeTitleImage={setTitleImageSlot}
                onRemoveTitleImage={removeTitleImageSlot}
                onDoubleTitleImageChange={(checked) => {
                  setField("doubleTitleImage", checked);
                  if (!checked) removeTitleImageSlot("second");
                }}
                onChangeMediaAlt={changeMediaAlt}
                onRemove={removeMedia}
              />
            </>
          ) : null}

          {activeTab === "specifications" ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-black text-[var(--adm-text)]">
                  <FieldHelpLabel label="مشخصات محصول" description={FIELD_HELP.specifications} />
                </h3>
                <span className="text-xs text-[var(--adm-text-muted)]">{form.specifications.length} مورد</span>
              </div>
              {errors.specifications ? <p className="rounded-xl bg-[var(--adm-error-soft)] px-3 py-2 text-sm font-bold text-[var(--adm-error)]">{errors.specifications}</p> : null}
              <ProductSpecificationsEditor
                value={form.specifications}
                onChange={(specifications) => setField("specifications", specifications)}
              />
            </div>
          ) : null}

          {activeTab === "review" ? (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-black text-[var(--adm-text)]">
                  <FieldHelpLabel label="بررسی تخصصی محصول" description={FIELD_HELP.expertReview} />
                </h3>
                <p className="mt-1 text-xs leading-6 text-[var(--adm-text-muted)]">متن، تیتر، رنگ، هایلایت، لینک، تصویر، جدول و تراز محتوا از نوار ابزار قابل تنظیم‌اند.</p>
              </div>
              <ProductReviewEditor
                ref={reviewEditorRef}
                value={form.expertReview}
                onChange={(expertReview) => setField("expertReview", expertReview)}
                onPickImage={() => openMediaPicker("review-image")}
              />
            </div>
          ) : null}

          {activeTab === "seo" ? (
            <div className="space-y-5">
              <div className="rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] px-4 py-3 text-xs leading-6 text-[var(--adm-text-muted)]">
                همه گزینه‌های این تب اختیاری‌اند. اگر آن‌ها را خالی بگذاری، نام محصول، متن استخراج‌شده از بررسی تخصصی و تصویر اصلی به‌صورت خودکار استفاده می‌شوند. آدرس اصلی صفحه نیز از دامنه سایت و اسلاگ ساخته می‌شود.
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ProductField name="seoTitle" label="عنوان نمایش در گوگل" className="md:col-span-2">
                  <AdminInput value={form.seoTitle} onChange={(e) => setField("seoTitle", e.target.value)} maxLength={60} />
                  <p className="mt-1 text-xs text-[var(--adm-text-muted)]">{String(form.seoTitle || "").length}/60 کاراکتر</p>
                </ProductField>

                <ProductField name="seoDescription" label="توضیح نمایش در گوگل" className="md:col-span-2">
                  <AdminTextarea value={form.seoDescription} onChange={(e) => setField("seoDescription", e.target.value)} placeholder="متنی کوتاه که کاربر را برای کلیک روی محصول قانع کند." maxLength={160} />
                  <p className="mt-1 text-xs text-[var(--adm-text-muted)]">{String(form.seoDescription || "").length}/160 کاراکتر</p>
                </ProductField>

                <AdminField label="آدرس اصلی صفحه (خودکار)" className="md:col-span-2" hint="قابل ویرایش نیست">
                  <div className="rounded-xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] px-3 py-2.5 text-left text-sm text-[var(--adm-text-muted)]" dir="ltr">
                    {(process.env.NEXT_PUBLIC_SITE_URL || "https://example.com").replace(/\/$/, "")}/products/{form.slug || "product-slug"}
                  </div>
                  <p className="mt-1 text-xs leading-6 text-[var(--adm-text-muted)]">این آدرس در تگ canonical قرار می‌گیرد تا موتور جستجو نسخه اصلی صفحه را بشناسد.</p>
                </AdminField>
              </div>

              <div className="rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div className="text-sm font-black text-[var(--adm-text)]">
                    <FieldHelpLabel label="تصویر اشتراک‌گذاری" description={FIELD_HELP.seoShareImage} />
                  </div>
                  {hasMediaRef(form.seoShareImage) ? (
                    <button type="button" onClick={() => setField("seoShareImage", null)} className="text-xs font-bold text-[var(--adm-error)] hover:underline">حذف</button>
                  ) : null}
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-[160px_1fr] md:items-center">
                  <div className="h-36 overflow-hidden rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)]">
                    {hasMediaRef(form.seoShareImage || form.titleImage?.main) ? (
                      <img src={(form.seoShareImage || form.titleImage?.main)?.url || (form.seoShareImage || form.titleImage?.main)?.publicUrl} alt={(form.seoShareImage || form.titleImage?.main)?.alt || form.title || "تصویر اشتراک‌گذاری"} className="h-full w-full object-contain p-2" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-[var(--adm-text-muted)]">تصویری انتخاب نشده</div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <AdminButton variant="secondary" onClick={() => openMediaPicker("seo-share")}>انتخاب تصویر از رسانه‌ها</AdminButton>
                    <p className="text-xs leading-6 text-[var(--adm-text-muted)]">اگر تصویر انتخاب نکنی، تصویر اصلی کارت محصول برای اشتراک‌گذاری استفاده می‌شود.</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)] p-4" dir="ltr">
                <p className="text-xs text-green-700">{(process.env.NEXT_PUBLIC_SITE_URL || "https://example.com").replace(/^https?:\/\//, "").replace(/\/$/, "")}/products/{form.slug || "product-slug"}</p>
                <h3 className="mt-1 text-lg font-medium text-blue-700">{form.seoTitle || form.title || "عنوان محصول در گوگل"}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">{form.seoDescription || reviewPreview || "خلاصه متن بررسی تخصصی محصول در این قسمت شبیه نتیجه گوگل نمایش داده می‌شود."}</p>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <MediaPickerModal
        open={mediaPickerOpen}
        onClose={() => setMediaPickerOpen(false)}
        usage="products"
        kind={mediaPickerTarget === "gallery" ? "" : "image"}
        title={mediaPickerTarget === "review-image" ? "انتخاب تصویر داخل بررسی تخصصی" : mediaPickerTarget === "seo-share" ? "انتخاب تصویر اشتراک‌گذاری" : mediaPickerTarget === "title-second" ? "انتخاب تصویر دوم کارت محصول" : mediaPickerTarget === "title-main" ? "انتخاب تصویر اصلی کارت محصول" : "انتخاب رسانه محصول"}
        description={mediaPickerTarget === "gallery" ? "از تصاویر و ویدئوهای موجود در کتابخانه رسانه برای گالری محصول استفاده کن." : mediaPickerTarget === "review-image" ? "تصویر انتخاب‌شده در محل نشانگر متن قرار می‌گیرد و فقط آدرس عمومی آن ذخیره می‌شود." : "برای این بخش فقط تصویر انتخاب کن."}
        onSelect={handlePickMedia}
      />
    </AdminModal>
  );
}
