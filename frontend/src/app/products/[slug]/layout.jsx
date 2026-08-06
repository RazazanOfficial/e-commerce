const BACKEND_URL = (process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:9999").replace(/\/$/, "");
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

const getMediaUrl = (item) => String(item?.url || item?.publicUrl || "").trim();

const getProduct = async (slug) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/products/${encodeURIComponent(slug)}`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) return null;
    const payload = await response.json();
    return payload?.data || null;
  } catch {
    return null;
  }
};

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  const canonical = `${SITE_URL}/products/${encodeURIComponent(slug)}`;

  if (!product) {
    return {
      title: "محصول پیدا نشد",
      alternates: { canonical },
      robots: { index: false, follow: false },
    };
  }

  const title = product?.seo?.title || product.title;
  const description = product?.seo?.description || product?.reviewExcerpt || product.title;
  const shareImage = getMediaUrl(product?.seo?.shareImage) || getMediaUrl(product?.titleImage?.main) || String(product?.primaryMediaUrl || "").trim();
  const images = shareImage ? [{ url: shareImage, alt: product?.seo?.shareImage?.alt || product?.titleImage?.main?.alt || product.title }] : [];

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      url: canonical,
      title,
      description,
      siteName: "فروشگاه عصر دیجیتال",
      images,
    },
    twitter: {
      card: images.length ? "summary_large_image" : "summary",
      title,
      description,
      images: images.map((image) => image.url),
    },
  };
}

export default function ProductMetadataLayout({ children }) {
  return children;
}
