"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { api } from "@/lib/client";
import type { Drawing } from "@/lib/handwriting";
import type { IntroStyle } from "@/lib/intro";
import s from "./invitation.module.css";

/** Үзгээр бичигдэж буй үг. Зурлага бүр өөрийн цагтаа маскаар нээгдэнэ. */
export function Handwriting({ drawing: d, id }: { drawing: Drawing; /** Хуудсанд давтагдахгүй нэр */ id: string }) {
  return (
    <svg viewBox={d.box} style={{ width: d.width }} fill="currentColor">
      {d.letters.map((l, i) => (
        <g key={i} transform={`translate(${l.x} ${l.y})`}>
          <mask id={`${id}-${i}`} maskUnits="userSpaceOnUse" x="-700" y="-1300" width="2700" height="2300">
            {l.strokes.map((p, k) => <path key={k} d={p.d} pathLength={1} strokeWidth={p.w} className={s.pen} style={{ animationDelay: `${p.at}s`, animationDuration: `${p.for}s` }} />)}
            <rect x="-700" y="-1300" width="2700" height="2300" className={s.rest} />
          </mask>
          <path d={l.d} mask={`url(#${id}-${i})`} />
        </g>
      ))}
    </svg>
  );
}

/** Урилгын үгийн доорх зурган дээрх гар бичмэл. Очих бүрд эхнээсээ бичигдэнэ (Motion.tsx, data-replay). */
export function PhotoScript({ text, style }: { text: string; style: IntroStyle }) {
  const [drawing, setDrawing] = useState<Drawing | null>(null);
  useEffect(() => {
    let live = true;
    // Засварт үсэг бүрд дуудахгүйн тулд бичиж зогсохыг хүлээнэ.
    const t = setTimeout(() => {
      api<Drawing | null>(`/api/handwriting?${new URLSearchParams({ style, text })}`).then((d) => { if (live) setDrawing(d); }, () => {});
    }, 300);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [text, style]);
  return (
    <div className={s.photoScript} role="img" aria-label={text.replace(/\s+/g, " ")} data-reveal="" data-replay="" style={{ "--end": `${drawing?.end ?? 0}s` } as CSSProperties}>
      {drawing && <Handwriting drawing={drawing} id="pen-photo" />}
    </div>
  );
}
