"use client";

import { Truck, PackageCheck, MapPin, Banknote } from "lucide-react";
import {
  AdminBadge,
  AdminCard,
  AdminCardContent,
  AdminCardDescription,
  AdminCardHeader,
  AdminCardTitle,
} from "@/components/admin-ui";

export default function AdminShippingPage() {
  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
      <AdminCard elevated>
        <AdminCardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-2xl bg-[var(--adm-primary-soft)] text-[var(--adm-primary)] flex items-center justify-center">
                <Truck size={18} />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <AdminCardTitle>ارسال سفارش</AdminCardTitle>
                  <AdminBadge variant="warning">به‌زودی</AdminBadge>
                </div>
                <AdminCardDescription>
                  این بخش برای مدیریت روش‌های ارسال، هزینه ارسال، محدوده‌های ارسال و تنظیمات لجستیک فروشگاه رزرو شده است.
                </AdminCardDescription>
              </div>
            </div>
          </div>
        </AdminCardHeader>

        <AdminCardContent className="p-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)] p-4">
              <div className="flex items-center gap-2 text-[var(--adm-text)] font-bold">
                <PackageCheck size={17} />
                روش‌های ارسال
              </div>
              <p className="mt-2 text-sm text-[var(--adm-text-muted)] leading-7">
                مثل پست، پیک، تیپاکس یا ارسال رایگان براساس شرایط سفارش.
              </p>
            </div>

            <div className="rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)] p-4">
              <div className="flex items-center gap-2 text-[var(--adm-text)] font-bold">
                <MapPin size={17} />
                محدوده ارسال
              </div>
              <p className="mt-2 text-sm text-[var(--adm-text-muted)] leading-7">
                شهرها، استان‌ها یا مناطق قابل ارسال برای هر روش ارسال.
              </p>
            </div>

            <div className="rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)] p-4">
              <div className="flex items-center gap-2 text-[var(--adm-text)] font-bold">
                <Banknote size={17} />
                قوانین هزینه
              </div>
              <p className="mt-2 text-sm text-[var(--adm-text-muted)] leading-7">
                هزینه ثابت، هزینه براساس وزن، مبلغ سفارش یا ارسال رایگان بالای یک مبلغ مشخص.
              </p>
            </div>
          </div>
        </AdminCardContent>
      </AdminCard>
    </div>
  );
}
