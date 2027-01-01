import type { Metadata } from "next";
import { SUPPORT } from "@/lib/config";
import { RecentOrders } from "./RecentOrders";
import { RecoverForm } from "./RecoverForm";

export const metadata: Metadata = { title: "Миний урилга" };

export default function RecoverPage() {
  const { phone, email, instagram } = SUPPORT;
  return (
    <div className="wrap max-w-[620px] py-12 lg:py-16">
      <h1 className="text-[22px]">Миний урилга</h1>
      <RecentOrders />
      <p className="mt-6 text-lg text-soft">Захиалгын код болон төлөхдөө бичсэн утасны дугаараа оруулаад урилгаа нээнэ үү.</p>
      <RecoverForm />
      <section className="mt-12 border-t border-line pt-6">
        <h2 className="text-lg font-medium">Кодоо олохгүй байна уу?</h2>
        <p className="mt-2 text-soft">Код нь HU үсгээр эхэлдэг. QPay-ийн төлбөрийн баримт эсвэл банкны хуулганы гүйлгээний утгаас хайж үзээрэй.</p>
        {(phone || email || instagram) && (
          <p className="mt-3">
            Олдохгүй бол бидэнтэй холбогдоно уу:{" "}
            {phone && <a href={`tel:${phone}`} className="mr-4 underline">{phone}</a>}
            {email && <a href={`mailto:${email}`} className="mr-4 underline">{email}</a>}
            {instagram && <a href={instagram} className="underline">Instagram</a>}
          </p>
        )}
      </section>
    </div>
  );
}
