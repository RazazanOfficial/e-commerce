//? 🔵 Required Modules
const MediaAsset = require("../../../models/mediaAssetModel");
const { Product } = require("../../../models/productModel");
const Category = require("../../../models/categoryModel");
const {
  generateObjectKey,
  buildPublicUrl,
  createPresignedPut,
  headObject,
  deleteObject,
  listObjects,
} = require("../../../utils/cloudSpace");


//* 🟢 Media Constants
const allowedMime = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

//* 🟢 Validation Utilities
function assertMime(mimeType) {
  if (!mimeType || typeof mimeType !== "string") {
    const err = new Error("mimeType is required");
    err.statusCode = 400;
    throw err;
  }
  const mt = mimeType.trim().toLowerCase();
  if (!allowedMime.has(mt)) {
    const err = new Error(`Unsupported mimeType: ${mimeType}`);
    err.statusCode = 400;
    throw err;
  }
  return mt;
}

function inferKind(mimeType) {
  const mt = String(mimeType || "").toLowerCase();
  if (mt === "image/gif") return "gif";
  if (mt.startsWith("image/")) return "image";
  if (mt.startsWith("video/")) return "video";
  return "other";
}

function normalizeUploadFolder(folder) {
  if (folder === undefined || folder === null || folder === "") return "";
  const cleaned = String(folder)
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, "");

  if (!cleaned) return "";
  const safeFolderRegex = /^[a-z0-9][a-z0-9/_-]*[a-z0-9]$|^[a-z0-9]$/;
  if (
    !safeFolderRegex.test(cleaned) ||
    cleaned.includes("..") ||
    cleaned.includes("\\") ||
    cleaned.includes("%2e")
  ) {
    const err = new Error("folder نامعتبر است");
    err.statusCode = 400;
    throw err;
  }

  return cleaned;
}

function composeUploadPrefix(basePrefix, folder) {
  const cleanBase = String(basePrefix || "").replace(/^\/+|\/+$/g, "");
  const cleanFolder = normalizeUploadFolder(folder);
  return [cleanBase, cleanFolder].filter(Boolean).join("/");
}


function getMediaPrefix() {
  return composeUploadPrefix(process.env.CLOUD_SPACE_KEY_PREFIX || "", "media");
}

function normalizeUsage(input) {
  const allowed = new Set(["categories", "products", "banners", "other"]);
  const list = Array.isArray(input)
    ? input
    : typeof input === "string"
      ? input.split(/[،,]/)
      : [];

  const out = [];
  for (const item of list) {
    let value = String(item || "").trim().toLowerCase();
    if (value === "general") value = "other";
    if (allowed.has(value) && !out.includes(value)) out.push(value);
  }
  return out.length ? out : ["other"];
}

function normalizeTags(input) {
  const list = Array.isArray(input)
    ? input
    : typeof input === "string"
      ? input.split(/[،,]/)
      : [];
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const value = String(item || "").trim();
    const key = value.toLowerCase();
    if (value && !seen.has(key)) {
      seen.add(key);
      out.push(value);
    }
  }
  return out;
}

function normalizeOptionalText(value) {
  const text = String(value || "").trim();
  return text || undefined;
}

function assertKeyLoose(key) {
  if (!key || typeof key !== "string" || !key.trim()) {
    const err = new Error("key is required");
    err.statusCode = 400;
    throw err;
  }

  const cleaned = key.trim().replace(/^\/+/, "");
  if (!cleaned) {
    const err = new Error("key is invalid");
    err.statusCode = 400;
    throw err;
  }


  if (cleaned.includes("..") || cleaned.includes("\\") || cleaned.includes("%2e")) {
    const err = new Error("key is invalid");
    err.statusCode = 400;
    throw err;
  }


  const prefix = String(process.env.CLOUD_SPACE_KEY_PREFIX || "").replace(/^\/+|\/+$/g, "");
  if (prefix && !cleaned.startsWith(prefix + "/")) {
    const err = new Error("key خارج از مسیر مجاز است");
    err.statusCode = 400;
    throw err;
  }

  return cleaned;
}

function assertKeyStrict(key) {
  const cleaned = assertKeyLoose(key);
  const base = cleaned.split("/").pop() || "";
  const ext = (base.split(".").pop() || "").toLowerCase();
  const allowedExt = new Set(["jpg", "jpeg", "png", "webp", "gif", "mp4", "webm", "mov"]);

  if (!base || !allowedExt.has(ext) || /[\x00-\x1f\x7f]/.test(base)) {
    const err = new Error("key نامعتبر است");
    err.statusCode = 400;
    throw err;
  }

  const mediaPrefix = getMediaPrefix();
  if (mediaPrefix && !cleaned.startsWith(mediaPrefix + "/")) {
    const err = new Error("key باید داخل مسیر media باشد");
    err.statusCode = 400;
    throw err;
  }

  return cleaned;
}


//* 🟢 Presign Upload Controller
const presignPut = async (req, res, next) => {
  try {
    const { mimeType, expiresInSec, fileName, originalName } = req.body || {};
    const mt = assertMime(mimeType);


    const expRaw = Number(expiresInSec);
    const exp = Number.isFinite(expRaw) ? Math.max(60, Math.min(3600, expRaw)) : 300;
    const uploadPrefix = getMediaPrefix();

    const key = generateObjectKey({
      mimeType: mt,
      prefix: uploadPrefix,
      originalName: originalName || fileName,
      fileName,
    });

    const cacheControl = "public, max-age=31536000, immutable";


    const url = await createPresignedPut({
      key,
      mimeType: mt,
      expiresInSec: exp,

      signContentType: false,
    });


    const headers = {
      "Content-Type": mt,
      "Cache-Control": cacheControl,
    };
    if (process.env.CLOUD_SPACE_OBJECT_ACL) {
      headers["x-amz-acl"] = process.env.CLOUD_SPACE_OBJECT_ACL;
    }

    return res.status(200).json({
      message: "OK",
      key,
      mimeType: mt,
      publicUrl: buildPublicUrl(key),
      upload: {
        method: "PUT",
        url,
        headers,
      },
      expiresInSec: exp,
    });
  } catch (e) {
    return next(e);
  }
};


//* 🟢 Commit Media Controller
const commitMedia = async (req, res, next) => {
  try {
    const { key, originalName, kind, usage, tags, title, alt } = req.body || {};
    const cleanedKey = assertKeyStrict(key);


    const meta = await headObject({ key: cleanedKey });

    const ct = meta?.ContentType ? String(meta.ContentType).toLowerCase() : "";
    const trustedMime = ct && allowedMime.has(ct) ? ct : undefined;
    if (!trustedMime) {
      const err = new Error("نوع فایل روی فضای ابری مجاز نیست یا Content-Type تنظیم نشده است");
      err.statusCode = 400;
      throw err;
    }

    const trustedSize =
      typeof meta?.ContentLength === "number" ? meta.ContentLength : undefined;

    const doc = await MediaAsset.findOneAndUpdate(
      { key: cleanedKey },
      {
        $set: {
          key: cleanedKey,
          mimeType: trustedMime,
          size: trustedSize,
          originalName: originalName ? String(originalName).trim() : undefined,
          kind: kind ? String(kind).trim() : inferKind(trustedMime),
          usage: normalizeUsage(usage),
          tags: normalizeTags(tags),
          title: normalizeOptionalText(title),
          alt: normalizeOptionalText(alt),
          uploadedBy: req.user?.id,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json({
      success: true,
      error: false,
      data: {
        ...doc.toJSON(),
        publicUrl: buildPublicUrl(cleanedKey),
      },
    });
  } catch (e) {
    return next(e);
  }
};


//* 🟢 List Media Controller
const listMedia = async (req, res, next) => {
  try {
    const { page = 1, limit = 30, q, kind, usage } = req.query || {};

    const pNum = Math.max(1, Number(page) || 1);
    const lNum = Math.max(1, Math.min(200, Number(limit) || 30));

    const filter = {};
    if (kind && typeof kind === "string" && kind.trim()) {
      filter.kind = kind.trim();
    }

    if (usage && typeof usage === "string" && usage.trim()) {
      const usageValue = usage.trim().toLowerCase() === "general" ? "other" : usage.trim().toLowerCase();
      filter.usage = usageValue;
    }

    if (q && String(q).trim()) {
      const qq = String(q).trim();
      filter.$or = [
        { key: { $regex: qq, $options: "i" } },
        { originalName: { $regex: qq, $options: "i" } },
        { title: { $regex: qq, $options: "i" } },
        { alt: { $regex: qq, $options: "i" } },
        { tags: { $regex: qq, $options: "i" } },
      ];
    }

    const [items, total] = await Promise.all([
      MediaAsset.find(filter)
        .sort({ createdAt: -1 })
        .skip((pNum - 1) * lNum)
        .limit(lNum)
        .lean(),
      MediaAsset.countDocuments(filter),
    ]);

    const shaped = items.map((it) => ({
      ...it,
      publicUrl: it?.key ? buildPublicUrl(it.key) : undefined,
    }));

    return res.status(200).json({
      success: true,
      error: false,
      data: {
        items: shaped,
        page: pNum,
        limit: lNum,
        total,
        totalPages: Math.ceil(total / lNum) || 1,
      },
    });
  } catch (e) {
    return next(e);
  }
};


//* 🟢 Media Stats Controller
const getMediaStats = async (req, res, next) => {
  try {
    const usageKeys = ["categories", "products", "banners", "other"];

    const [total, usageAgg, kindAgg] = await Promise.all([
      MediaAsset.countDocuments({}),
      MediaAsset.aggregate([
        { $unwind: { path: "$usage", preserveNullAndEmptyArrays: true } },
        {
          $group: {
            _id: { $ifNull: ["$usage", "other"] },
            count: { $sum: 1 },
          },
        },
      ]),
      MediaAsset.aggregate([
        {
          $group: {
            _id: { $ifNull: ["$kind", "other"] },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const usageCounts = usageKeys.reduce((acc, key) => {
      acc[key] = 0;
      return acc;
    }, {});

    for (const row of usageAgg || []) {
      const rawKey = row?._id === "general" ? "other" : row?._id;
      const key = usageKeys.includes(rawKey) ? rawKey : "other";
      usageCounts[key] = (usageCounts[key] || 0) + Number(row?.count || 0);
    }

    const kindCounts = {};
    for (const row of kindAgg || []) {
      const key = row?._id || "other";
      kindCounts[key] = Number(row?.count || 0);
    }

    return res.status(200).json({
      success: true,
      error: false,
      data: {
        total,
        usageCounts,
        kindCounts,
      },
    });
  } catch (e) {
    return next(e);
  }
};


//* 🟢 Delete Media Utilities
async function removeMediaAssetByKey({ key, force = false }) {
  const cleanedKey = assertKeyLoose(key);
  const publicUrl = buildPublicUrl(cleanedKey);

  const inUseQuery = {
    $or: [
      { "media.key": cleanedKey },
      { "media.posterKey": cleanedKey },

      { "media.url": publicUrl },
      { "media.posterUrl": publicUrl },

      { "images.url": publicUrl },
      { "images.variants.thumb": publicUrl },
      { "images.variants.md": publicUrl },
      { "images.variants.lg": publicUrl },

      { "videos.url": publicUrl },
      { "videos.poster": publicUrl },

      { "variants.images.url": publicUrl },
      { "variants.images.variants.thumb": publicUrl },
      { "variants.images.variants.md": publicUrl },
      { "variants.images.variants.lg": publicUrl },
    ],
  };

  const categoryInUseQuery = {
    $or: [{ image: publicUrl }, { image: cleanedKey }],
  };

  const [productUsedCount, categoryUsedCount] = await Promise.all([
    Product.countDocuments(inUseQuery),
    Category.countDocuments(categoryInUseQuery),
  ]);
  const usedCount = productUsedCount + categoryUsedCount;

  if (usedCount > 0 && !force) {
    const [productSamples, categorySamples] = await Promise.all([
      Product.find(inUseQuery)
        .select({ _id: 1, title: 1, slug: 1, status: 1 })
        .limit(5)
        .lean(),
      Category.find(categoryInUseQuery)
        .select({ _id: 1, name: 1, slug: 1, isActive: 1 })
        .limit(5)
        .lean(),
    ]);

    const err = new Error(
      "این فایل در محصول یا دسته‌بندی استفاده شده است. ابتدا آن را از محل استفاده حذف کنید یا با force=true حذف اجباری انجام دهید."
    );
    err.statusCode = 409;
    err.code = "MEDIA_IN_USE";
    err.payload = {
      usedCount,
      productUsedCount,
      categoryUsedCount,
      productSamples,
      categorySamples,
    };
    throw err;
  }

  const cloud = await deleteObject({ key: cleanedKey });
  const dbDoc = await MediaAsset.findOneAndDelete({ key: cleanedKey }).lean();

  return {
    key: cleanedKey,
    publicUrl,
    deletedFromCloud: true,
    cloudNotFound: !!cloud?.notFound,
    deletedFromDb: !!dbDoc,
  };
}

//* 🟢 Delete Media By Key Controller
const deleteMediaByKey = async (req, res, next) => {
  try {
    const keyInput = (req.query && req.query.key) || (req.body && req.body.key);
    const forceRaw = (req.query && req.query.force) || (req.body && req.body.force);
    const force =
      forceRaw === true ||
      ["1", "true", "yes", "on"].includes(String(forceRaw || "").trim().toLowerCase());

    const data = await removeMediaAssetByKey({ key: keyInput, force });

    return res.status(200).json({
      success: true,
      error: false,
      data,
    });
  } catch (e) {
    if (e?.code === "MEDIA_IN_USE") {
      return res.status(e.statusCode || 409).json({
        success: false,
        error: true,
        message: e.message,
        code: e.code,
        data: e.payload,
      });
    }
    return next(e);
  }
};

//* 🟢 Delete Media By ID Controller
const deleteMediaById = async (req, res, next) => {
  try {
    const { id } = req.params || {};
    if (!id || typeof id !== "string") {
      const err = new Error("id is required");
      err.statusCode = 400;
      throw err;
    }

    const doc = await MediaAsset.findById(id).lean();
    if (!doc) {
      const err = new Error("فایل پیدا نشد");
      err.statusCode = 404;
      throw err;
    }

    const forceRaw = req.query?.force || req.body?.force;
    const force =
      forceRaw === true ||
      ["1", "true", "yes", "on"].includes(String(forceRaw || "").trim().toLowerCase());

    const data = await removeMediaAssetByKey({ key: doc.key, force });

    return res.status(200).json({
      success: true,
      error: false,
      data,
    });
  } catch (e) {
    if (e?.code === "MEDIA_IN_USE") {
      return res.status(e.statusCode || 409).json({
        success: false,
        error: true,
        message: e.message,
        code: e.code,
        data: e.payload,
      });
    }
    return next(e);
  }
};

//* 🟢 Update Media Metadata Controller
const updateMediaAsset = async (req, res, next) => {
  try {
    const { id } = req.params || {};
    const doc = await MediaAsset.findByIdAndUpdate(
      id,
      {
        $set: {
          title: normalizeOptionalText(req.body?.title),
          alt: normalizeOptionalText(req.body?.alt),
          usage: normalizeUsage(req.body?.usage),
          tags: normalizeTags(req.body?.tags),
        },
      },
      { new: true }
    ).lean();

    if (!doc) {
      const err = new Error("فایل پیدا نشد");
      err.statusCode = 404;
      throw err;
    }

    return res.status(200).json({
      success: true,
      error: false,
      data: {
        ...doc,
        publicUrl: doc?.key ? buildPublicUrl(doc.key) : undefined,
      },
    });
  } catch (e) {
    return next(e);
  }
};


//* 🟢 List Bucket Media Controller
const listBucketMedia = async (req, res, next) => {
  try {
    const allowedPrefix = String(process.env.CLOUD_SPACE_KEY_PREFIX || "").replace(/^\/+|\/+$/g, "");
    const defaultMediaPrefix = getMediaPrefix();
    const qPrefixRaw = req.query?.prefix ? String(req.query.prefix) : defaultMediaPrefix;
    const qPrefix = qPrefixRaw ? String(qPrefixRaw).replace(/^\/+/, "") : "";

    if (allowedPrefix && qPrefix && !qPrefix.startsWith(allowedPrefix)) {
      const err = new Error("prefix خارج از مسیر مجاز است");
      err.statusCode = 400;
      throw err;
    }

    const limitRaw = Number(req.query?.limit);
    const limit = Number.isFinite(limitRaw) ? Math.max(1, Math.min(1000, limitRaw)) : 200;

    const kind = req.query?.kind ? String(req.query.kind).trim().toLowerCase() : "";

    const extKind = (key) => {
      const base = String(key || "").toLowerCase();
      const ext = (base.split(".").pop() || "").trim();
      if (["jpg", "jpeg", "png", "webp", "gif"].includes(ext)) return ext === "gif" ? "gif" : "image";
      if (["mp4", "webm", "mov", "qt"].includes(ext)) return "video";
      return "other";
    };

    const resp = await listObjects({
      prefix: qPrefix || undefined,
      continuationToken: req.query?.continuationToken,
      maxKeys: limit,
    });

    let items = Array.isArray(resp?.items) ? resp.items : [];
    if (kind) items = items.filter((it) => extKind(it.key) === kind);

    const shaped = items.map((it) => ({
      ...it,
      kind: extKind(it.key),
      publicUrl: it?.key ? buildPublicUrl(it.key) : undefined,
    }));

    return res.status(200).json({
      success: true,
      error: false,
      data: {
        prefix: resp?.prefix || qPrefix || "",
        limit,
        isTruncated: !!resp?.isTruncated,
        nextContinuationToken: resp?.nextContinuationToken,
        items: shaped,
      },
    });
  } catch (e) {
    return next(e);
  }
};


//? 🔵 Export Controllers
module.exports = {
  presignPut,
  commitMedia,
  listMedia,
  getMediaStats,
  deleteMediaByKey,
  deleteMediaById,
  updateMediaAsset,
  listBucketMedia,
};
