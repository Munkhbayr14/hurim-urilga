import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/components/invitation/ornaments";
import { HelpBubble } from "@/components/site/Chrome";
import { SideNav } from "@/components/site/SideNav";
import { formatMnt, MAX_GALLERY, PRICE_MNT, SPECIAL_PRICE_MNT } from "@/lib/config";
import { TEMPLATE_LIST } from "@/lib/templates";

export const metadata: Metadata = { title: "Давуу тал", description: "Нэг урилгын үнэд юу багтсан, түүнийг хэрхэн ашиглах тухай." };

type Tone = "green" | "dark" | "petal";
type Benefit = {
  id: string; nav: string; icon: IconName; title: string; lead: string; body: string[]; notes: string[]; bullets?: string[];
  how: { text: string[]; href: string; label: string; tone: Tone }[];
};

const ITEMS: Benefit[] = [
  {
    id: "une", nav: "Нэг үнэ", icon: "check", title: "Бүх зүйл багтсан нэг үнэ",
    lead: `Урилга ${formatMnt(PRICE_MNT)}, онцгой загвар ${formatMnt(SPECIAL_PRICE_MNT)}. Нэг удаа төлөөд бүх боломжийг нь ашиглана.`,
    body: ["Зураг, хуанли, газрын зураг, хөтөлбөр, хөгжим, зочдын хариу бүгд энэ үнэд багтсан.", "Сарын хураамж, нэмэлт төлбөр байхгүй."],
    notes: ["Нэг төлбөрөөр нэг урилга хийнэ.", "Урилгаа засаж, бүтнээр үзсэний дараа төлнө.", "Төлсний дараа урилгаа засах боломжгүй."],
    how: [{ text: ["Загвараа сонгоод “Энэ загвараар урилга хийх” товчийг дарна.", "", "Зураг, үг, огноо, байршлаа оруулж урилгаа бүтнээр үзнэ.", "Хаягаа сонгоод QPay-ээр төлнө. Бэлэн линкээ зочдодоо илгээнэ."], href: "/templates", label: "Урилга хийх", tone: "green" }],
  },
  {
    id: "zagvar", nav: "Чөлөөт засвар", icon: "copy", title: "Төлөх хүртлээ чөлөөтэй засна",
    lead: "Сэтгэлд тань нийцсэн үед л төлнө.",
    body: [`Нийт ${TEMPLATE_LIST.length} загвараас сонгоно. Сонгосон төрлийнхөө бүх загварыг сольж үзэж болно.`, "Засвар автоматаар хадгалагдана. Төлмөгц урилга бэлэн линк болж, цаашид өөрчлөгдөхгүй."],
    notes: ["Загвараа сольсон ч оруулсан зураг, үг, мэдээлэл тань хэвээр үлдэнэ.", "Урилгын төрлийг солих боломжгүй. Жишээ нь, хуримын урилгыг төрсөн өдрийн урилга болгож болохгүй.", `Цомогт ${MAX_GALLERY} хүртэл зураг орно.`],
    how: [
      { text: ["Загвараа үзээд, өнгөө сонгоод “Урилга хийх” товчийг дарна.", "Загвар бүрийн жишээ урилгыг бүтнээр нь үзэж болно."], href: "/templates", label: "Бүх загварыг үзэх", tone: "dark" },
      { text: ["Юу гэж бичихээ мэдэхгүй байвал бэлэн үгсээс сонгоорой."], href: "/texts", label: "Урилгын үг сонгох", tone: "petal" },
    ],
  },
  {
    id: "qr", nav: "QR код", icon: "envelope", title: "Цаасан урилгад тавих QR код",
    lead: "Зүрхэн эсвэл энгийн хэлбэрээр, хэвлэлд бэлэн файлаар татна.",
    body: ["Төлмөгц QR код тань бэлэн болно. Цаасан урилга, ширээний картан дээрээ хэвлүүлж болно.", "Зочин утасныхаа камераар уншуулахад урилга шууд нээгдэнэ."],
    notes: ["Утас, компьютерт PNG, хэвлэлд SVG файл тохиромжтой.", "Олноор хэвлэхээс өмнө нэгийг хэвлээд уншуулж үзээрэй."],
    how: [{ text: ["Төлсний дараа гарах “Миний урилга” хуудаснаас хэлбэрээ сонгоод татна."], href: "/qr", label: "QR кодын тухай үзэх", tone: "green" }],
  },
  {
    id: "zochid", nav: "Зочдын хариу", icon: "family", title: "Хэн ирэхийг нэг дороос харна",
    lead: "Зочид урилга дээрээс шууд хариугаа өгнө.",
    body: ["Ирэх хүний тоог автоматаар нэгтгэж, зочдын ерөөлийг урилга дээр тань харуулна."],
    notes: ["Хэн ирэхийг зөвхөн захиалагч “Миний урилга” хуудаснаасаа харна."],
    bullets: ["Ирэх эсэх, хэдүүлээ ирэх", "Хуримд бол аль талын зочин болох", "Танд бичсэн үг, ерөөл"],
    how: [{ text: ["Линкээ зочдодоо илгээнэ.", "", "Зочин “Хариу өгөх” товчийг дарж нэр, хүний тоогоо бичнэ. Апп татах шаардлагагүй.", "Хариу бүр “Миний урилга” хуудсанд тань харагдана."], href: "/guide", label: "Заавар үзэх", tone: "green" }],
  },
];

const REMEMBER = [
  "Нэг захиалгаар нэг урилга хийнэ.",
  "Төлсний дараа урилгаа засах, хаягаа солих боломжгүй. Төлөхөөсөө өмнө сайтар шалгаарай.",
  "“Миний урилга” хуудсаа алдвал захиалгын код, утасны дугаараараа нээнэ.",
  "“Миний урилга” хуудасны хаягийг зочдод битгий илгээгээрэй.",
  "Банкны картаар төлөх боломж одоогоор алга.",
];

const TONES: Record<Tone, string> = {
  green: "bg-[#5dc470] text-[#0f2a15] hover:bg-[#50b663]",
  dark: "bg-[#666] text-white hover:bg-[#555]",
  petal: "bg-petal hover:bg-petal-deep",
};
const box = "rounded-xl bg-[#fbfaf8] shadow-[0_2px_5px_rgb(0_0_0/0.1)]";

export default function BenefitsPage() {
  return (
    <div className="bg-milk">
      <div className="wide pt-16 pb-16 lg:pt-[110px]">
        <header className="text-center">
          <h1 className="text-[22px]">Давуу тал</h1>
          <p className="mt-2 text-[15px] text-soft">Нэг урилгын үнэд юу юу багтдаг вэ?</p>
        </header>
        <div className="mt-12 grid gap-8 lg:mt-[62px] lg:grid-cols-[192px_minmax(0,791px)] lg:justify-between">
          <SideNav items={ITEMS.map((x) => ({ id: x.id, label: x.nav, icon: x.icon }))} />
          <div className="grid min-w-0 gap-8">
            {ITEMS.map((x, i) => (
              <article key={x.id} id={x.id} className={`${box} scroll-mt-32 overflow-hidden`}>
                <header className="flex min-h-32 items-center gap-5 bg-paper px-5 py-6 sm:gap-8 sm:px-8">
                  <span className="grid size-16 shrink-0 place-items-center rounded-full bg-[#dca0aa] text-white"><Icon name={x.icon} size={30} /></span>
                  <div>
                    <p className="text-[14.5px] text-blossom">Давуу тал {i + 1}</p>
                    <h2 className="mt-0.5 text-[18px] text-[#1c1a1f] sm:text-[19px]">{x.title}</h2>
                  </div>
                </header>
                <div className="px-5 pt-8 pb-12 text-[14.5px] leading-6 sm:px-8">
                  <p className="border-b border-[#cfcac7] pb-8 text-[16.5px] leading-7 text-soft">{x.lead}</p>
                  <div className="mt-8">{x.body.map((t) => <p key={t}>{t}</p>)}</div>
                  <div className="mt-4 rounded-md bg-[#f4f3ef] px-5 py-6 sm:px-8">
                    <h3 className="text-[14.5px] text-blossom">Санаарай</h3>
                    <div className="mt-2">{x.notes.map((t) => <p key={t}>{t}</p>)}</div>
                    {x.bullets && <ul className="mt-6">{x.bullets.map((t) => <li key={t}>· {t}</li>)}</ul>}
                  </div>
                  <h3 className="mt-8 text-[17px]">Хэрхэн ашиглах вэ?</h3>
                  <div className="mt-8 grid gap-10">
                    {x.how.map((h) => (
                      <div key={h.label} className="rounded-md bg-paper px-5 py-6 shadow-[0_3px_7px_rgb(0_0_0/0.1)] sm:px-8">
                        {h.text.map((t, n) => t ? <p key={n}>{t}</p> : <br key={n} />)}
                        <Link href={h.href} className={`mt-4 grid min-h-12 place-items-center rounded-md px-4 text-center text-[15px] ${TONES[h.tone]}`}>{h.label}</Link>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            ))}
            <section className={`${box} bg-paper px-5 py-8 text-[14.5px] leading-6 sm:px-8`}>
              <h2 className="flex items-center gap-3 text-[15px]">
                <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="var(--color-petal)" /><path d="m8 12.200 2.800 2.700L16 9.500" fill="none" stroke="#333" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                Эхлэхээсээ өмнө уншаарай
              </h2>
              <ul className="mt-4">{REMEMBER.map((t) => <li key={t} className="flex gap-1.5"><span aria-hidden="true">·</span>{t}</li>)}</ul>
            </section>
          </div>
        </div>
      </div>
      <HelpBubble />
    </div>
  );
}
