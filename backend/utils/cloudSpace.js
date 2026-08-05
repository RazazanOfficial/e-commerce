//? 🔵 Required Modules
const path = require("path");
const {
  DeleteObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");


//* 🟢 Environment Utilities
function mustEnv(name) {
  const raw = process.env[name];
  const v = raw === undefined || raw === null ? "" : String(raw).trim();
  if (!v) {
    const err = new Error(`Missing env: ${name}`);
    err.statusCode = 500;
    throw err;
  }
  return v;
}

//* 🟢 URL Utilities
function cleanBaseUrl(url) {
  return String(url || "").replace(/\/+$/, "");
}

function parseBoolEnv(name, defaultValue = false) {
  const raw = process.env[name];
  if (raw === undefined) return defaultValue;
  return ["1", "true", "yes", "on"].includes(String(raw).trim().toLowerCase());
}

function normalizeEndpointUrl(raw) {
  const s = String(raw || "").trim();
  if (!s) return s;
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  return `https://${s}`;
}

//* 🟢 S3 Client
function getS3Client() {
  const endpointRaw = mustEnv("CLOUD_SPACE_END_POINT_URL");
  const accessKeyId = mustEnv("CLOUD_SPACE_ACCESS_KEY");
  const secretAccessKey = mustEnv("CLOUD_SPACE_SECRET_KEY");

  const endpointUrl = normalizeEndpointUrl(endpointRaw);
  return new S3Client({
    endpoint: endpointUrl,
    credentials: { accessKeyId, secretAccessKey },
    region: process.env.CLOUD_SPACE_REGION || "us-west-2",
    forcePathStyle: parseBoolEnv("CLOUD_SPACE_FORCE_PATH_STYLE", true),
  });
}

function encodeKeyPreservingSlashes(key) {
  return String(key || "")
    .split("/")
    .map((seg) => encodeURIComponent(seg))
    .join("/");
}


//* 🟢 Public URL Builder
function buildPublicUrl(key) {
  const base = cleanBaseUrl(mustEnv("CLOUD_SPACE_PUBLIC_BASE_URL"));
  const bucket = mustEnv("CLOUD_SPACE_BUCKET");
  const encodedKey = encodeKeyPreservingSlashes(key);

  try {
    const u = new URL(base);
    const hostHasBucket = u.hostname.toLowerCase().startsWith(`${bucket.toLowerCase()}.`);
    const pathHasBucket = u.pathname === `/${bucket}` || u.pathname.startsWith(`/${bucket}/`);

    if (hostHasBucket || pathHasBucket) {
      return `${base}/${encodedKey}`;
    }
    return `${base}/${bucket}/${encodedKey}`;
  } catch (_) {

    return `${base}/${bucket}/${encodedKey}`;
  }
}

//* 🟢 Object Key Utilities
function extFromMime(mimeType) {
  const map = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
    "video/mp4": "mp4",
    "video/webm": "webm",
    "video/quicktime": "mov",
  };
  return map[String(mimeType || "").toLowerCase()] || "bin";
}


function toIranDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US-u-ca-persian", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const pick = (type) => parts.find((p) => p.type === type)?.value || "";
  return {
    year: pick("year").padStart(4, "0"),
    month: pick("month").padStart(2, "0"),
    day: pick("day").padStart(2, "0"),
    hour: pick("hour").padStart(2, "0"),
    minute: pick("minute").padStart(2, "0"),
    second: pick("second").padStart(2, "0"),
  };
}

function normalizeOriginalName(rawName = "") {
  const base = path.basename(String(rawName || "media"), path.extname(String(rawName || "")));
  const cleaned = base
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/[\u200c\u200d]/g, "-")
    .replace(/[\s_]+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);

  return cleaned || "media";
}

function generateReadableFileName({ mimeType, originalName, fileName }) {
  const provided = originalName || fileName || "media";

  // Extension must always be derived from trusted mimeType, not from a user-edited name.
  // If an admin accidentally types the wrong extension in the upload modal, the backend
  // still stores the object with the real extension for the selected file type.
  const ext = extFromMime(mimeType);
  const safeBase = normalizeOriginalName(provided);
  const { year, month, day, hour, minute, second } = toIranDateParts();

  return `${safeBase}-${year}_${month}_${day}-${hour}_${minute}_${second}.${ext}`;
}

function generateObjectKey({ mimeType, prefix = "", originalName, fileName }) {
  const safePrefix = String(prefix || "").replace(/^\/+|\/+$/g, "");
  const base = generateReadableFileName({ mimeType, originalName, fileName });
  return safePrefix ? `${safePrefix}/${base}` : base;
}


//* 🟢 Presigned Upload Utility
async function createPresignedPut({
  key,
  mimeType,
  expiresInSec = 300,
  cacheControl,
  signContentType = false,
  signCacheControl = false,
}) {
  const bucket = mustEnv("CLOUD_SPACE_BUCKET");
  const s3 = getS3Client();

  const params = {
    Bucket: bucket,
    Key: key,
  };

  if (signContentType && mimeType) params.ContentType = mimeType;


  if (signCacheControl && cacheControl) params.CacheControl = cacheControl;
  if (process.env.CLOUD_SPACE_OBJECT_ACL) params.ACL = process.env.CLOUD_SPACE_OBJECT_ACL;

  return getSignedUrl(s3, new PutObjectCommand(params), { expiresIn: expiresInSec });
}

const getHttpStatusCode = (error) => error?.$metadata?.httpStatusCode || error?.statusCode;

const isNotFoundError = (error) => {
  const code = error?.code || error?.name;
  return code === "NotFound" || code === "NoSuchKey" || getHttpStatusCode(error) === 404;
};


//* 🟢 Cloud Object Operations
async function headObject({ key }) {
  const bucket = mustEnv("CLOUD_SPACE_BUCKET");
  const s3 = getS3Client();

  try {
    const meta = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return meta;
  } catch (err) {

    if (isNotFoundError(err)) {
      const e = new Error("فایل روی فضای ابری یافت نشد (upload انجام نشده یا key اشتباه است)");
      e.statusCode = 400;
      throw e;
    }
    throw err;
  }
}


async function deleteObject({ key }) {
  const bucket = mustEnv("CLOUD_SPACE_BUCKET");
  const s3 = getS3Client();

  try {
    await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    return { ok: true };
  } catch (err) {
    if (isNotFoundError(err)) {
      return { ok: true, notFound: true };
    }
    throw err;
  }
}


async function listObjects({
  prefix = "",
  continuationToken,
  startAfter,
  maxKeys = 200,
} = {}) {
  const bucket = mustEnv("CLOUD_SPACE_BUCKET");
  const s3 = getS3Client();

  const mk = Number(maxKeys);
  const MaxKeys = Number.isFinite(mk) ? Math.max(1, Math.min(1000, mk)) : 200;

  const prefixClean = prefix ? String(prefix).replace(/^\/+/, "") : undefined;

  const params = {
    Bucket: bucket,
    MaxKeys,
  };
  if (prefixClean) params.Prefix = prefixClean;
  if (continuationToken) params.ContinuationToken = String(continuationToken);
  if (startAfter) params.StartAfter = String(startAfter);

  const resp = await s3.send(new ListObjectsV2Command(params));

  const items = Array.isArray(resp?.Contents)
    ? resp.Contents.map((o) => ({
        key: o.Key,
        size: o.Size,
        lastModified: o.LastModified,
        eTag: o.ETag,
        storageClass: o.StorageClass,
      }))
    : [];

  return {
    prefix: params.Prefix || "",
    maxKeys: MaxKeys,
    isTruncated: !!resp?.IsTruncated,
    nextContinuationToken: resp?.NextContinuationToken,
    items,
  };
}

//? 🔵 Export Utilities
module.exports = {
  generateObjectKey,
  buildPublicUrl,
  createPresignedPut,
  headObject,
  deleteObject,
  listObjects,
};
