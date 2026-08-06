"use client";

import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import ProductRichContent from "@/components/ProductRichContent";
import { hasReviewContent } from "@/lib/productContent";

export default function ProductContentTabs({ product }) {
  const specs = useMemo(() => Array.isArray(product?.specifications) ? product.specifications : [], [product]);
  const hasReview = hasReviewContent(product?.expertReview?.content);
  const availableTabs = [
    ...(specs.length ? [{ id: "specifications", label: "مشخصات" }] : []),
    ...(hasReview ? [{ id: "review", label: "بررسی تخصصی" }] : []),
  ];
  const [activeTab, setActiveTab] = useState(availableTabs[0]?.id || "specifications");

  if (!availableTabs.length) return null;
  const safeActive = availableTabs.some((tab) => tab.id === activeTab) ? activeTab : availableTabs[0].id;

  return (
    <section className="mx-auto mt-8 max-w-7xl overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
      <div className="flex gap-2 overflow-x-auto border-b border-slate-200 px-4 pt-3 sm:px-6">
        {availableTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`relative whitespace-nowrap px-4 py-4 text-sm font-black transition ${safeActive === tab.id ? "text-blue-700" : "text-slate-500 hover:text-slate-900"}`}
          >
            {tab.label}
            {safeActive === tab.id ? <span className="absolute inset-x-2 bottom-0 h-1 rounded-t-full bg-blue-600" /> : null}
          </button>
        ))}
      </div>

      <div className="p-5 sm:p-8">
        {safeActive === "specifications" ? (
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            {specs.map((item, index) => (
              <div key={`${item.label}-${index}`} className={`grid gap-2 px-4 py-4 sm:grid-cols-[minmax(180px,32%)_1fr] sm:gap-8 ${index ? "border-t border-slate-200" : ""} ${index % 2 ? "bg-slate-50/70" : "bg-white"}`}>
                <div className="text-sm font-bold text-slate-500">{item.label}</div>
                <div className="text-sm font-black text-slate-900">
                  {item.valueType === "boolean" ? (
                    <span className={`inline-flex items-center gap-2 ${item.booleanValue ? "text-emerald-700" : "text-rose-700"}`}>
                      {item.booleanValue ? <Check className="h-5 w-5" /> : <X className="h-5 w-5" />}
                      {item.booleanValue ? "بله" : "خیر"}
                    </span>
                  ) : item.textValue}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <ProductRichContent content={product?.expertReview?.content} />
        )}
      </div>
    </section>
  );
}

