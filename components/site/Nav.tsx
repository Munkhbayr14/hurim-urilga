"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Icon } from "@/components/invitation/ornaments";
import { CATEGORY_LIST, type CategoryId } from "@/lib/categories";
import { Sparkles } from "./Sparkles";

const PAGES = [
  { href: "/qr", label: "QR код" },
  { href: "/benefits", label: "Давуу тал" },
  { href: "/guide", label: "Заавар" },
  { href: "/news", label: "Шинэ мэдээ" },
];
const LEADS: Record<CategoryId, string> = {
  wedding: "Хуримдаа зочдоо урихад",
  birthday: "Төрсөн өдрөө тэмдэглэхэд",
  newyear: "Шинэ жилийн үдэшлэгт урихад",
  hair: "Даахь үргээх ёслолд урихад",
};
const EVENTS = CATEGORY_LIST.map((c) => ({ href: `/${c.path}`, label: c.name, lead: LEADS[c.id] }));
const STEPS = ["Загвараа сонгоно", "Зураг, үгээ оруулж урилгаа засна", "Таалагдвал төлбөрөө төлж, линкээ илгээнэ"];

/** Өргөн дэлгэц дээрх ил цэс. */
export function Nav() {
  const path = usePathname();
  const link = (x: { href: string; label: string }, main: boolean) => (
    <Link
      key={x.href}
      href={x.href}
      aria-current={path === x.href ? "page" : undefined}
      className={`relative flex min-h-11 items-center whitespace-nowrap ${main ? "text-[15px] font-medium" : "text-[14px]"} after:absolute after:inset-x-0 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-ink after:transition-transform hover:after:scale-x-100 aria-[current]:after:scale-x-100`}
    >
      {x.label}
    </Link>
  );
  return (
    <nav aria-label="Үндсэн цэс" className="mr-auto hidden items-center gap-6 2xl:flex">
      {EVENTS.map((x) => link(x, true))}
      <span aria-hidden="true" className="h-6 w-px bg-line" />
      {PAGES.map((x) => link(x, false))}
    </nav>
  );
}

/** Баруун талаас гарах цэс. */
export function Menu() {
  const path = usePathname();
  const box = useRef<HTMLDialogElement>(null);
  const close = () => box.current?.close();
  useEffect(() => { box.current?.close(); }, [path]);
  return (
    <>
      <button type="button" aria-label="Цэс нээх" aria-haspopup="dialog" onClick={() => box.current?.showModal()} className="-mr-[4px] grid size-11 shrink-0 cursor-pointer place-items-center 2xl:hidden">
        <span className="grid w-[18px] gap-[6px]" aria-hidden="true"><i className="h-[1.5px] bg-[#8d8888]" /><i className="h-[1.5px] bg-[#8d8888]" /></span>
      </button>
      <dialog ref={box} aria-label="Цэс" className="drawer overscroll-contain" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <div className="flex min-h-full flex-col">
          <div className="sticky top-0 z-10 flex h-[72px] shrink-0 items-center gap-3 bg-paper pr-2 pl-5 shadow-[0_1px_4px_rgb(0_0_0/0.05)]">
            <p className="text-[15.5px] text-plum">УРИЛГА</p>
            <p className="text-[15px] font-medium">Таны нандин өдөр</p>
            <button type="button" aria-label="Цэс хаах" onClick={close} className="ml-auto grid size-11 cursor-pointer place-items-center">
              <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="m2 2 12 12M14 2 2 14" /></svg>
            </button>
          </div>
          <nav aria-label="Цэс" className="px-4 pt-3.5 pb-6" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) close(); }}>
            <Link href="/templates" className="btn-dark mx-1 flex min-h-12 text-[14px]"><Sparkles />Урилга хийх</Link>
            <Link href="/recover" aria-current={path === "/recover" ? "page" : undefined} className="mx-1 mt-2 flex min-h-[62px] items-center gap-3 rounded-xl border border-petal bg-blush px-4 py-2.5 hover:bg-petal">
              <Icon name="envelope" size={20} />
              <span><span className="block text-[15px] font-medium">Миний урилга</span><span className="mt-0.5 block text-[12px] leading-snug text-soft">Хийсэн урилга, зочдын хариу</span></span>
            </Link>
            <ul className="mt-5 grid gap-2">
              {EVENTS.map((x) => (
                <li key={x.href}>
                  <Link href={x.href} aria-current={path === x.href ? "page" : undefined} className="card flex min-h-[74px] items-center justify-between gap-4 px-4 py-3 outline-petal hover:bg-blush aria-[current]:outline-1">
                    <span><span className="block text-[15px] font-medium">{x.label}</span><span className="mt-0.5 block text-[12px] leading-snug text-soft">{x.lead}</span></span>
                    <span className="-rotate-90"><Icon name="down" size={15} /></span>
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mx-2 mt-5 border-t border-line pt-5">
              {PAGES.map((x) => <li key={x.href}><Link href={x.href} aria-current={path === x.href ? "page" : undefined} className="flex min-h-12 items-center px-2 text-[14px] font-medium hover:underline aria-[current]:text-rosy">{x.label}</Link></li>)}
            </ul>
            <div className="mt-4 rounded-lg bg-blush px-4 pt-3 pb-4">
              <p className="text-[14px] font-medium">Урилга хэрхэн хийх вэ?</p>
              <ol className="mt-2 grid gap-2">
                {STEPS.map((t, i) => (
                  <li key={t} className="flex items-center gap-1.5 text-[12.5px]"><span className="grid size-[18px] shrink-0 place-items-center rounded-full bg-[#dccdca] text-[11px]">{i + 1}</span>{t}</li>
                ))}
              </ol>
            </div>
          </nav>
        </div>
      </dialog>
    </>
  );
}
