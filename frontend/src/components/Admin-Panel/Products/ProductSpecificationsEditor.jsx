"use client";

import { Check, ChevronDown, ChevronUp, Plus, Trash2, X } from "lucide-react";
import { AdminButton, AdminInput, AdminSelect } from "@/components/admin-ui";

const emptyRow = () => ({
  label: "",
  valueType: "text",
  textValue: "",
  booleanValue: false,
});

export default function ProductSpecificationsEditor({ value = [], onChange }) {
  const rows = Array.isArray(value) ? value : [];

  const emit = (next) => onChange?.(next.map((item, index) => ({ ...item, order: index })));
  const update = (index, patch) => emit(rows.map((item, rowIndex) => rowIndex === index ? { ...item, ...patch } : item));
  const remove = (index) => emit(rows.filter((_, rowIndex) => rowIndex !== index));
  const move = (index, direction) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= rows.length) return;
    const next = [...rows];
    [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
    emit(next);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] px-4 py-3 text-xs leading-6 text-[var(--adm-text-muted)]">
        در ستون راست نام ویژگی را بنویسید. برای مقدار، «متن» را برای مواردی مثل ۶ اینچ و «بله/خیر» را برای ویژگی‌های منطقی انتخاب کنید.
      </div>

      <div className="space-y-3">
        {rows.map((row, index) => (
          <section key={index} className="rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)] p-3 shadow-sm">
            <div className="grid gap-3 lg:grid-cols-[minmax(220px,1fr)_150px_minmax(220px,1fr)_auto] lg:items-end">
              <label className="space-y-1.5">
                <span className="text-xs font-bold text-[var(--adm-text-muted)]">نام ویژگی (ستون راست)</span>
                <AdminInput
                  value={row.label}
                  maxLength={120}
                  placeholder="مثلاً اندازه صفحه"
                  onChange={(event) => update(index, { label: event.target.value })}
                />
              </label>

              <label className="space-y-1.5">
                <span className="text-xs font-bold text-[var(--adm-text-muted)]">نوع مقدار</span>
                <AdminSelect
                  value={row.valueType}
                  onChange={(event) => update(index, { valueType: event.target.value === "boolean" ? "boolean" : "text" })}
                >
                  <option value="text">توضیح متنی</option>
                  <option value="boolean">بله / خیر</option>
                </AdminSelect>
              </label>

              <label className="space-y-1.5">
                <span className="text-xs font-bold text-[var(--adm-text-muted)]">مقدار ویژگی (ستون چپ)</span>
                {row.valueType === "boolean" ? (
                  <div className="relative">
                    <AdminSelect
                      value={row.booleanValue ? "true" : "false"}
                      className={row.booleanValue ? "text-emerald-700" : "text-rose-700"}
                      onChange={(event) => update(index, { booleanValue: event.target.value === "true" })}
                    >
                      <option value="true">بله</option>
                      <option value="false">خیر</option>
                    </AdminSelect>
                    <span className="pointer-events-none absolute left-9 top-1/2 -translate-y-1/2">
                      {row.booleanValue ? <Check className="h-4 w-4 text-emerald-600" /> : <X className="h-4 w-4 text-rose-600" />}
                    </span>
                  </div>
                ) : (
                  <AdminInput
                    value={row.textValue}
                    maxLength={500}
                    placeholder="مثلاً ۶ اینچ"
                    onChange={(event) => update(index, { textValue: event.target.value })}
                  />
                )}
              </label>

              <div className="flex items-center justify-end gap-1">
                <button type="button" onClick={() => move(index, -1)} disabled={index === 0} className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--adm-text-muted)] transition hover:bg-[var(--adm-surface-2)] disabled:opacity-30" aria-label="انتقال به بالا">
                  <ChevronUp className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => move(index, 1)} disabled={index === rows.length - 1} className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--adm-text-muted)] transition hover:bg-[var(--adm-surface-2)] disabled:opacity-30" aria-label="انتقال به پایین">
                  <ChevronDown className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => remove(index)} className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--adm-error)] transition hover:bg-[var(--adm-error-soft)]" aria-label="حذف مشخصه">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>
        ))}
      </div>

      {!rows.length ? (
        <div className="rounded-2xl border border-dashed border-[color:var(--adm-border)] p-8 text-center text-sm text-[var(--adm-text-muted)]">
          هنوز مشخصه‌ای برای این محصول ثبت نشده است.
        </div>
      ) : null}

      <AdminButton variant="secondary" leftIcon={Plus} onClick={() => emit([...rows, emptyRow()])}>
        افزودن مشخصه
      </AdminButton>
    </div>
  );
}

