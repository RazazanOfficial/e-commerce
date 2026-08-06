const getUrl = (item) => String(item?.url || item?.publicUrl || "").trim();

const getIdentity = (item) => item?.key ? `key:${item.key}` : `url:${getUrl(item)}`;

const asMedia = (item, overrides = {}) => {
  const url = getUrl(item);
  if (!url) return null;
  const rawType = String(item?.type || item?.kind || "image").toLowerCase();
  return {
    ...item,
    ...overrides,
    type: rawType === "video" || rawType === "embed" ? rawType : "image",
    url,
    posterUrl: String(item?.posterUrl || item?.poster || "").trim(),
  };
};

const isDisplayableImage = (item) => {
  const type = String(item?.type || item?.kind || "image").toLowerCase();
  return Boolean(getUrl(item)) && !["video", "embed"].includes(type);
};

const asImage = (item, isPrimary = false) => {
  if (!isDisplayableImage(item)) return null;
  return {
    ...item,
    url: getUrl(item),
    isPrimary: isPrimary || Boolean(item?.isPrimary),
  };
};

const uniqueImages = (items) => {
  const seen = new Set();
  return items.filter((item) => {
    if (!item) return false;
    const identity = item.key ? `key:${item.key}` : `url:${item.url}`;
    if (seen.has(identity)) return false;
    seen.add(identity);
    return true;
  });
};

const uniqueMedia = (items) => {
  const seen = new Set();
  return items.filter((item) => {
    if (!item) return false;
    const identity = getIdentity(item);
    if (!identity || seen.has(identity)) return false;
    seen.add(identity);
    return true;
  });
};

export const getPrimaryProductImage = (product) => {
  const titleMain = asImage(product?.titleImage?.main, true);
  if (titleMain) return titleMain;

  const primaryUrl = String(product?.primaryMediaUrl || "").trim();
  if (primaryUrl) return { url: primaryUrl, alt: product?.title || "", isPrimary: true };

  const media = Array.isArray(product?.media) ? product.media : [];
  const mediaPrimary = media.find((item) => item?.isPrimary && isDisplayableImage(item));
  if (mediaPrimary) return asImage(mediaPrimary, true);

  const images = Array.isArray(product?.images) ? product.images : [];
  const legacyPrimary = images.find((item) => item?.isPrimary && isDisplayableImage(item));
  return asImage(legacyPrimary || media.find(isDisplayableImage) || images.find(isDisplayableImage));
};

export const getSecondaryProductImage = (product) => {
  if (!product?.doubleTitleImage) return null;
  return asImage(product?.titleImage?.second);
};

export const getProductImages = (product) => {
  const primary = getPrimaryProductImage(product);
  const titleSecond = asImage(product?.titleImage?.second);
  const media = (Array.isArray(product?.media) ? product.media : []).map((item) => asImage(item));
  const legacy = (Array.isArray(product?.images) ? product.images : []).map((item) => asImage(item));

  return uniqueImages([primary, titleSecond, ...media, ...legacy]);
};

export const getProductMediaGroups = (product) => {
  const primary = asMedia(getPrimaryProductImage(product), { section: "title", titleRole: "main" });
  const second = product?.doubleTitleImage
    ? asMedia(product?.titleImage?.second, { section: "title", titleRole: "second" })
    : null;
  const titleItems = uniqueMedia([primary, second]);
  const titleIdentities = new Set(titleItems.map(getIdentity));

  const unified = (Array.isArray(product?.media) ? product.media : []).map((item) => asMedia(item, { section: "gallery" }));
  const legacyImages = (Array.isArray(product?.images) ? product.images : []).map((item) => asMedia(item, { section: "gallery", type: "image" }));
  const legacyVideos = (Array.isArray(product?.videos) ? product.videos : []).map((item) => asMedia(item, { section: "gallery", type: "video" }));
  const productItems = uniqueMedia([...unified, ...legacyImages, ...legacyVideos])
    .filter((item) => !titleIdentities.has(getIdentity(item)));

  return [
    { id: "title", label: "تصاویر عنوان", items: titleItems },
    { id: "gallery", label: "رسانه‌های محصول", items: productItems },
  ];
};

export const getAllProductMedia = (product) => getProductMediaGroups(product).flatMap((group) => group.items);
