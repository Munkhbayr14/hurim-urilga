import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Qr } from "@/components/Qr";
import { HelpBubble } from "@/components/site/Chrome";
import { QrPicker } from "@/components/site/QrPicker";
import { formatMnt, PRICE_MNT } from "@/lib/config";
import { getEnv } from "@/lib/env";

export const metadata: Metadata = { title: "QR код", description: "Цахим урилгынхаа QR кодыг цаасан урилга, ширээний картандаа хэвлүүлээрэй." };
export const dynamic = "force-dynamic";

const STEPS = [
  { title: "Урилгаа бүтээх", now: true, text: "Зураг, үг, огноо, байршлаа\nоруулж, бүтнээр нь үзнэ." },
  { title: "Хаягаа сонгож төлөх", text: "Урилгынхаа хаягийг сонгоод\nQPay-ээр нэг удаа төлнө." },
  { title: "QR кодоо авах", text: "Хэлбэрээ сонгож татаад\nхэвлүүлнэ." },
];

const FAQ = [
  { q: "QR кодоо хэзээ авах вэ?", a: "Төлбөр баталгаажмагц “Миний урилга” хуудсанд бэлэн болно. Дараа нь ч тэр хуудаснаасаа хэдэн ч удаа татаж болно." },
  { q: "QR код дараа нь солигдох уу?", a: "Үгүй. Урилгын хаяг төлсний дараа өөрчлөгдөхгүй тул хэвлэсэн QR код хэвээр ажиллана." },
  { q: "Зочин QR кодыг яаж уншуулах вэ?", a: "Утасныхаа камерыг код руу чиглүүлээд, гарч ирэх линк дээр дарна. Апп татах шаардлагагүй." },
  { q: "Зүрхэн, энгийн QR хоёр ямар ялгаатай вэ?", a: "Зөвхөн хэлбэр нь өөр, хоёулаа нэг урилгыг нээнэ. Зүрхэн QR-ийг 3 см-ээс багагүй өргөнтэй хэвлээрэй. Түүнээс жижиг бол энгийн хэлбэр нь илүү найдвартай уншигдана." },
  { q: "Хэвлэлийн газарт ямар файл өгөх вэ?", a: "SVG файлыг өгөөрэй. Хэдэн ч дахин томруулсан чанар нь буурахгүй. Олноор хэвлэхээс өмнө нэгийг туршиж хэвлээд утсаараа уншуулж үзээрэй." },
];

function Scene({ title, text, children, tint = "bg-[#fcf0f4]" }: { title: string; text: string; children: ReactNode; tint?: string }) {
  return (
    <li className="rounded-[14px] bg-paper p-3 pb-7 shadow-[0_10px_24px_rgb(90_50_60/0.07)]">
      <div className={`relative h-[280px] overflow-hidden rounded-[10px] ${tint}`} aria-hidden="true">{children}</div>
      <h3 className="mt-6 px-1.5 text-[18.5px]">{title}</h3>
      <p className="mt-1 px-1.5 text-[13.5px] text-[#6f625e]">{text}</p>
    </li>
  );
}

export default async function QrPage() {
  const { SITE_URL } = await getEnv();
  const sample = SITE_URL.replace(/\/$/, "");
  return (
    <>
      <section className="wide grid items-start gap-10 pt-10 pb-16 lg:grid-cols-[1fr_minmax(0,558px)] lg:pt-[52px]">
        <div>
          <p className="inline-flex min-h-[31px] items-center rounded-full bg-[#f9e9ed] px-3 text-[12.5px] font-medium text-plum">Нэг урилга · Нэг QR</p>
          <h1 className="mt-4 text-[26px] leading-[1.35] lg:text-[33px] lg:leading-[46px]">Цаасан урилгаасаа<br />цахим урилгаа нээгээрэй.</h1>
          <p className="mt-5 max-w-[44ch] text-[14.5px] text-[#6f625e]">QR кодоо цаасан урилга, ширээний картан дээрээ хэвлүүлбэл зочид утсаараа шууд нээнэ.</p>
        </div>
        <QrPicker sample={sample} price={`${formatMnt(PRICE_MNT)}-өөс`} />
      </section>

      <section className="rounded-[28px] bg-shell">
        <div className="wide pt-14 pb-16">
          <h2 className="text-[20px] leading-[34px] lg:text-[21px]">Нэг уншуулахад<br />урилга тань нээгдэнэ.</h2>
          <p className="mt-3 text-[13.5px] text-[#6f625e]">Код нь өөрчлөгдөхгүй тул санаа зоволтгүй хэвлүүлж болно.</p>
          <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <Scene title="QR кодоо хэвлүүлнэ" text="Төлмөгц татаж аваад цаасан урилгадаа тавина." tint="bg-[#f5eff1]">
              <div className="absolute top-[22px] left-[9%] h-[222px] w-[182px] rotate-[6deg] rounded-md bg-paper px-5 pt-5 shadow-[0_4px_12px_rgb(90_50_60/0.12)]">
                <p className="text-[10.5px] text-rosy">БИДНИЙ БАЯР</p>
                <Qr text={sample} shape="heart" clear label="" className="mt-3 -ml-1 w-[112px]" />
                <p className="mt-3.5 text-[10.5px] text-soft">Урилгыг уншуулаарай</p>
              </div>
              <div className="absolute top-[20px] right-[9%] h-[222px] w-[126px] -rotate-[7deg] rounded-[20px] border border-line bg-paper p-2.5 text-center shadow-[0_4px_14px_rgb(90_50_60/0.14)]">
                <div className="h-full rounded-xl bg-[#faf6f7] px-3 pt-8 text-[10.5px]">
                  <p className="text-plum">QR УНШУУЛАХ</p>
                  <p className="mt-3 grid h-[76px] place-items-center rounded-lg border border-[#c9a5ae] bg-[#f4e6ea] text-lg text-soft">✓</p>
                  <p className="mt-4">Уншлаа</p>
                </div>
              </div>
            </Scene>
            <Scene title="Зочин уншуулна" text="Утасны камераар уншуулахад хангалттай.">
              <div className="absolute top-[22px] left-1/2 h-[330px] w-[240px] -translate-x-1/2 rounded-[30px] bg-paper p-5 shadow-[0_4px_14px_rgb(90_50_60/0.1)]">
                <div className="h-full rounded-xl bg-[#faf7f8] pt-7 text-center">
                  <p className="text-[10.5px] text-rosy">ОНЛАЙН УРИЛГА</p>
                  <p className="mt-9 font-cute text-[19px] leading-[30px] font-light">Урилгыг<br />нээж байна</p>
                  <p className="mt-8 text-[10.5px] leading-4 text-soft">Апп татах<br />шаардлагагүй.</p>
                </div>
              </div>
            </Scene>
            <Scene title="Урилга нээгдэнэ" text="Зураг, хуанли, байршил, хөгжим бүгд бэлэн.">
              <p className="absolute top-6 left-7 text-[11px] text-rosy">Хүндэт зочин танаа</p>
              <p className="absolute bottom-[54px] left-7 z-10 font-cute text-[19px] leading-8 font-light">Таны урилга<br />нээгдэнэ.</p>
              <p className="absolute bottom-6 left-7 text-[10.5px] text-plum">Хуримдаа урьж байна</p>
              <img src="/samples/bouquet-red.webp" alt="" className="absolute top-[100px] right-[84px] h-[104px] w-[76px] -rotate-[9deg] border-4 border-[#26211f] object-cover shadow-md" />
              <div className="absolute top-[22px] right-5 w-[86px] rotate-[8deg] bg-[#26211f] p-[5px] shadow-lg">
                {["light-gaze", "flower-kiss", "lawn-laugh"].map((x) => (
                  <img key={x} src={`/samples/${x}.webp`} alt="" className="mb-1 h-[56px] w-full object-cover last:mb-0" />
                ))}
              </div>
            </Scene>
          </ul>
        </div>
      </section>

      <section className="wide pt-[54px]">
        <h2 className="text-[19px] lg:text-[20px]">Урилгаа хийж дуусгаад QR кодоо татаарай.</h2>
        <ol className="mt-9 grid gap-8 md:grid-cols-[1.64fr_1.64fr_1fr] md:gap-0">
          {STEPS.map((x, i) => (
            <li key={x.title}>
              <div className="flex items-center">
                <span className={`grid size-9 shrink-0 place-items-center rounded-full border text-[14px] ${x.now ? "border-[#c893a3] bg-[#c893a3] text-white" : "border-[#a9a3a5]"}`}>{i + 1}</span>
                <span className="h-px flex-1 bg-[#dcd9d3]" aria-hidden="true" />
              </div>
              <h3 className="mt-[18px] flex items-center gap-2 text-[15px]">{x.title}{x.now && <span className="rounded-md bg-[#f8eef1] px-2 py-0.5 text-[11.5px] text-plum">Одоо</span>}</h3>
              <p className="mt-1.5 text-[13px] leading-5 whitespace-pre-line text-[#6f625e]">{x.text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-16 rounded-3xl bg-shell px-5 py-14 text-center">
          <p className="text-[16.5px] font-medium text-plum">QR кодтой урилга</p>
          <h2 className="mt-5 text-[22px] leading-[1.5] lg:text-[27px] lg:leading-[44px]">Урилгаа хийгээд,<br />QR кодоо хэвлүүлээрэй.</h2>
          <p className="mt-5 text-[15.5px] text-[#6f625e]">Таалагдсан урилгаа төлмөгц линк, QR код хоёул бэлэн болно.</p>
          <Link href="/templates" className="btn-petal mt-5 min-h-14 w-full max-w-[360px] shadow-none">Загвараа сонгох</Link>
          <p className="mt-4 text-[14.5px] text-[#6f625e]">{formatMnt(PRICE_MNT)}-өөс · Нэг урилга, нэг QR · Нэмэлт төлбөргүй</p>
        </div>
      </section>

      <section className="wide grid gap-x-[88px] gap-y-6 pt-12 pb-16 lg:grid-cols-[200px_1fr]">
        <div>
          <h2 className="text-[20px]">Түгээмэл асуулт</h2>
          <p className="mt-2.5 text-[13px] text-[#6f625e]">QR код авах, хэвлүүлэх талаарх хариултууд.</p>
        </div>
        <div>
          {FAQ.map((x) => (
            <details key={x.q} className="group border-b border-line">
              <summary className="flex min-h-[54px] cursor-pointer list-none items-center justify-between gap-6 px-1 py-2 text-[14px] font-medium [&::-webkit-details-marker]:hidden">
                {x.q}
                <svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1.2" className="mr-1.5 shrink-0" aria-hidden="true"><path d="M0 6h12" /><path d="M6 0v12" className="group-open:hidden" /></svg>
              </summary>
              <p className="max-w-[72ch] px-1 pb-5 text-[14px] text-soft">{x.a}</p>
            </details>
          ))}
        </div>
      </section>
      <HelpBubble />
    </>
  );
}
