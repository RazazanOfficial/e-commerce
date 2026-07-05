"use client";

//? 🔵 Required Modules
import { useEffect, useMemo, useState } from "react";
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
import { uploadAdminMedia } from "@/lib/adminMedia";

//* 🟢 Editor Constants
const TABS = [
  { id: "basic", label: "عمومی" },
  { id: "pricing", label: "قیمت‌گذاری" },
  { id: "inventory", label: "موجودی" },
  { id: "media", label: "رسانه" },
  { id: "seo", label: "سئو" },
];

const FIELD_HELP = {
  title: "نام اصلی محصول که در پنل و صفحه محصول نمایش داده می‌شود.",
  slug: "آدرس یکتای محصول در سایت. فقط حروف انگلیسی، عدد و خط تیره مجاز است؛ خط تیره هنگام تایپ آزاد است اما نباید اول یا آخر مقدار نهایی باشد.",
  categoryId: "دسته‌ای که محصول داخل آن قرار می‌گیرد. زیردسته‌ها با خط تیره در ابتدای نام مشخص شده‌اند.",
  status: "پیش‌نویس برای ذخیره ناقص، فعال برای نمایش در سایت، و آرشیو برای خارج کردن محصول از چرخه فروش استفاده می‌شود.",
  visible: "وقتی محصول فعال باشد، این گزینه تعیین می‌کند در سایت دیده شود یا نه. برای پیش‌نویس و آرشیو همیشه غیرفعال است.",
  tags: "تگ‌ها برای پیدا کردن، گروه‌بندی و فیلتر مدیریتی محصول استفاده می‌شوند. با ویرگول فارسی یا انگلیسی جدا کن.",
  price: "قیمتی که مشتری در سایت برای این محصول می‌بیند.",
  currency: "واحد پول از کاتالوگ واحدهای پول خوانده می‌شود و در دیتابیس به‌صورت کد انگلیسی ذخیره می‌شود.",
  compareAt: "قیمت قبل از تخفیف یا قیمت مرجع. اگر پر شود باید از قیمت فروش بیشتر یا برابر باشد.",
  cost: "مبلغی که خود فروشگاه برای تهیه محصول پرداخت کرده است؛ فقط برای مدیریت داخلی است و در سایت نمایش داده نمی‌شود.",
  inventoryManage: "اگر فعال باشد، سیستم تعداد موجودی محصول را دنبال می‌کند.",
  inventoryQty: "تعداد فعلی محصول در انبار.",
  stockStatus: "وضعیت قابل نمایش محصول از نظر موجودی.",
  lowStockThreshold: "وقتی موجودی به این عدد یا کمتر برسد، محصول می‌تواند در لیست هشدار اتمام موجودی قرار بگیرد.",
  allowBackorder: "اگر فعال باشد، امکان ثبت سفارش حتی وقتی موجودی صفر است وجود دارد.",
  media: "رسانه‌های محصول از کتابخانه رسانه یا آپلود مستقیم اضافه می‌شوند. برای محصول فعال باید یک رسانه اصلی مشخص شود.",
  seoTitle: "فعلاً تغییر ساختار سئو انجام نشده؛ این مقدار عنوان پیشنهادی برای موتورهای جستجو است.",
  seoDescription: "توضیح کوتاه پیشنهادی برای نمایش در موتورهای جستجو.",
  seoCanonicalUrl: "اگر محصول چند آدرس مشابه دارد، آدرس اصلی را اینجا وارد کن.",
};

//* 🟢 Form Defaults
const emptyProduct = () => ({
  title: "",
  slug: "",
  shortDescription: "",
  overviewHtml: "",
  categoryId: "",
  tags: [],
  tagInput: "",
  status: "DRAFT",
  visible: false,
  price: "",
  currency: "",
  compareAt: "",
  cost: "",
  inventoryManage: true,
  inventoryQty: "0",
  stockStatus: "IN_STOCK",
  lowStockThreshold: "",
  allowBackorder: false,
  seoTitle: "",
  seoDescription: "",
  seoCanonicalUrl: "",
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

const formatCurrencyOption = (currency) => {
  const code = normalizeCurrencyCode(currency?.code);
  const name = currencyPersianLabel(currency);
  const symbol = String(currency?.symbol || "").trim();

  return [name, code, symbol ? `(${symbol})` : ""].filter(Boolean).join(" - ");
};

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
  isPrimary: !!item?.isPrimary,
  order: Number.isInteger(Number(item?.order)) ? Number(item.order) : idx,
});

//* 🟢 Help Tooltip Label
function HelpLabel({ children, help }) {
  if (!help) return children;
  return (
    <span className="inline-flex items-center gap-1.5">
      <span>{children}</span>
      <span className="group relative inline-flex h-5 w-5 items-center justify-center rounded-full border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] text-[11px] font-bold text-[var(--adm-text-muted)]">
        ؟
        <span className="pointer-events-none absolute right-1/2 top-7 z-50 hidden w-64 translate-x-1/2 rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)] p-3 text-right text-xs font-normal leading-6 text-[var(--adm-text)] shadow-[0_20px_60px_var(--adm-shadow)] group-hover:block">
          {help}
        </span>
      </span>
    </span>
  );
}

function ProductField({ name, label, children, ...props }) {
  return (
    <AdminField label={<HelpLabel help={FIELD_HELP[name]}>{label}</HelpLabel>} {...props}>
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
function TabButton({ active, children, ...props }) {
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
      {children}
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

  const [draftMedia, setDraftMedia] = useState({ type: "image", url: "", alt: "" });
  const [editingMediaIndex, setEditingMediaIndex] = useState(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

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
      setDraftMedia({ type: "image", url: "", alt: "" });
      setEditingMediaIndex(null);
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
          shortDescription: p?.shortDescription || "",
          overviewHtml: p?.overviewHtml || "",
          categoryId: p?.categoryId?._id || p?.categoryId || "",
          tags: parseTags(p?.tags || []),
          tagInput: "",
          status: p?.status || "DRAFT",
          visible: typeof p?.visible === "boolean" ? p.visible : isActiveStatus(p?.status),
          price: p?.price ?? "",
          currency: normalizeCurrencyCode(p?.currency),
          compareAt: p?.compareAt ?? "",
          cost: p?.cost ?? "",
          inventoryManage: invManage,
          inventoryQty: invQty,
          stockStatus: p?.stockStatus || "IN_STOCK",
          lowStockThreshold: p?.lowStockThreshold ?? "",
          allowBackorder: !!p?.allowBackorder,
          seoTitle: p?.seo?.title || "",
          seoDescription: p?.seo?.description || "",
          seoCanonicalUrl: p?.seo?.canonicalUrl || "",
          media: normalizedMedia,
        }));

        setDraftMedia({ type: "image", url: "", alt: "" });
        setEditingMediaIndex(null);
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

    if (isActive && !String(form.shortDescription).trim()) {
      e.shortDescription = "برای فعال‌سازی محصول، توضیح کوتاه الزامی است";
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

    const media = Array.isArray(form.media) ? form.media : [];
    if (isActive && !media.length) {
      e.media = "برای فعال‌سازی محصول، حداقل یک رسانه لازم است";
    }

    if (media.length) {
      const primaryCount = media.filter((i) => i?.isPrimary).length;
      if (primaryCount !== 1) e.media = "باید دقیقاً یک رسانه اصلی داشته باشید";
      for (let idx = 0; idx < media.length; idx++) {
        const it = media[idx];
        if (!String(it?.url || it?.key || "").trim()) {
          e.media = "برای هر رسانه، آدرس یا key الزامی است";
          break;
        }
        if ((getMediaType(it) === "image" || getMediaType(it) === "gif") && !String(it?.alt || "").trim()) {
          e.media = "برای هر تصویر، متن جایگزین الزامی است";
          break;
        }
      }
    }

    for (const key of ["compareAt", "cost", "inventoryQty", "lowStockThreshold"]) {
      const v = form[key];
      if (!hasValue(v)) continue;
      if (!validateNonNegativeInteger(v)) e[key] = "باید عدد صحیح و بزرگ‌تر یا مساوی صفر باشد";
    }

    if (hasValue(form.compareAt) && hasValue(form.price) && Number(form.compareAt) < Number(form.price)) {
      e.compareAt = "قیمت قبل از تخفیف باید از قیمت فروش بیشتر یا برابر باشد";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const buildPayload = () => {
    const isActive = isActiveStatus(form.status);
    const mediaPayload = (Array.isArray(form.media) ? form.media : []).map(mediaToPayload).filter((item) => item.url || item.key);

    const payload = {
      status: form.status,
      visible: isActive ? !!form.visible : false,
      tags: parseTags([...form.tags, form.tagInput]),
      overviewHtml: String(form.overviewHtml || ""),
      media: mediaPayload,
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
    const shortDescription = String(form.shortDescription || "").trim();
    const categoryId = String(form.categoryId || "").trim();
    const currency = normalizeCurrencyCode(form.currency);

    if (isActive || title) payload.title = title;
    if (isActive || slug) payload.slug = slug;
    if (isActive || shortDescription) payload.shortDescription = shortDescription;
    if (isActive || categoryId) payload.categoryId = categoryId;
    if (hasValue(form.price)) payload.price = Number(stripNumberSeparators(form.price));
    if (currency) payload.currency = currency;
    if (hasValue(form.compareAt)) payload.compareAt = Number(stripNumberSeparators(form.compareAt));
    if (hasValue(form.cost)) payload.cost = Number(stripNumberSeparators(form.cost));
    if (hasValue(form.lowStockThreshold)) payload.lowStockThreshold = Number(stripNumberSeparators(form.lowStockThreshold));

    const seo = {
      title: String(form.seoTitle || "").trim(),
      description: String(form.seoDescription || "").trim(),
      canonicalUrl: String(form.seoCanonicalUrl || "").trim(),
    };
    if (seo.title || seo.description || seo.canonicalUrl) payload.seo = seo;

    return payload;
  };

  const onSubmit = async () => {
    if (!validate()) {
      toast.error("لطفاً فیلدهای اجباری را کامل کنید");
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

  const handleMediaFileUpload = async (event, kind = "image") => {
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
        alt: draftMedia.alt || form.title || nameWithoutExt,
        kind: isVideo ? "video" : "image",
        onProgress: setUploadProgress,
      });

      const publicUrl = media?.publicUrl || media?.url;
      if (!publicUrl) throw new Error("آدرس عمومی فایل دریافت نشد");

      setDraftMedia({
        type: isVideo ? "video" : "image",
        key: media?.key,
        url: publicUrl,
        alt: draftMedia.alt || form.title || media?.alt || media?.title || nameWithoutExt,
      });
      toast.success("رسانه در کتابخانه آپلود شد؛ حالا می‌توانید آن را به گالری اضافه کنید");
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || err?.message || "آپلود رسانه ناموفق بود");
    } finally {
      setUploadingMedia(false);
    }
  };

  const handlePickMedia = (media) => {
    const url = String(media?.url || media?.publicUrl || "").trim();
    const key = media?.key ? String(media.key).trim() : undefined;
    if (!url && !key) return;
    setDraftMedia({
      type: getMediaType(media),
      key,
      url,
      alt: media?.alt || media?.title || media?.originalName || form.title || "رسانه محصول",
    });
    toast.success("رسانه از کتابخانه انتخاب شد");
  };

  const addOrUpdateMedia = () => {
    const url = String(draftMedia.url || "").trim();
    const key = String(draftMedia.key || "").trim();
    const alt = String(draftMedia.alt || "").trim();
    const type = getMediaType(draftMedia);

    if (!url && !key) {
      toast.error("آدرس یا key رسانه الزامی است");
      return;
    }
    if ((type === "image" || type === "gif") && !alt) {
      toast.error("متن جایگزین تصویر الزامی است");
      return;
    }

    setForm((prev) => {
      const media = Array.isArray(prev.media) ? [...prev.media] : [];
      const nextItem = {
        ...draftMedia,
        type,
        url,
        key: key || undefined,
        alt,
        order: editingMediaIndex !== null ? (media[editingMediaIndex]?.order ?? editingMediaIndex) : media.length,
      };

      if (editingMediaIndex !== null && editingMediaIndex >= 0) {
        media[editingMediaIndex] = { ...media[editingMediaIndex], ...nextItem };
      } else {
        media.push({ ...nextItem, isPrimary: media.length === 0 });
      }

      const primaryCount = media.filter((item) => item.isPrimary).length;
      if (primaryCount === 0 && media.length) media[0].isPrimary = true;
      if (primaryCount > 1) {
        let seen = false;
        for (const item of media) {
          if (item.isPrimary && !seen) seen = true;
          else item.isPrimary = false;
        }
      }

      return { ...prev, media: media.map((item, index) => ({ ...item, order: index })) };
    });

    setDraftMedia({ type: "image", url: "", alt: "" });
    setEditingMediaIndex(null);
    setErrors((prev) => ({ ...prev, media: undefined }));
  };

  const startEditMedia = (idx) => {
    const item = form.media?.[idx];
    if (!item) return;
    setEditingMediaIndex(idx);
    setDraftMedia({ ...item, type: getMediaType(item), url: item.url || "", alt: item.alt || "" });
  };

  const cancelEditMedia = () => {
    setEditingMediaIndex(null);
    setDraftMedia({ type: "image", url: "", alt: "" });
  };

  const setPrimaryMedia = (idx) => {
    setForm((prev) => ({
      ...prev,
      media: prev.media.map((item, i) => ({ ...item, isPrimary: i === idx })),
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
          <TabButton key={t.id} active={activeTab === t.id} onClick={() => setActiveTab(t.id)}>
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
          ? "برای محصول فعال، فیلدهای ستاره‌دار الزامی هستند."
          : "پیش‌نویس و آرشیو می‌توانند ناقص ذخیره شوند و در سایت نمایش داده نمی‌شوند."}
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
                  placeholder="مثلاً: گوشی سامسونگ A55"
                />
              </ProductField>

              <ProductField name="slug" label="اسلاگ" required={isActiveProduct} error={errors.slug}>
                <AdminInput
                  value={form.slug}
                  onChange={(e) => setField("slug", sanitizeSlugInput(e.target.value))}
                  placeholder="مثلاً: samsung-a55"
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
                  placeholder="مثلاً: گوشی، سامسونگ، 5g"
                />
              </ProductField>
            </div>
          ) : null}

          {activeTab === "pricing" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ProductField name="price" label={`قیمت فروش (${selectedCurrencyLabel})`} required={isActiveProduct} error={errors.price}>
                <AdminInput
                  inputMode="numeric"
                  value={formatNumberInput(form.price)}
                  onChange={(e) => setField("price", toIntOrEmpty(e.target.value))}
                  placeholder="مثلاً: 12,000,000"
                  dir="ltr"
                  className="text-left"
                />
              </ProductField>

              <ProductField name="currency" label="واحد پول" required={isActiveProduct} error={errors.currency || currencyError}>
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

              <ProductField name="compareAt" label={`قیمت قبل از تخفیف (${selectedCurrencyLabel})`} error={errors.compareAt}>
                <AdminInput
                  inputMode="numeric"
                  value={formatNumberInput(form.compareAt)}
                  onChange={(e) => setField("compareAt", toIntOrEmpty(e.target.value))}
                  placeholder="مثلاً: 15,000,000"
                  dir="ltr"
                  className="text-left"
                />
              </ProductField>

              <ProductField name="cost" label={`قیمت خریداری‌شده (${selectedCurrencyLabel})`} error={errors.cost}>
                <AdminInput
                  inputMode="numeric"
                  value={formatNumberInput(form.cost)}
                  onChange={(e) => setField("cost", toIntOrEmpty(e.target.value))}
                  placeholder="مثلاً: 9,000,000"
                  dir="ltr"
                  className="text-left"
                />
              </ProductField>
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
                  placeholder="مثلاً: 10"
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
                  placeholder="مثلاً: 3"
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
              {!isActiveProduct ? (
                <div className="mb-4 rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] px-4 py-3 text-xs leading-6 text-[var(--adm-text-muted)]">
                  رسانه برای پیش‌نویس اختیاری است؛ اما برای فعال‌سازی محصول باید حداقل یک رسانه و دقیقاً یک رسانه اصلی داشته باشید.
                </div>
              ) : null}
              <ProductMediaEditor
                media={form.media}
                draftMedia={draftMedia}
                editingMediaIndex={editingMediaIndex}
                uploadingMedia={uploadingMedia}
                uploadProgress={uploadProgress}
                error={errors.media}
                onUploadFile={handleMediaFileUpload}
                onPickFromLibrary={() => setMediaPickerOpen(true)}
                onChangeDraft={(next) => setDraftMedia((prev) => ({ ...prev, ...next }))}
                onCancelEdit={cancelEditMedia}
                onAddOrUpdate={addOrUpdateMedia}
                onSetPrimary={setPrimaryMedia}
                onStartEdit={startEditMedia}
                onRemove={removeMedia}
              />
            </>
          ) : null}

          {activeTab === "seo" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ProductField name="seoTitle" label="SEO Title" className="md:col-span-2">
                <AdminInput value={form.seoTitle} onChange={(e) => setField("seoTitle", e.target.value)} placeholder="عنوان سئو" />
              </ProductField>

              <ProductField name="seoDescription" label="SEO Description" className="md:col-span-2">
                <AdminTextarea value={form.seoDescription} onChange={(e) => setField("seoDescription", e.target.value)} placeholder="توضیحات سئو" />
              </ProductField>

              <ProductField name="seoCanonicalUrl" label="Canonical URL" className="md:col-span-2">
                <AdminInput value={form.seoCanonicalUrl} onChange={(e) => setField("seoCanonicalUrl", e.target.value)} placeholder="https://..." />
              </ProductField>
            </div>
          ) : null}
        </div>
      ) : null}

      <MediaPickerModal
        open={mediaPickerOpen}
        onClose={() => setMediaPickerOpen(false)}
        usage="products"
        kind=""
        title="انتخاب رسانه محصول"
        description="از تصاویر و ویدئوهای موجود در کتابخانه رسانه برای گالری محصول استفاده کن."
        onSelect={handlePickMedia}
      />
    </AdminModal>
  );
}
