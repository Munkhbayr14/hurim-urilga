"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/invitation/ornaments";
import { NEWS } from "@/lib/news";

const FIRST = 6;

export function NewsList() {
  const [open, setOpen] = useState<string[]>([]);
  const [all, setAll] = useState(false);
  const more = !all && NEWS.length > FIRST;
  return (
    <div>
      <ul className="grid gap-4">
        {(more ? NEWS.slice(0, FIRST + 1) : NEWS).map((x, i) => {
          const on = open.includes(x.title);
          const faded = more && i === FIRST;
          return (
            <li key={x.title} inert={faded} className={`card px-5 pt-5 pb-2 sm:px-6 ${faded ? "h-[92px] overflow-hidden [mask-image:linear-gradient(180deg,#000,transparent_90%)]" : ""}`}>
              <div className="flex items-start justify-between gap-5">
                <h2 className="text-[15.5px] font-medium">{x.title}</h2>
                <p className="shrink-0 text-[12px] leading-6 text-soft tabular-nums">{x.date}</p>
              </div>
              <div className="mt-2 flex items-start justify-between gap-6 max-sm:flex-col sm:gap-8">
                <div className="flex-1 text-[14.5px] leading-[22.5px]">
                  <p>{x.text}</p>
                  {on && <p className="mt-3 text-soft">{x.more}</p>}
                  {on && x.link && <p className="mt-3"><Link href={x.link.href} className="text-plum underline">{x.link.label}</Link></p>}
                </div>
                {x.image && (
                  <div className="grid h-28 w-44 shrink-0 place-items-center rounded-lg bg-[#f9f8f6]">
                    <img src={`/news/${x.image}.webp`} alt="" width={132} height={96} className="h-24 w-[132px] rounded-sm object-cover object-top" />
                  </div>
                )}
              </div>
              <div className="mt-2 flex items-center justify-between gap-4">
                <p className="flex flex-wrap items-center gap-x-1.5 text-[13px] text-plum">
                  {x.path.map((p, n) => <span key={p} className="flex items-center gap-1.5">{n > 0 && <span className="-rotate-90"><Icon name="down" size={11} /></span>}{p}</span>)}
                </p>
                <button type="button" aria-expanded={on} aria-label={`${x.title}: ${on ? "хураах" : "дэлгэрэнгүй"}`} onClick={() => setOpen((o) => (on ? o.filter((t) => t !== x.title) : [...o, x.title]))} className="-mr-3.5 grid size-11 shrink-0 cursor-pointer place-items-center"><span className={on ? "rotate-180" : ""}><Icon name="down" size={15} /></span></button>
              </div>
            </li>
          );
        })}
      </ul>
      {more && <p className="mt-9 text-center"><button type="button" onClick={() => setAll(true)} className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 px-4 text-[14px] hover:underline">Өмнөх мэдээг үзэх<Icon name="down" size={15} /></button></p>}
    </div>
  );
}
