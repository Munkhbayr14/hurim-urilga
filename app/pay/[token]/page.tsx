import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/site/Chrome";
import { CATEGORIES } from "@/lib/categories";
import { formatMnt, PRICE_MNT } from "@/lib/config";
import { getEnv } from "@/lib/env";
import { invitationByToken } from "@/lib/invitations";
import { isMockPayment, orderByToken } from "@/lib/orders";
import type { BankLink } from "@/lib/qpay";
import { TEMPLATES } from "@/lib/templates";
import { missingForPublish } from "@/lib/validate";
import { Pay } from "./Pay";
import { Start } from "./Start";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Төлбөр", robots: { index: false, follow: false } };

export default async function PayPage({ params }: PageProps<"/pay/[token]">) {
  const { token } = await params;
  const order = await orderByToken(token);
  const inv = await invitationByToken(token);
  if (!order || !inv) notFound();
  if (order.status === "paid") redirect(inv.published ? `/my/${token}` : `/edit/${token}`);
  // Засаж байхдаа загвараа сольсон байж болно.
  const template = TEMPLATES[inv.templateId];
  const missing = missingForPublish(inv.data, CATEGORIES[template.category]);
  const env = await getEnv();
  return (
    <>
      <Header />
      <main className="wrap max-w-[760px] py-12 lg:py-20">
        <Link href={`/edit/${token}`} className="mb-6 inline-flex min-h-11 items-center underline underline-offset-4">← Урилгаа буцаж засах</Link>
        {!order.invoice_id || missing.length > 0 ? (
          <Start token={token} amount={formatMnt(PRICE_MNT)} templateName={template.name} missing={missing} url={new URL(`/i/${inv.slug}`, env.SITE_URL).toString()} phone={order.phone} />
        ) : (
          <Pay
            token={token}
            code={order.id}
            phone={order.phone}
            amount={formatMnt(order.amount)}
            templateName={template.name}
            qrText={order.qr_text}
            bankLinks={JSON.parse(order.bank_links) as BankLink[]}
            mock={isMockPayment(env)}
          />
        )}
      </main>
    </>
  );
}
