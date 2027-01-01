"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/invitation/ornaments";
import { HELP, HELP_TOPICS, type HelpTopic } from "@/lib/faq";

const ALL = "Бүх хариулт";
const FIRST = 9;
const norm = (s: string) => s.toLowerCase().replaceAll("ё", "е");

/** Хайлт, түгээмэл асуулт, төрлөөр шүүх жагсаалт. */
export function HelpCenter() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<HelpTopic | typeof ALL>(ALL);
  const [open, setOpen] = useState<string[]>([]);
  const [all, setAll] = useState(false);
  const words = norm(query).split(/\s+/).filter(Boolean);
  const items = HELP.filter((x) => (words.length ? words.every((w) => norm(`${x.q} ${x.a} ${x.topic}`).includes(w)) : topic === ALL || x.topic === topic));
  const more = !all && items.length > FIRST;

  function show(id: string) {
    setQuery("");
    setTopic(ALL);
    setAll(true);
    setOpen((o) => [...new Set([...o, id])]);
    // Жагсаалт шинэчлэгдсэний дараа гүйлгэнэ.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const el = document.getElementById(id);
      el?.scrollIntoView({ block: "center" });
      el?.querySelector("button")?.focus({ preventScroll: true });
    }));
  }
  useEffect(() => {
    const id = location.hash.slice(1);
    if (!HELP.some((x) => x.id === id)) return;
    const frame = requestAnimationFrame(() => show(id));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <label className="card flex min-h-[52px] max-w-[680px] items-center gap-3.5 px-[22px] focus-within:outline-2 focus-within:outline-rosy">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true"><circle cx="6.800" cy="6.800" r="5.300" /><path d="m11 11 3.600 3.600" /></svg>
        <span className="sr-only">Зааврас хайх</span>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Жишээ нь: линк, төлбөр, QR код" className="min-w-0 flex-1 bg-transparent py-3 text-[16px] outline-none placeholder:text-[#77706e] sm:text-[14px]" />
      </label>

      <h2 className="mt-10 text-[17.5px] font-medium">Хамгийн их хайдаг</h2>
      <ul className="mt-[18px] grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {HELP.filter((x) => x.top).map((x) => (
          <li key={x.id}>
            <button type="button" onClick={() => show(x.id)} className="card flex min-h-[88px] w-full cursor-pointer items-center justify-between gap-4 px-5 text-left hover:bg-blush">
              <span><span className="block text-[12px] text-soft">{x.topic}</span><span className="mt-1 block text-[15px] leading-snug font-medium">{x.top}</span></span>
              <span className="shrink-0 -rotate-90"><Icon name="down" size={14} /></span>
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-12">
        <div className="grid gap-3 lg:sticky lg:top-28">
          <div role="group" aria-label="Асуултын төрөл" className="card grid p-2 max-lg:grid-cols-2">
            {([ALL, ...HELP_TOPICS] as const).map((t) => {
              const on = !words.length && topic === t;
              return (
                <button key={t} type="button" aria-pressed={on} onClick={() => { setTopic(t); setQuery(""); setAll(false); }} className="flex min-h-[46px] cursor-pointer items-center justify-between rounded-lg px-3 text-left text-[13.5px] text-soft hover:text-ink aria-pressed:bg-blush aria-pressed:font-medium aria-pressed:text-ink">
                  {t}{on && <svg width="12" height="10" viewBox="0 0 12 10" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m1 5 3.500 3.500L11 1" /></svg>}
                </button>
              );
            })}
          </div>
          <div className="card bg-blush p-4">
            <p className="text-[14px] font-medium">Анх удаа хийж байна уу?</p>
            <p className="mt-0.5 text-[12.5px] text-soft">Урилга хийх зааврыг үзээрэй.</p>
            <button type="button" onClick={() => show("ehleh")} className="card mt-3 flex min-h-11 w-full cursor-pointer items-center justify-between px-3 text-[13px] font-medium hover:bg-milk">Эхлэх заавар<Icon name="arrow" size={15} /></button>
          </div>
        </div>
        <div>
          <p role="status" className="sr-only">{words.length ? `${items.length} хариулт олдлоо` : ""}</p>
          {items.length === 0 && <p className="card px-5 py-6 text-[15px]">“{query}” гэсэн хайлтад тохирох хариулт олдсонгүй. Өөр үгээр хайгаад үзээрэй.</p>}
          <ul className="relative grid gap-3">
            {(more ? items.slice(0, FIRST + 1) : items).map((x, i) => {
              const on = open.includes(x.id);
              const faded = more && i === FIRST;
              return (
                <li key={x.id} id={x.id} inert={faded} className={`card ${faded ? "[mask-image:linear-gradient(180deg,#000,transparent_75%)]" : ""}`}>
                  <button type="button" aria-expanded={on} aria-controls={`${x.id}-a`} onClick={() => setOpen((o) => (on ? o.filter((id) => id !== x.id) : [...o, x.id]))} className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-5 px-[18px] py-3 text-left text-[15.5px] leading-snug">
                    {x.q}<span className={`shrink-0 transition-transform ${on ? "rotate-180" : ""}`}><Icon name="down" size={15} /></span>
                  </button>
                  <p id={`${x.id}-a`} hidden={!on} className="max-w-[78ch] px-[18px] pb-5 text-[14.5px] whitespace-pre-line text-soft">{x.a}</p>
                </li>
              );
            })}
          </ul>
          {more && <p className="mt-6 text-center"><button type="button" onClick={() => setAll(true)} className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 px-4 text-[14px] hover:underline">Бусад хариултыг үзэх<Icon name="down" size={15} /></button></p>}
        </div>
      </div>
    </>
  );
}
