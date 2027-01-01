import Link from "next/link";
import { formatMnt, PRICE_MNT, SPECIAL_PRICE_MNT } from "@/lib/config";
import type { Template } from "@/lib/templates";
import { EndBar, HelpBubble } from "./Chrome";
import { TemplateCard } from "./TemplateCard";

type Part = { title?: string; href?: string; items: Template[] };

/** Загварын жагсаалтын хуудас: нэг төрөл эсвэл бүх төрөл хэсэг хэсгээрээ. */
export function Catalog({ title, lead, parts }: { title: string; lead: string; parts: Part[] }) {
  return (
    <div className="bg-milk">
      <div className="wide pt-[34px] pb-20">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
          <div>
            <h1 className="text-[22px]">{title}</h1>
            <p className="mt-3.5 text-[14.5px] text-soft">{lead}</p>
          </div>
          <Link href="/guide" className="card grid min-h-11 min-w-44 place-items-center rounded-lg px-5 text-[13.5px] hover:bg-blush">Хэрхэн хийх вэ</Link>
        </div>
        <div className="card mt-6 flex min-h-[49px] flex-wrap items-center justify-between gap-x-8 gap-y-1 px-5 py-3 text-[13px]">
          <p>Загвар дээр дараад жишээ урилгыг бүтнээр нь үзээрэй</p>
          <p className="text-soft">Нэг урилга {formatMnt(PRICE_MNT)} · Онцгой загвар {formatMnt(SPECIAL_PRICE_MNT)}</p>
        </div>
        {parts.map((p, n) => (
          <section key={p.title ?? n} className="mt-6">
            {p.title && <h2 className={`${n ? "mt-14" : "mt-5"} mb-3 flex items-baseline justify-between gap-6 text-[19px] font-medium`}>{p.title}{p.href && <Link href={p.href} className="py-2 text-[13.5px] font-normal text-soft hover:underline">Зөвхөн энэ төрлийг үзэх</Link>}</h2>}
            <ul className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 xl:grid-cols-4">
              {p.items.map((t) => <li key={t.id}><TemplateCard template={t} /></li>)}
            </ul>
          </section>
        ))}
        <EndBar title="Юу гэж бичихээ мэдэхгүй байна уу?" text="Бэлэн үгсээс сонгоод, урилга дээр хэрхэн харагдахыг үзээрэй." href="/texts" label="Урилгын үг сонгох" />
      </div>
      <HelpBubble />
    </div>
  );
}
