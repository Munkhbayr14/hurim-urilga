import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Header } from "@/components/site/Chrome";
import { CATEGORIES } from "@/lib/categories";
import { closingDate, dotDate, isClosed } from "@/lib/date";
import { getEnv } from "@/lib/env";
import { invitationByToken } from "@/lib/invitations";
import { shareCard } from "@/lib/share";
import { TEMPLATES } from "@/lib/templates";
import { Done } from "./Done";
import { Guests } from "./Guests";
import { Phone } from "./Phone";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Миний урилга", robots: { index: false, follow: false } };

/** Төлсний дараах цорын ганц хуудас: илгээх линк, QR, зочдын хариу. Засвар байхгүй. */
export default async function MyPage({ params }: PageProps<"/my/[token]">) {
  const { token } = await params;
  const inv = await invitationByToken(token);
  if (!inv) notFound();
  if (!inv.published) redirect(`/edit/${token}`);
  const { order } = inv;
  const { SITE_URL } = await getEnv();
  const category = CATEGORIES[TEMPLATES[inv.templateId].category];
  const closed = isClosed(inv.data);
  return (
    <>
      <Header />
      <main className="wrap max-w-[760px] py-12 lg:py-20">
        <h1 className="text-[22px]">{closed ? "Урилгын хугацаа дууссан" : "Урилга тань бэлэн боллоо"}</h1>
        <p className="mt-2 text-soft">{closed ? "Оруулсан зураг, үг, зочдын хариу, ерөөлийг устгасан. Линк, QR кодоор орсон хүнд талархлын үг харагдана." : <>Зочдод <strong className="font-medium whitespace-nowrap text-ink">{dotDate(closingDate(inv.data))}</strong> хүртэл нээлттэй. Тэр өдөр урилга, зочдын хариу, ерөөл бүрмөсөн устах тул доорх “Татаж авах” товчоор хадгалж аваарай.</>}</p>
        {!closed && <>
        <Done token={token} code={order.id} slug={inv.slug} url={new URL(`/i/${inv.slug}`, SITE_URL).toString()} card={shareCard(category, inv.data)} />
        <Guests token={token} sides={category.couple} asking={inv.data.show.rsvp} />
        <section className="border-t border-line pt-7">
          <h2 className="text-lg">Энэ хуудсаа хадгалаарай</h2>
          <p className="mt-2 max-w-[55ch] text-soft">Зочдын хариуг дараа нь энэ хуудсаас харна. Хуудасны хаягийг зочдод битгий илгээгээрэй. Алдвал “Миний урилга” хэсэгт доорх код, утасны дугаараа бичээд нээнэ.</p>
          <p className="mt-4">Захиалгын код: <strong className="tracking-wide select-all">{order.id}</strong></p>
          <Phone token={token} phone={order.phone} />
        </section>
        </>}
      </main>
    </>
  );
}
