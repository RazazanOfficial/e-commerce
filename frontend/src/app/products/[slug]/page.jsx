"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import apiClient from "@/common/apiClient";
import backApis from "@/common";
import Spinner from "@/components/Spinner";
import ProductImageLightbox from "@/components/ProductImageLightbox";
import { getProductImages, getPrimaryProductImage } from "@/lib/productMedia";
import { formatPriceFa } from "@/lib/currency";

export default function ProductDetailsPage() {
  const params = useParams();
  const slug = params?.slug;
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    let ignore = false;
    if (!slug) return;

    (async () => {
      try {
        setLoading(true);
        const { url } = backApis.publicProductBySlug(slug);
        const { data } = await apiClient.get(url);
        if (!ignore) {
          setProduct(data?.data || null);
          setNotFound(false);
        }
      } catch (err) {
        if (!ignore) {
          setProduct(null);
          setNotFound(err?.response?.status === 404);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    })();

    return () => {
      ignore = true;
    };
  }, [slug]);

  const images = useMemo(() => getProductImages(product), [product]);
  const primary = useMemo(() => getPrimaryProductImage(product), [product]);

  if (loading) {
    return (
      <main className="flex min-h-[calc(100vh-7rem)] items-center justify-center bg-slate-50">
        <Spinner />
      </main>
    );
  }

  if (notFound || !product) {
    return (
      <main className="min-h-[calc(100vh-7rem)] bg-slate-50 px-4 py-10">
        <div className="mx-auto max-w-3xl rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
          <h1 className="text-xl font-black text-slate-900">محصول پیدا نشد</h1>
          <Link className="mt-5 inline-flex rounded-2xl bg-blue-600 px-5 py-3 text-sm font-bold text-white" href="/products">
            برگشت به محصولات
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-7rem)] bg-slate-50 px-4 py-10">
      <ProductImageLightbox image={previewImage} onClose={() => setPreviewImage(null)} />
      <section className="mx-auto grid max-w-7xl gap-8 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 lg:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden rounded-3xl bg-slate-100">
            {primary?.url ? (
              <button type="button" onClick={() => setPreviewImage(primary)} className="h-full w-full cursor-zoom-in" aria-label="بزرگ‌نمایی تصویر اصلی">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={primary.url} alt={primary.alt || product.title} className="h-full w-full object-contain p-4" />
              </button>
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">بدون تصویر</div>
            )}
          </div>
          {images.length > 1 ? (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {images.slice(0, 8).map((img, index) => (
                <button type="button" onClick={() => setPreviewImage(img)} key={`${img.url}-${index}`} className="aspect-square cursor-zoom-in overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200" aria-label={`بزرگ‌نمایی تصویر ${index + 1}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.alt || product.title} className="h-full w-full object-contain p-2" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex flex-col justify-center p-2 lg:p-6">
          <Link href="/products" className="mb-4 text-sm font-bold text-blue-600">بازگشت به محصولات</Link>
          <h1 className="text-3xl font-black leading-10 text-slate-950">{product.title}</h1>
          <p className="mt-4 text-base leading-8 text-slate-600">{product.shortDescription}</p>
          <div className="mt-6 rounded-3xl bg-slate-50 p-5">
            <div className="text-sm text-slate-500">قیمت</div>
            <div className="mt-1 text-2xl font-black text-blue-700">{formatPriceFa(product.price, product.currency)}</div>
          </div>
          {product.overviewHtml ? (
            <div className="prose prose-slate mt-6 max-w-none text-right" dangerouslySetInnerHTML={{ __html: product.overviewHtml }} />
          ) : null}
        </div>
      </section>
    </main>
  );
}
