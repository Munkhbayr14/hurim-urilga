import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Header } from "@/components/site/Chrome";
import { CATEGORIES } from "@/lib/categories";
import { closingDate, dotDate, isClosed } from "@/lib/date";
import { getEnv } from "@/lib/env";
import { invitationByToken } from "@/lib/invitations";
import { movePatch, movesLeft } from "@/lib/move";
import { shareCard } from "@/lib/share";
import { TEMPLATES } from "@/lib/templates";
import { Done } from "./Done";
import { Guests } from "./Guests";
import { Keys } from "./Keys";
import { Postpone } from "./Postpone";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Миний урилга", robots: { index: false, follow: false } };

/** Төлсний дараах цорын ганц хуудас: илгээх линк, QR, зочдын хариу. Баяр хойшилбол өдөр, цаг, газрыг л эндээс өөрчилнө. */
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
        <Postpone
          token={token}
          version={inv.version}
          patch={movePatch(inv.data)}
          left={movesLeft(inv.data)}
          until={dotDate(closingDate(inv.data))}
          labels={{ day: category.day, place: category.place }}
          has={{ reception: inv.data.show.reception, sketch: !!inv.data.reception.photo, program: inv.data.show.program ? inv.data.program.map((x) => x.title) : [] }}
        />
        <Guests token={token} sides={category.couple} asking={inv.data.show.rsvp} movedAt={inv.data.moved?.at ?? 0} />
        <section aria-labelledby="back-h">
          <h2 id="back-h" className="text-lg font-medium">Энэ хуудсаа дараа яаж нээх вэ?</h2>
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-soft">
            <li><Link href="/recover" className="text-ink underline underline-offset-4">{new URL(SITE_URL).host}/recover</Link> хуудсыг ямар ч утас, компьютероос нээнэ.</li>
            <li>Доорх захиалгын код, утасны дугаараа бичнэ.</li>
          </ol>
          <Keys token={token} code={order.id} phone={order.phone} />
          <p className="mt-4 rounded-xl bg-blush px-4 py-3 text-[15px]">Энэ хуудасны хаягийг зочдод битгий илгээгээрэй. Зочдод зөвхөн дээрх “Зочдод илгээх линк”-ийг явуулна.</p>
        </section>
        </>}
      </main>
    </>
  );
}
