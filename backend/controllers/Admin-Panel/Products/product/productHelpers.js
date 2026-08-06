//? 🔵 Required Modules
const mongoose = require("mongoose");
const { Product } = require("../../../../models/productModel");
const CurrencyCatalog = require("../../../../models/currencyCatalogModel");
const CategoryModel = require("../../../../models/categoryModel");
const { buildPublicUrl } = require("../../../../utils/cloudSpace");
const sanitizeHtml = require("sanitize-html");

//* 🟢 Create Required Fields
const REQUIRED = {
  create: {
    title: "عنوان محصول الزامی است",
    slug: "اسلاگ (slug) محصول الزامی است",
    categoryId: "شناسه دسته‌بندی الزامی است",
    price: "قیمت محصول الزامی است",
    currency: "واحد پول محصول الزامی است",
  },
};


const ALLOWED_UPDATE_FIELDS = new Set([
  "title",
  "slug",
  "overviewHtml",
  "specifications",
  "expertReview",
  "categoryId",
  "brandId",
  "tags",
  "status",
  "visible",
  "price",
  "currency",
  "compareAt",
  "cost",
  "discount",
  "inventory",
  "stockStatus",
  "lowStockThreshold",
  "publishAt",
  "allowBackorder",
  "restockNotifyEnabled",
  "hasVariants",
  "options",
  "variants",
  "media",
  "doubleTitleImage",
  "titleImage",
  "images",
  "videos",
  "attributes",
  "techSpecs",
  "faqs",
  "seo",
  "shipping",
  "warranty",
  "returnPolicy",
  "handlingTime",
  "related",
  "breadcrumbsCache",
]);

//* 🟢 validateRequired Utility
const validateRequired = (schema, payload) => {
  for (const [field, message] of Object.entries(schema)) {
    const v = payload?.[field];
    if (
      v === undefined ||
      v === null ||
      (typeof v === "string" && !v.trim())
    ) {
      return message;
    }
  }
  return null;
};

//* 🟢 validateAndNormalizeSlug Utility
const validateAndNormalizeSlug = async (slug, currentId = null) => {
  if (typeof slug === "undefined" || slug === null) {
    throw new Error("اسلاگ (slug) محصول الزامی است");
  }

  const cleaned = String(slug).trim().toLowerCase();
  const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

  if (!cleaned) {
    throw new Error("اسلاگ (slug) محصول الزامی است");
  }
  if (!slugRegex.test(cleaned)) {
    if (cleaned.endsWith("-")) {
      throw new Error("اسلاگ محصول نباید با خط تیره تمام شود");
    }
    if (cleaned.startsWith("-")) {
      throw new Error("اسلاگ محصول نباید با خط تیره شروع شود");
    }
    throw new Error("اسلاگ نامعتبر است (فقط حروف انگلیسی، ارقام و خط تیره بین کلمات)");
  }

  const exists = await Product.exists({
    slug: cleaned,
    ...(currentId ? { _id: { $ne: currentId } } : {}),
  });

  if (exists) {
    const err = new Error("slug تکراری است");
    err.code = 409;
    err.statusCode = 409;
    throw err;
  }

  return cleaned;
};

//* 🟢 validateCategoryId Utility
const validateCategoryId = async (categoryId) => {
  if (!categoryId) {
    const err = new Error("شناسه دسته‌بندی الزامی است");
    err.code = 400;
    throw err;
  }

  if (!mongoose.Types.ObjectId.isValid(categoryId)) {
    const err = new Error("شناسه دسته‌بندی نامعتبر است");
    err.code = 400;
    throw err;
  }

  const exists = await CategoryModel.exists({ _id: categoryId });
  if (!exists) {
    const err = new Error("دسته‌بندی یافت نشد");
    err.code = 400;
    throw err;
  }

  return categoryId;
};

//* 🟢 parseIntegerField Utility
const parseIntegerField = (
  value,
  label,
  { required = false, min = 0 } = {}
) => {
  if (value === undefined) {
    if (required) {
      const err = new Error(`${label} الزامی است`);
      err.statusCode = 400;
      throw err;
    }
    return undefined;
  }

  if (value === null || value === "") {
    if (required) {
      const err = new Error(`${label} الزامی است`);
      err.statusCode = 400;
      throw err;
    }
    return null;
  }

  const num = Number(value);
  if (!Number.isInteger(num)) {
    const err = new Error(`${label} باید عدد صحیح باشد`);
      err.statusCode = 400;
      throw err;
  }
  if (num < min) {
    const err = new Error(`${label} نباید کمتر از ${min} باشد`);
      err.statusCode = 400;
      throw err;
  }
  return num;
};

//* 🟢 validateCurrency Utility
const ALLOWED_CURRENCIES_FALLBACK = new Set(["TOMAN", "RIAL", "DOLLAR", "EURO", "IRT", "IRR", "USD", "EUR"]);

const PRODUCT_HTML_SANITIZE_OPTIONS = {
  allowedTags: [
    "b",
    "i",
    "em",
    "strong",
    "u",
    "s",
    "br",
    "p",
    "div",
    "span",
    "ul",
    "ol",
    "li",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "blockquote",
    "code",
    "pre",
    "hr",
    "table",
    "thead",
    "tbody",
    "tr",
    "th",
    "td",
    "a",
    "img",
    "mark",
    "small",
    "sub",
    "sup",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel", "title"],
    img: ["src", "alt", "title", "width", "height"],
    span: ["style"],
    p: ["style"],
    div: ["style"],
    table: ["style"],
    th: ["colspan", "rowspan", "style"],
    td: ["colspan", "rowspan", "style"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowProtocolRelative: false,
  transformTags: {
    a: (tagName, attribs) => {
      const out = { ...attribs };
      if (out.target === "_blank") {
        out.rel = "noopener noreferrer nofollow";
      } else if (out.rel) {
        const rel = String(out.rel).toLowerCase();
        if (!rel.includes("noopener")) out.rel = `${out.rel} noopener`.trim();
        if (!rel.includes("noreferrer")) out.rel = `${out.rel} noreferrer`.trim();
      }
      return { tagName, attribs: out };
    },
    img: (tagName, attribs) => {
      const out = { ...attribs };
      if (!out.alt) out.alt = "";
      return { tagName, attribs: out };
    },
  },
  allowedStyles: {
    "*": {
      color: [/^#([0-9a-f]{3}){1,2}$/i],
      "background-color": [/^#([0-9a-f]{3}){1,2}$/i],
      "text-align": [/^left$/, /^right$/, /^center$/, /^justify$/],
      "font-weight": [/^normal$/, /^bold$/, /^bolder$/, /^lighter$/, /^[1-9]00$/],
      "text-decoration": [/^none$/, /^underline$/, /^line-through$/],
      "font-style": [/^normal$/, /^italic$/],
    },
  },
};

const sanitizeProductOverviewHtml = (html) => {
  if (typeof html !== "string" || !html.trim()) return "";
  return sanitizeHtml(html, PRODUCT_HTML_SANITIZE_OPTIONS);
};

const EMPTY_TIPTAP_DOCUMENT = Object.freeze({ type: "doc", content: [] });
const TIPTAP_NODE_TYPES = new Set([
  "doc", "paragraph", "text", "heading", "bulletList", "orderedList",
  "listItem", "blockquote", "codeBlock", "hardBreak", "horizontalRule",
  "image", "table", "tableRow", "tableHeader", "tableCell",
]);
const TIPTAP_MARK_TYPES = new Set([
  "bold", "italic", "underline", "strike", "code", "link", "textStyle", "highlight",
]);
const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const TEXT_ALIGNMENTS = new Set(["left", "right", "center", "justify"]);

const safeRichTextUrl = (value, { image = false } = {}) => {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    const parsed = new URL(raw);
    const protocols = image ? new Set(["http:", "https:"]) : new Set(["http:", "https:", "mailto:"]);
    return protocols.has(parsed.protocol) ? parsed.toString() : "";
  } catch {
    return "";
  }
};

const normalizeTiptapMark = (mark) => {
  if (!mark || typeof mark !== "object" || !TIPTAP_MARK_TYPES.has(mark.type)) return null;
  const out = { type: mark.type };
  if (mark.type === "link") {
    const href = safeRichTextUrl(mark?.attrs?.href);
    if (!href) return null;
    out.attrs = {
      href,
      target: mark?.attrs?.target === "_blank" ? "_blank" : null,
      rel: "noopener noreferrer nofollow",
    };
  }
  if (mark.type === "textStyle") {
    const color = String(mark?.attrs?.color || "").trim();
    if (HEX_COLOR.test(color)) out.attrs = { color };
  }
  if (mark.type === "highlight") {
    const color = String(mark?.attrs?.color || "").trim();
    if (HEX_COLOR.test(color)) out.attrs = { color };
  }
  return out;
};

const normalizeExpertReview = (review) => {
  const source = review?.content?.type === "doc" ? review.content : review;
  if (source === null || source === undefined || source === "") {
    return { content: { ...EMPTY_TIPTAP_DOCUMENT }, plainText: "", schemaVersion: 1 };
  }
  if (!source || typeof source !== "object" || source.type !== "doc") {
    const err = new Error("ساختار بررسی تخصصی نامعتبر است");
    err.statusCode = 400;
    throw err;
  }

  let nodeCount = 0;
  let characterCount = 0;
  const plainParts = [];

  const walk = (node, depth = 0) => {
    nodeCount += 1;
    if (depth > 24 || nodeCount > 5000) {
      const err = new Error("حجم یا عمق بررسی تخصصی بیشتر از حد مجاز است");
      err.statusCode = 400;
      throw err;
    }
    if (!node || typeof node !== "object" || !TIPTAP_NODE_TYPES.has(node.type)) {
      const err = new Error("بررسی تخصصی شامل المان غیرمجاز است");
      err.statusCode = 400;
      throw err;
    }

    const out = { type: node.type };
    if (node.type === "text") {
      const value = String(node.text || "");
      characterCount += value.length;
      if (characterCount > 120000) {
        const err = new Error("متن بررسی تخصصی بیشتر از حد مجاز است");
        err.statusCode = 400;
        throw err;
      }
      out.text = value;
      plainParts.push(value);
      if (Array.isArray(node.marks)) {
        const marks = node.marks.map(normalizeTiptapMark).filter(Boolean);
        if (marks.length) out.marks = marks;
      }
      return out;
    }

    if (node.type === "heading") {
      const level = Number(node?.attrs?.level);
      out.attrs = { level: Number.isInteger(level) && level >= 1 && level <= 6 ? level : 2 };
    }
    if (["paragraph", "heading"].includes(node.type)) {
      const textAlign = String(node?.attrs?.textAlign || "");
      out.attrs = { ...(out.attrs || {}), textAlign: TEXT_ALIGNMENTS.has(textAlign) ? textAlign : null };
    }
    if (node.type === "orderedList") {
      const start = Number(node?.attrs?.start);
      out.attrs = { start: Number.isInteger(start) && start > 0 ? start : 1 };
    }
    if (["tableCell", "tableHeader"].includes(node.type)) {
      const colspan = Number(node?.attrs?.colspan);
      const rowspan = Number(node?.attrs?.rowspan);
      out.attrs = {
        colspan: Number.isInteger(colspan) && colspan > 0 && colspan <= 20 ? colspan : 1,
        rowspan: Number.isInteger(rowspan) && rowspan > 0 && rowspan <= 100 ? rowspan : 1,
      };
    }
    if (node.type === "image") {
      const src = safeRichTextUrl(node?.attrs?.src, { image: true });
      if (!src) {
        const err = new Error("آدرس تصویر داخل بررسی تخصصی نامعتبر است");
        err.statusCode = 400;
        throw err;
      }
      out.attrs = {
        src,
        alt: String(node?.attrs?.alt || "").trim().slice(0, 160),
        title: String(node?.attrs?.title || "").trim().slice(0, 160),
      };
    }

    if (Array.isArray(node.content)) {
      out.content = node.content.map((child) => walk(child, depth + 1));
    }
    if (["paragraph", "heading", "listItem", "blockquote", "codeBlock", "tableRow"].includes(node.type)) {
      plainParts.push("\n");
    }
    return out;
  };

  const content = walk(source);
  const plainText = plainParts.join("").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return { content, plainText, schemaVersion: 1 };
};

const normalizeSpecifications = (specifications) => {
  if (specifications === null) return [];
  if (!Array.isArray(specifications)) return undefined;
  if (specifications.length > 200) {
    const err = new Error("حداکثر ۲۰۰ مشخصه برای هر محصول مجاز است");
    err.statusCode = 400;
    throw err;
  }

  return specifications.map((item, index) => {
    if (!item || typeof item !== "object") {
      const err = new Error(`مشخصه ردیف ${index + 1} نامعتبر است`);
      err.statusCode = 400;
      throw err;
    }
    const label = String(item.label || "").trim();
    const valueType = item.valueType === "boolean" ? "boolean" : "text";
    const textValue = valueType === "text" ? String(item.textValue ?? item.value ?? "").trim() : "";
    if (!label) {
      const err = new Error(`نام ویژگی در ردیف ${index + 1} الزامی است`);
      err.statusCode = 400;
      throw err;
    }
    if (label.length > 120 || textValue.length > 500) {
      const err = new Error(`طول متن مشخصه ردیف ${index + 1} بیشتر از حد مجاز است`);
      err.statusCode = 400;
      throw err;
    }
    if (valueType === "text" && !textValue) {
      const err = new Error(`مقدار ویژگی در ردیف ${index + 1} الزامی است`);
      err.statusCode = 400;
      throw err;
    }
    return {
      label,
      valueType,
      textValue,
      booleanValue: valueType === "boolean" ? (item.booleanValue === true || item.booleanValue === "true") : false,
      order: index,
    };
  });
};

const validateCurrency = async (currency) => {
  if (typeof currency !== "string") {
    const err = new Error("واحد پول نامعتبر است");
      err.statusCode = 400;
      throw err;
  }
  const cleaned = currency.trim().toUpperCase();
  if (!cleaned) {
    const err = new Error("واحد پول نامعتبر است");
      err.statusCode = 400;
      throw err;
  }


  const hasCatalog = await CurrencyCatalog.exists({});
  if (hasCatalog) {
    const ok = await CurrencyCatalog.exists({ code: cleaned, isActive: true });
    if (!ok) {
      const err = new Error("واحد پول نامعتبر است");
      err.statusCode = 400;
      throw err;
    }
    return cleaned;
  }


  if (!ALLOWED_CURRENCIES_FALLBACK.has(cleaned)) {
    const err = new Error("واحد پول نامعتبر است");
      err.statusCode = 400;
      throw err;
  }
  return cleaned;
};


//* 🟢 normalizeTags Utility
const normalizeTags = (tags) => {
  if (tags === undefined) return undefined;
  if (Array.isArray(tags)) {
    return tags
      .map((t) => String(t).trim().toLowerCase())
      .filter(Boolean);
  }
  if (typeof tags === "string") {
    return tags
      .split(/[،,]/)
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
  }
  return [];
};

//* 🟢 normalizeDiscount Utility
const normalizeDiscount = (discount) => {
  if (discount === undefined) return undefined;

  if (!discount || typeof discount !== "object" || discount.isActive !== true) {
    return { isActive: false, type: "DISCOUNT", mode: "PRICE", value: null, finalPrice: null, percent: null };
  }

  const type = validateEnumIfProvided(discount.type || "DISCOUNT", "نوع تخفیف", ["DISCOUNT", "SPECIAL"]) || "DISCOUNT";
  const mode = validateEnumIfProvided(discount.mode || "PRICE", "حالت تخفیف", ["PRICE", "PERCENT"]) || "PRICE";

  const rawValue = Number(discount.value);
  const rawFinalPrice = Number(discount.finalPrice);
  const rawPercent = Number(discount.percent);

  if (!Number.isFinite(rawValue) || rawValue < 0) {
    const err = new Error("مقدار تخفیف نامعتبر است");
    err.statusCode = 400;
    throw err;
  }

  if (!Number.isFinite(rawFinalPrice) || !Number.isInteger(rawFinalPrice) || rawFinalPrice < 0) {
    const err = new Error("قیمت بعد از تخفیف نامعتبر است");
    err.statusCode = 400;
    throw err;
  }

  if (!Number.isFinite(rawPercent) || rawPercent < 0 || rawPercent > 100) {
    const err = new Error("درصد تخفیف باید بین ۰ تا ۱۰۰ باشد");
    err.statusCode = 400;
    throw err;
  }

  return {
    isActive: true,
    type,
    mode,
    value: mode === "PERCENT" ? Number(rawValue.toFixed(1)) : Math.trunc(rawValue),
    finalPrice: Math.trunc(rawFinalPrice),
    percent: Number(rawPercent.toFixed(1)),
  };
};

//* 🟢 normalizeInventory Utility
const normalizeInventory = (inventory) => {
  if (!inventory || typeof inventory !== "object") return undefined;

  const result = {};

  if (typeof inventory.manage === "boolean") {
    result.manage = inventory.manage;
  }

  if (inventory.qty !== undefined) {
    result.qty = parseIntegerField(inventory.qty, "موجودی", {
      required: false,
      min: 0,
    });
  }

  return result;
};

//* 🟢 normalizeImages Utility
const normalizeImages = (images, { required = false } = {}) => {
  if (images === undefined || images === null) {
    if (required) {
      const err = new Error("حداقل یک تصویر برای محصول الزامی است");
      err.statusCode = 400;
      throw err;
    }
    return undefined;
  }
  if (!Array.isArray(images)) {
    const err = new Error("ساختار تصاویر نامعتبر است");
      err.statusCode = 400;
      throw err;
  }

  if (images.length === 0) {
    if (required) {
      const err = new Error("حداقل یک تصویر برای محصول الزامی است");
      err.statusCode = 400;
      throw err;
    }
    return [];
  }

  const mapped = images.map((img) => {
    if (!img || typeof img !== "object") {
      const err = new Error("ساختار هر تصویر باید شیء باشد");
      err.statusCode = 400;
      throw err;
    }
    const url = img.url && String(img.url).trim();
    const alt = img.alt && String(img.alt).trim();
    if (!url || !alt) {
      const err = new Error("هر تصویر باید فیلدهای url و alt داشته باشد");
      err.statusCode = 400;
      throw err;
    }
    return {
      url,
      alt,
      isPrimary: !!img.isPrimary,
      variants: img.variants || undefined,
    };
  });

  const primaryCount = mapped.filter((i) => i.isPrimary === true).length;
  if (primaryCount !== 1) {
    const err = new Error("باید دقیقاً یک تصویر اصلی داشته باشد");
      err.statusCode = 400;
      throw err;
  }


  return mapped;
};

//* 🟢 normalizeMedia Utility
const normalizeMedia = (media, { required = false, isActive = false } = {}) => {
  if (media === undefined) return undefined;
  if (media === null) {
    if (required) {
      const err = new Error("حداقل یک رسانه برای محصول الزامی است");
      err.statusCode = 400;
      throw err;
    }
    return [];
  }
  if (!Array.isArray(media)) {
    const err = new Error("ساختار media نامعتبر است");
      err.statusCode = 400;
      throw err;
  }
  if (media.length === 0) {
    if (required) {
      const err = new Error("حداقل یک رسانه برای محصول الزامی است");
      err.statusCode = 400;
      throw err;
    }
    return [];
  }

  const allowedTypes = new Set(["image", "video", "gif", "embed"]);

  const mapped = media.map((m, idx) => {
    if (!m || typeof m !== "object") {
      const err = new Error("ساختار هر رسانه باید شیء باشد");
      err.statusCode = 400;
      throw err;
    }
    const typeRaw = m.type ?? m.mediaType;
    const type = String(typeRaw || "").trim().toLowerCase();
    if (!allowedTypes.has(type)) {
      const err = new Error("نوع رسانه نامعتبر است");
      err.statusCode = 400;
      throw err;
    }

    const key = m.key ? String(m.key).trim().replace(/^\/+/, "") : undefined;
    const url = m.url ? String(m.url).trim() : undefined;


    if (type === "embed" && !url) {
      const err = new Error("برای embed، فیلد url الزامی است");
      err.statusCode = 400;
      throw err;
    }


    if (type !== "embed" && !key && !url) {
      const err = new Error("برای رسانه، یکی از key یا url لازم است");
      err.statusCode = 400;
      throw err;
    }

    const posterKey = m.posterKey ? String(m.posterKey).trim().replace(/^\/+/, "") : undefined;
    const posterUrl = m.posterUrl ? String(m.posterUrl).trim() : (m.poster ? String(m.poster).trim() : undefined);

    const alt = m.alt ? String(m.alt).trim() : undefined;

    const order =
      m.order === undefined || m.order === null || m.order === ""
        ? idx
        : parseIntegerField(m.order, "order", { required: false, min: 0 });

    return {
      type,
      key,
      url,
      posterKey,
      posterUrl,
      alt,
      isPrimary: !!m.isPrimary,
      order,
    };
  });

  if (isActive) {
    for (const it of mapped) {
      if ((it.type === "image" || it.type === "gif") && !it.alt) {
        const err = new Error("برای تصویر/گیف، فیلد alt الزامی است");
      err.statusCode = 400;
      throw err;
      }
    }
  }


  mapped.sort((a, b) => (a.order || 0) - (b.order || 0));
  return mapped;
};

const normalizeSingleProductMedia = (item, label = "رسانه") => {
  if (!item || typeof item !== "object") return undefined;
  const normalized = normalizeMedia([item], { required: false, isActive: false })?.[0];
  if (!normalized) return undefined;
  if (!["image", "gif"].includes(normalized.type)) {
    const err = new Error(`${label} باید تصویر باشد`);
    err.statusCode = 400;
    throw err;
  }
  return {
    type: normalized.type,
    key: normalized.key,
    url: normalized.url,
    alt: normalized.alt,
    order: 0,
  };
};

const normalizeTitleImage = (titleImage, { isActive = false, doubleTitleImage = false, fallbackMedia = [] } = {}) => {
  const fallback = Array.isArray(fallbackMedia)
    ? fallbackMedia.find((item) => item && ["image", "gif"].includes(String(item.type || "").toLowerCase()) && (item.isPrimary || item.key || item.url))
    : null;

  const mainInput = titleImage?.main || titleImage?.primary || titleImage?.first || fallback || undefined;
  const secondInput = titleImage?.second || titleImage?.secondary || undefined;

  const main = normalizeSingleProductMedia(mainInput, "تصویر اصلی کارت محصول");
  const second = doubleTitleImage ? normalizeSingleProductMedia(secondInput, "تصویر دوم کارت محصول") : undefined;

  if (isActive && !main) {
    const err = new Error("برای محصول فعال، تصویر اصلی کارت محصول الزامی است");
    err.statusCode = 400;
    throw err;
  }

  if (isActive && doubleTitleImage && !second) {
    const err = new Error("وقتی تصویر دوم کارت محصول فعال است، تصویر دوم الزامی است");
    err.statusCode = 400;
    throw err;
  }

  if (!main && !second) return undefined;
  return { main, second };
};

const safeBuildPublicUrl = (key) => {
  try {
    return buildPublicUrl(key);
  } catch (_) {
    return undefined;
  }
};

const shapeSingleMediaForResponse = (m) => {
  if (!m) return undefined;
  const key = m.key ? String(m.key).trim() : undefined;
  const posterKey = m.posterKey ? String(m.posterKey).trim() : undefined;
  return {
    type: m.type,
    key,
    url: key ? safeBuildPublicUrl(key) : (m.url ? String(m.url).trim() : undefined),
    posterKey,
    posterUrl: posterKey ? safeBuildPublicUrl(posterKey) : (m.posterUrl ? String(m.posterUrl).trim() : undefined),
    alt: m.alt,
    order: m.order || 0,
  };
};

const shapeTitleImageForResponse = (titleImage = {}) => {
  const main = shapeSingleMediaForResponse(titleImage?.main);
  const second = shapeSingleMediaForResponse(titleImage?.second);
  if (!main && !second) return undefined;
  return { main, second };
};

const buildUnifiedMediaForResponse = (p) => {
  const srcMedia = Array.isArray(p.media) ? p.media : [];
  if (srcMedia.length > 0) {
    const mapped = srcMedia
      .map((m, idx) => {
        if (!m) return null;
        const key = m.key ? String(m.key).trim() : undefined;
        const posterKey = m.posterKey ? String(m.posterKey).trim() : undefined;

        const url = key ? safeBuildPublicUrl(key) : (m.url ? String(m.url).trim() : undefined);
        const posterUrl = posterKey ? safeBuildPublicUrl(posterKey) : (m.posterUrl ? String(m.posterUrl).trim() : undefined);

        return {
          type: m.type,
          key,
          url,
          posterKey,
          posterUrl,
          alt: m.alt,
          isPrimary: !!m.isPrimary,
          order: m.order ?? idx,
        };
      })
      .filter(Boolean)
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    const primary = mapped.find((x) => x.isPrimary) || mapped[0];
    return { media: mapped, primaryMediaUrl: primary?.url };
  }


  const images = Array.isArray(p.images) ? p.images : [];
  const videos = Array.isArray(p.videos) ? p.videos : [];
  const mappedImages = images.map((img, idx) => ({
    type: "image",
    key: undefined,
    url: img?.url,
    posterKey: undefined,
    posterUrl: img?.poster,
    alt: img?.alt,
    isPrimary: !!img?.isPrimary,
    order: idx,
  }));
  const mappedVideos = videos.map((v, idx) => ({
    type: "video",
    key: undefined,
    url: v?.url,
    posterKey: undefined,
    posterUrl: v?.poster,
    alt: v?.title,
    isPrimary: false,
    order: mappedImages.length + idx,
  }));

  const combined = [...mappedImages, ...mappedVideos].filter((x) => x && x.url);
  const primary = combined.find((x) => x.isPrimary) || combined[0];

  return { media: combined, primaryMediaUrl: primary?.url };
};

const shapeProductForResponse = (p) => {
  const base = p && typeof p.toObject === "function" ? p.toObject() : p;
  const { media, primaryMediaUrl } = buildUnifiedMediaForResponse(base || {});
  const shaped = {
    ...(base || {}),
    media,
    titleImage: shapeTitleImageForResponse(base?.titleImage) || base?.titleImage,
    primaryMediaUrl: shapeTitleImageForResponse(base?.titleImage)?.main?.url || primaryMediaUrl,
  };

  if (shaped.seo?.shareImage) {
    shaped.seo.shareImage = shapeSingleMediaForResponse(shaped.seo.shareImage);
  }

  shaped.overviewHtml = sanitizeProductOverviewHtml(shaped.overviewHtml);
  shaped.reviewExcerpt = String(shaped?.expertReview?.plainText || "").trim().slice(0, 240);
  delete shaped.shortDescription;

  return shaped;
};

//* 🟢 validateEnum Utility
const validateEnumIfProvided = (value, label, allowed) => {
  if (value === undefined || value === null || value === "") return undefined;
  if (!allowed.includes(value)) {
    const err = new Error(`${label} نامعتبر است`);
      err.statusCode = 400;
      throw err;
  }
  return value;
};

//* 🟢 validateOptionalObjectId Utility
const validateOptionalObjectId = (value, label) => {
  if (value === undefined || value === null || value === "") return undefined;
  if (!mongoose.Types.ObjectId.isValid(value)) {
    const err = new Error(`${label} نامعتبر است`);
      err.statusCode = 400;
      throw err;
  }
  return value;
};

//* 🟢 normalizeRelated Utility
const normalizeRelated = (related) => {
  if (!related || typeof related !== "object") return undefined;

  const result = {};

  if (Array.isArray(related.manualIds)) {
    result.manualIds = related.manualIds.map((id) =>
      validateOptionalObjectId(id, "شناسه محصول مرتبط")
    );
  }

  if (typeof related.matchByTags === "boolean") {
    result.matchByTags = related.matchByTags;
  }

  if (related.adminOnlySimilarTags !== undefined) {
    result.adminOnlySimilarTags = normalizeTags(related.adminOnlySimilarTags);
  }

  return result;
};

//* 🟢 normalizeTemplateOrCustom Utility
const normalizeTemplateOrCustom = (obj, label) => {
  if (!obj || typeof obj !== "object") return undefined;

  const result = {};

  if (obj.mode !== undefined) {
    result.mode = validateEnumIfProvided(obj.mode, `حالت ${label}`, [
      "TEMPLATE",
      "CUSTOM",
    ]);
  }

  if (obj.templateId !== undefined) {
    result.templateId = validateOptionalObjectId(
      obj.templateId,
      `templateId ${label}`
    );
  }

  if (obj.body !== undefined) {
    result.body = String(obj.body);
  }

  return result;
};

//* 🟢 normalizeTechSpecs Utility
const normalizeTechSpecs = (techSpecs) => {
  if (!Array.isArray(techSpecs)) return undefined;

  return techSpecs
    .map((section) => {
      if (!section || typeof section !== "object") return null;
      const title = section.title && String(section.title).trim();
      if (!title) return null;
      const items = Array.isArray(section.items) ? section.items : [];
      const mappedItems = items
        .map((it) => {
          if (!it || typeof it !== "object") return null;
          const k = it.k && String(it.k).trim();
          const v = it.v && String(it.v).trim();
          if (!k || !v) return null;
          return { k, v };
        })
        .filter(Boolean);

      return { title, items: mappedItems };
    })
    .filter(Boolean);
};

//* 🟢 normalizeFaqs Utility
const normalizeFaqs = (faqs) => {
  if (faqs === null) return [];
  if (!Array.isArray(faqs)) return undefined;

  return faqs
    .map((f) => {
      if (!f || typeof f !== "object") return null;
      const question = f.question && String(f.question).trim();
      const answerHtml =
        f.answerHtml === undefined || f.answerHtml === null
          ? ""
          : String(f.answerHtml);
      if (!question) return null;

      const out = {
        question,
        answerHtml,
        isActive: typeof f.isActive === "boolean" ? f.isActive : true,
        sortOrder:
          f.sortOrder === undefined || f.sortOrder === null || f.sortOrder === ""
            ? 0
            : parseIntegerField(f.sortOrder, "ترتیب FAQ", { required: false, min: 0 }),
      };
      return out;
    })
    .filter(Boolean)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
};

//* 🟢 normalizeAttributes Utility
const normalizeAttributes = (attributes) => {
  if (!Array.isArray(attributes)) return undefined;
  return attributes
    .map((attr) => {
      if (!attr || typeof attr !== "object") return null;
      const key = attr.key && String(attr.key).trim();
      const value = attr.value && String(attr.value).trim();
      if (!key || !value) return null;
      return {
        key,
        value,
        pinToHero: !!attr.pinToHero,
      };
    })
    .filter(Boolean);
};

//* 🟢 normalizeSeo Utility
const normalizeSeo = (seo) => {
  if (!seo || typeof seo !== "object") return undefined;

  const result = {};
  if (seo.title !== undefined) {
    result.title = String(seo.title).trim();
  }
  if (seo.description !== undefined) {
    result.description = String(seo.description).trim();
  }
  if (seo.canonicalUrl !== undefined) {
    result.canonicalUrl = String(seo.canonicalUrl).trim();
  }
  if (seo.shareImage !== undefined) {
    const share = normalizeSingleProductMedia(seo.shareImage, "تصویر اشتراک‌گذاری");
    if (share) result.shareImage = share;
  }
  return result;
};

//* 🟢 normalizeShipping Utility
const normalizeShipping = (shipping) => {
  if (!shipping || typeof shipping !== "object") return undefined;

  const result = {};
  if (shipping.weight !== undefined) {
    result.weight = parseIntegerField(shipping.weight, "وزن", {
      required: false,
      min: 0,
    });
  }

  if (shipping.dimensions && typeof shipping.dimensions === "object") {
    const d = {};
    if (shipping.dimensions.length !== undefined) {
      d.length = parseIntegerField(
        shipping.dimensions.length,
        "طول",
        { required: false, min: 0 }
      );
    }
    if (shipping.dimensions.width !== undefined) {
      d.width = parseIntegerField(
        shipping.dimensions.width,
        "عرض",
        { required: false, min: 0 }
      );
    }
    if (shipping.dimensions.height !== undefined) {
      d.height = parseIntegerField(
        shipping.dimensions.height,
        "ارتفاع",
        { required: false, min: 0 }
      );
    }
    result.dimensions = d;
  }

  return result;
};

//* 🟢 Option And Variant Utilities
const normalizeOptions = (options) => {
  if (!Array.isArray(options)) return undefined;
  return options
    .map((opt) => {
      if (!opt || typeof opt !== "object") return null;
      const name = opt.name && String(opt.name).trim();
      if (!name) return null;
      const values = Array.isArray(opt.values)
        ? opt.values.map((v) => String(v).trim()).filter(Boolean)
        : [];
      return { name, values };
    })
    .filter(Boolean);
};

const normalizeVariants = (variants) => {
  if (!Array.isArray(variants)) return undefined;

  return variants;
};

//* 🟢 Product Payload Utilities

module.exports = {
  REQUIRED,
  ALLOWED_UPDATE_FIELDS,
  validateRequired,
  validateAndNormalizeSlug,
  validateCategoryId,
  parseIntegerField,
  validateCurrency,
  normalizeTags,
  normalizeDiscount,
  normalizeInventory,
  normalizeImages,
  normalizeMedia,
  normalizeTitleImage,
  safeBuildPublicUrl,
  buildUnifiedMediaForResponse,
  shapeProductForResponse,
  sanitizeProductOverviewHtml,
  validateEnumIfProvided,
  validateOptionalObjectId,
  normalizeRelated,
  normalizeTemplateOrCustom,
  normalizeTechSpecs,
  normalizeFaqs,
  normalizeAttributes,
  normalizeSeo,
  normalizeShipping,
  normalizeOptions,
  normalizeVariants,
  normalizeSpecifications,
  normalizeExpertReview,
};
