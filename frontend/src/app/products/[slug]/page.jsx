"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import apiClient from "@/common/apiClient";
import backApis from "@/common";
import Spinner from "@/components/Spinner";
import ProductImageLightbox from "@/components/ProductImageLightbox";
import ProductContentTabs from "@/components/ProductContentTabs";
import { getAllProductMedia, getPrimaryProductImage } from "@/lib/productMedia";
import { formatPriceFa } from "@/lib/currency";

export default function ProductDetailsPage() {
  const params = useParams();
  const slug = params?.slug;
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);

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

  const mediaItems = useMemo(() => getAllProductMedia(product), [product]);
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
      <ProductImageLightbox product={previewItem ? product : null} initialItem={previewItem} onClose={() => setPreviewItem(null)} />
      <section className="mx-auto grid max-w-7xl gap-8 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 lg:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden rounded-3xl bg-slate-100">
            {primary?.url ? (
              <button type="button" onClick={() => setPreviewItem(primary)} className="h-full w-full cursor-zoom-in" aria-label="بازکردن گالری محصول">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={primary.url} alt={primary.alt || product.title} className="h-full w-full object-contain p-4" />
              </button>
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">بدون تصویر</div>
            )}
          </div>
          {mediaItems.length > 1 ? (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {mediaItems.slice(0, 8).map((item, index) => (
                <button type="button" onClick={() => setPreviewItem(item)} key={`${item.url}-${index}`} className="relative aspect-square cursor-zoom-in overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200" aria-label={`نمایش رسانه ${index + 1}`}>
                  {item.type === "video" ? (
                    <video src={item.url} poster={item.posterUrl || undefined} className="h-full w-full object-contain p-2" muted preload="metadata" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.url} alt={item.alt || product.title} className="h-full w-full object-contain p-2" />
                  )}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex flex-col justify-center p-2 lg:p-6">
          <Link href="/products" className="mb-4 text-sm font-bold text-blue-600">بازگشت به محصولات</Link>
          <h1 className="text-3xl font-black leading-10 text-slate-950">{product.title}</h1>
          {product.reviewExcerpt ? <p className="mt-4 text-base leading-8 text-slate-600">{product.reviewExcerpt}</p> : null}
          <div className="mt-6 rounded-3xl bg-slate-50 p-5">
            <div className="text-sm text-slate-500">قیمت</div>
            <div className="mt-1 text-2xl font-black text-blue-700">{formatPriceFa(product.price, product.currency)}</div>
          </div>
        </div>
      </section>
      <ProductContentTabs product={product} />
    </main>
  );
}
