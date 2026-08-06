const getUrl = (item) => String(item?.url || item?.publicUrl || "").trim();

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
