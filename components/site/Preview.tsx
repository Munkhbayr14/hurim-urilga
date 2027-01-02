"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { FontPicker } from "@/components/FontPicker";
import { Invitation } from "@/components/invitation/Invitation";
import { Icon, type IconName } from "@/components/invitation/ornaments";
import { CATEGORIES, hostNames, type Category } from "@/lib/categories";
import { formatMnt, SITE_NAME } from "@/lib/config";
import type { FontId } from "@/lib/fonts";
import type { Drawing } from "@/lib/handwriting";
import { SAMPLE_WISHES, sampleData } from "@/lib/sample";
import { priceOf, TEMPLATES, type TemplateId } from "@/lib/templates";
import { TONE_IDS, TONES, type ToneId } from "@/lib/tones";
import type { BlockId, InvitationData } from "@/lib/types";

type Block = { id: BlockId; icon: IconName; title: string; text: string };

/** Урилга дээр гарах дарааллаараа. */
const blocksOf = (c: Category, show: InvitationData["show"]): Block[] => {
  const all: Block[] = [
    { id: "cover", icon: "phoneFrame", title: "Нүүр", text: "Гар бичмэл мэндчилгээ, хөгжимтэй нээгдэнэ.\nЗагвар бүрийн нүүр өөр." },
    { id: "greeting", icon: "envelope", title: "Урилгын үг", text: "Бэлэн үгсээс сонгох эсвэл өөрөө бичнэ." },
    { id: "highlight", icon: "sparkle", title: "Онцлох огноо", text: "Баярын өдрөө дэлгэц дүүрэн харуулна." },
    { id: "calendar", icon: "calendar", title: "Хуанли", text: "Хуанли, үлдсэн хоногийн тоолуур." },
    { id: "parents", icon: "phone", title: c.words.parents, text: c.elders ? "Эцэг эхийн нэр, шууд залгах товч." : "Шууд залгах, мессеж бичих товч." },
    { id: "about", icon: "person", title: c.words.about[0], text: "Зураг, богино танилцуулга." },
    { id: "timeline", icon: "path", title: c.words.timeline[0], text: "Он цагийн дарааллаар эмхэлсэн дурсамж." },
    { id: "gallery", icon: "photo", title: "Зургийн цомог", text: "30 хүртэл зураг, дарж томруулна." },
    { id: "map", icon: "pin", title: "Байршил", text: "Газрын зураг, зам заалгах товч, зогсоолын мэдээлэл." },
    { id: "gifts", icon: "gift", title: c.id === "newyear" ? "Хураамжийн данс" : "Бэлгийн данс", text: "Дансны дугаарыг нэг даралтаар хуулна." },
    { id: "wishes", icon: "message", title: "Ерөөлийн үг", text: "Зочид ерөөлөө энд бичиж үлдээнэ." },
    { id: "note", icon: "check", title: "Мэдээлэл", text: "Хувцаслалт, хоол гэх мэт зочдод хэлэх зүйл." },
    { id: "program", icon: "clock", title: "Хөтөлбөр", text: "Тухайн өдрийн цагийн хуваарь." },
    { id: "letter", icon: "pen", title: "Гар бичмэл", text: "Гараар бичсэн мэт харагдах захидал." },
    { id: "rsvp", icon: "check", title: "Ирэх эсэх", text: "Зочдын хариуг “Миний урилга” хуудаснаас харна." },
    { id: "reception", icon: "glass", title: "Хүлээн авалт", text: "Дараа нь болох үдэшлэгийн цаг, газар." },
    { id: "links", icon: "link", title: "Нэмэлт линк", text: "Видео, цомог зэрэг дурын хуудас нээх товч." },
    { id: "wreath", icon: "timer", title: "Хоног тоолох хүрээ", text: "Үлдсэн хоног, утасны хуанлид нэмэх товч." },
    { id: "ending", icon: "heart", title: "Төгсгөлийн үг", text: "Сүүлийн зураг, талархлын үг." },
    { id: "share", icon: "up", title: "Хуваалцах", text: "Зочид урилгыг бусдад дамжуулж, линкийг нь хуулж болно." },
  ];
  // Зөвхөн мэдээлэлтэй хэсгийг харуулна. contacts нь parents-д хамт гарна.
  return all.filter((b) => b.id === "parents" || !(b.id in show) || show[b.id as keyof typeof show]);
};

const faqOf = (price: string) => [
  { q: "Зураг, үгээ хэдэн удаа засаж болох вэ?", a: "Төлөх хүртлээ хэдэн ч удаа засна. Төлмөгц урилга бэлэн линк болж, цаашид засагдахгүй." },
  { q: "Хэрэгтэй хэсгээ л сонгож болох уу?", a: "Болно. Засварын хуудаснаас хэсэг бүрийг харуулах, нуухаа өөрөө сонгоно." },
  { q: "Өөр загвар руу сольж болох уу?", a: "Төлөхөөс өмнө болно. Ижил төрлийн загварууд дотроо сольж болно. Бичсэн мэдээлэл тань хэвээр үлдэнэ." },
  { q: "Хэзээ, хэдэн төгрөг төлөх вэ?", a: `${price}.\nЭхлээд урилгаа засаж, бүтнээр нь үзнэ. Таалагдвал QPay-ээр нэг удаа төлөөд зочдодоо илгээнэ.` },
];

const SPECTRUM = `linear-gradient(90deg, ${TONE_IDS.map((x) => TONES[x].wash).join(", ")})`;

/** Өнгөний гулсуур: зогсоол бүр нь нэг өнгө. */
function ToneSlider({ tone, onPick }: { tone: ToneId; onPick: (t: ToneId) => void }) {
  return (
    <label className="block">
      <span className="flex justify-between gap-3 text-[14.5px] whitespace-nowrap">Өнгөө сонгоорой.<span aria-hidden="true" className="text-right text-soft">{TONES[tone].name}</span></span>
      <input
        type="range"
        min={0}
        max={TONE_IDS.length - 1}
        value={TONE_IDS.indexOf(tone)}
        aria-valuetext={TONES[tone].name}
        onChange={(e) => onPick(TONE_IDS[Number(e.target.value)])}
        className="tones mt-1 block w-full"
        style={{ "--spectrum": SPECTRUM } as CSSProperties}
      />
    </label>
  );
}

function ShareSample({ name }: { name: string }) {
  const [note, setNote] = useState("");
  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: `${name} загвар`, url });
      else {
        await navigator.clipboard.writeText(url);
        setNote("Линкийг хууллаа.");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") setNote("Хуулж чадсангүй. Хөтчийн хаягийг хуулна уу.");
    }
  }
  return (
    <>
      <button type="button" className="mt-3 min-h-[52px] w-full cursor-pointer rounded-xl bg-milk font-medium hover:bg-blush" onClick={share}>Загварыг хуваалцах</button>
      <p role="status" className="mt-2 text-center text-[14px] empty:hidden">{note}</p>
    </>
  );
}

/** Загварыг өнгө, фонтоор нь сольж бүтнээр үзэх хуудас. Том дэлгэцэд гурван багана, утсанд урилга өөрөө бүтэн өргөнөөр. */
export function Preview({ id, prev, next, opening }: { id: TemplateId; prev: TemplateId; next: TemplateId; opening: Drawing | null }) {
  const t = TEMPLATES[id];
  const c = CATEGORIES[t.category];
  const price = formatMnt(priceOf(id));
  const faq = faqOf(price);
  const blocks = useMemo(() => blocksOf(CATEGORIES[TEMPLATES[id].category], sampleData(id).show), [id]);
  const [tone, setTone] = useState<ToneId>(t.tone);
  const [font, setFont] = useState<FontId | "">("");
  const [active, setActive] = useState<BlockId>("cover");
  const phone = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);

  // Гүйлгэх бүрд урилгыг бүтнээр нь дахин зурахгүй.
  const invitation = useMemo(
    () => <Invitation templateId={id} data={{ ...sampleData(id), tone, font }} slug={null} wishes={SAMPLE_WISHES[TEMPLATES[id].category]} opening={opening} />,
    [id, tone, font, opening],
  );

  useEffect(() => {
    const box = phone.current;
    if (!box) return;
    const onScroll = () => {
      const line = box.getBoundingClientRect().top + box.clientHeight * 0.4;
      let current: BlockId = "cover";
      for (const el of box.querySelectorAll<HTMLElement>("[data-block]")) {
        if (el.getBoundingClientRect().top > line) break;
        current = el.dataset.block as BlockId;
      }
      // Сүүлийн богино хэсэг шугамд хүрэхгүй тул ёроолд нь хүрэхэд идэвхжүүлнэ.
      if (box.scrollTop + box.clientHeight >= box.scrollHeight - 4) current = "share";
      setActive(current);
    };
    box.addEventListener("scroll", onScroll, { passive: true });
    return () => box.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ol = list.current;
    const item = ol?.querySelector<HTMLElement>("[aria-current]");
    if (!ol || !item) return;
    const a = ol.getBoundingClientRect();
    const b = item.getBoundingClientRect();
    if (b.top < a.top) ol.scrollTop -= a.top - b.top;
    else if (b.bottom > a.bottom) ol.scrollTop += b.bottom - a.bottom;
  }, [active]);

  function show(block: BlockId) {
    const box = phone.current;
    const el = box?.querySelector<HTMLElement>(`[data-block="${block}"]`);
    if (!box || !el) return;
    box.scrollTo({
      top: box.scrollTop + el.getBoundingClientRect().top - box.getBoundingClientRect().top,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }

  const picks = new URLSearchParams({ ...(tone !== t.tone && { tone }), ...(font && { font }) }).toString();
  const order = `/order/${id}${picks && `?${picks}`}`;
  const names = hostNames(c, sampleData(id));
  const step = "grid size-11 place-items-center rounded-xl bg-milk text-ink hover:bg-blush";
  return (
    <div className="min-h-dvh bg-milk lg:flex lg:h-dvh lg:flex-col lg:overflow-hidden lg:bg-paper">
      <header className="relative z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line bg-paper px-4 lg:grid lg:h-[72px] lg:grid-cols-[1fr_auto_1fr] lg:px-11">
        <Link href="/" className="logo text-[23px] max-lg:hidden">{SITE_NAME}</Link>
        <div className="flex min-w-0 items-center gap-2.5">
          <h1 className="truncate text-lg">{t.name}</h1>
          <p className="shrink-0 rounded-md bg-milk px-2 py-0.5 text-[13px] text-soft">{t.special ? "Онцгой загвар" : "Жишээ урилга"}</p>
        </div>
        <nav aria-label="Загвар солих" className="flex items-center justify-end gap-2">
          <Link href={`/${c.path}`} className="grid min-h-11 place-items-center rounded-xl bg-milk px-4 text-[14.5px] font-medium whitespace-nowrap hover:bg-blush">Жагсаалт<span className="contents max-sm:hidden"> руу буцах</span></Link>
          <span aria-hidden="true" className="mx-2 h-6 w-px bg-line max-lg:hidden" />
          <Link href={`/templates/${prev}`} aria-label={`Өмнөх загвар: ${TEMPLATES[prev].name}`} className={`${step} max-lg:hidden`}><span className="rotate-90"><Icon name="down" size={15} /></span></Link>
          <Link href={`/templates/${next}`} aria-label={`Дараагийн загвар: ${TEMPLATES[next].name}`} className={step}><span className="-rotate-90"><Icon name="down" size={15} /></span></Link>
        </nav>
      </header>

      <div className="border-b border-line bg-paper px-5 pt-3 pb-1 lg:hidden">
        <ToneSlider tone={tone} onPick={setTone} />
        <div className="mt-1"><FontPicker value={font} names={names} onPick={setFont} /></div>
      </div>

      <div className="lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(270px,23.2%)_minmax(0,1fr)_minmax(290px,23.2%)] lg:grid-rows-[minmax(0,1fr)]">
        <aside className="hidden min-h-0 p-5 lg:block xl:p-8 xl:pb-7">
          <div className="flex h-full flex-col rounded-xl bg-milk py-4 pr-4 pl-1.5">
            <h2 className="px-3 text-[14px] text-soft tabular-nums">Хэсгүүдийг үзэх · {String(blocks.findIndex((b) => b.id === active) + 1).padStart(2, "0")}/{blocks.length}</h2>
            <ol ref={list} className="thin-bar mt-4 min-h-0 flex-1 overflow-y-auto [mask-image:linear-gradient(180deg,transparent,#000_12px,#000_calc(100%-32px),transparent)] py-3 pr-4 pl-2">
              {blocks.map((b) => (
                <li key={b.id} aria-current={active === b.id ? "true" : undefined} className="group">
                  <button type="button" onClick={() => show(b.id)} className="block w-full cursor-pointer rounded-xl px-3.5 py-2.5 text-left hover:bg-[#ebe8e6] group-aria-[current]:my-1 group-aria-[current]:bg-paper group-aria-[current]:py-3.5 group-aria-[current]:shadow-[0_3px_8px_rgb(0_0_0/0.09)]">
                    <span className="flex items-center gap-2.5 text-[15px] group-aria-[current]:font-medium"><Icon name={b.icon} size={20} />{b.title}</span>
                    <span className="mt-1.5 hidden text-[13.5px] leading-[1.5] whitespace-pre-line text-soft group-aria-[current]:block">{b.text}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </aside>

        <main className="lg:flex lg:min-h-0 lg:flex-col lg:items-center lg:bg-dark lg:px-6 lg:pt-10 lg:pb-9">
          <div
            ref={phone}
            tabIndex={0}
            role="region"
            aria-label={`${t.name} загварын жишээ урилга, доош гүйлгэж үзнэ үү`}
            className="mx-auto w-full max-w-[480px] md:[--cover-h:min(860px,calc(var(--screen,100svh)-210px))] lg:min-h-0 lg:w-[376px] lg:max-w-full lg:flex-1 lg:overflow-y-auto lg:rounded-[32px] lg:bg-paper lg:shadow-[0_18px_50px_rgb(0_0_0/0.35)] lg:outline lg:outline-white/25 lg:[--cover-h:calc(100dvh-176px)] lg:[scrollbar-width:none]"
          >
            {invitation}
          </div>
          <p className="mt-3.5 text-[13.5px] text-[#d2cfcd] max-lg:hidden">Утсан дээр ингэж харагдана · Гүйлгэж үзээрэй</p>
        </main>

        <aside className="hidden min-h-0 flex-col overflow-y-auto p-5 lg:flex xl:px-8 xl:pt-10 xl:pb-7">
          <ToneSlider tone={tone} onPick={setTone} />
          <div className="mt-5"><FontPicker value={font} names={names} onPick={setFont} /></div>
          <h2 className="mt-7 border-t border-line pt-3.5 text-[14px] text-soft">Эхлэхээс өмнө</h2>
          <div className="mt-2">
            {faq.map((x, i) => (
              <details key={x.q} name="faq" open={i === faq.length - 1} className="group">
                <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                  {x.q}<span className="shrink-0 group-open:rotate-180"><Icon name="down" size={15} /></span>
                </summary>
                <p className="mb-2 rounded-xl bg-[#faf9f7] px-4 py-3.5 text-[14px] leading-[1.5] whitespace-pre-line text-soft">{x.a}</p>
              </details>
            ))}
          </div>
          <div className="mt-auto pt-8">
            <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-[17px] font-medium">Энэ загвар таалагдсан уу?<span>{price}</span></p>
            <p className="mt-1 text-[14px] text-soft">Эхлээд засаж үзээд, таалагдвал төлнө.</p>
            <Link href={order} className="mt-3.5 grid min-h-[52px] place-items-center rounded-xl bg-petal font-medium shadow-[0_2px_5px_rgb(0_0_0/0.09)] hover:bg-petal-deep">Энэ загвараар урилга хийх</Link>
            <ShareSample name={t.name} />
          </div>
        </aside>
      </div>

      <div className="sticky bottom-0 z-30 border-t border-line bg-paper p-4 lg:hidden">
        <Link href={order} className="btn mx-auto flex w-full max-w-[448px] px-2 whitespace-nowrap max-[380px]:text-[15px]">Энэ загвараар урилга хийх · {price}</Link>
      </div>
    </div>
  );
}
