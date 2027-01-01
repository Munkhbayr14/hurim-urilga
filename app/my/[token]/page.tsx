import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Header } from "@/components/site/Chrome";
import { CATEGORIES } from "@/lib/categories";
import { getEnv } from "@/lib/env";
import { invitationByToken } from "@/lib/invitations";
import { orderByToken } from "@/lib/orders";
import { TEMPLATES } from "@/lib/templates";
import { Done } from "./Done";
import { Guests } from "./Guests";
import { Phone } from "./Phone";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Миний урилга", robots: { index: false, follow: false } };

/** Төлсний дараах цорын ганц хуудас: илгээх линк, QR, зочдын хариу. Засвар байхгүй. */
export default async function MyPage({ params }: PageProps<"/my/[token]">) {
  const { token } = await params;
  const [order, inv] = await Promise.all([orderByToken(token), invitationByToken(token)]);
  if (!order || !inv) notFound();
  if (!inv.published) redirect(`/edit/${token}`);
  const { SITE_URL } = await getEnv();
  return (
    <>
      <Header />
      <main className="wrap max-w-[760px] py-12 lg:py-20">
        <h1 className="text-[22px]">Урилга тань бэлэн боллоо</h1>
        <Done token={token} code={order.id} slug={inv.slug} url={new URL(`/i/${inv.slug}`, SITE_URL).toString()} />
        <Guests token={token} sides={CATEGORIES[TEMPLATES[inv.templateId].category].couple} asking={inv.data.show.rsvp} />
        <section className="border-t border-line pt-7">
          <h2 className="text-lg">Энэ хуудсаа хадгалаарай</h2>
          <p className="mt-2 max-w-[55ch] text-soft">Зочдын хариуг дараа нь энэ хуудсаас харна. Хуудасны хаягийг зочдод битгий илгээгээрэй. Алдвал “Миний урилга” хэсэгт доорх код, утасны дугаараа бичээд нээнэ.</p>
          <p className="mt-4">Захиалгын код: <strong className="tracking-wide select-all">{order.id}</strong></p>
          <Phone token={token} phone={order.phone} />
        </section>
      </main>
    </>
  );
}
