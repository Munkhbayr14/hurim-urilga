"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Drawing } from "@/lib/handwriting";
import { Handwriting } from "./Handwriting";
import s from "./invitation.module.css";

/** Гүйлгэдэг хүрээг олно: зочинд хуудас өөрөө, загвар үзэхэд утасны хүрээ. */
function scroller(el: HTMLElement): HTMLElement {
  for (let p = el.parentElement; p; p = p.parentElement)
    if (p !== document.body && p !== document.documentElement && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
  return document.documentElement;
}

const curl = "M4 9C60 9 92 9.5 118 8C132 7.2 141 2.5 150 2.5C156 2.5 157 9 150 9C143 9 144 2.5 150 2.5";

/** Нүүрний дээд, доод талын нимгэн цагаан зураас. */
function Lines({ stay }: { stay: boolean }) {
  return ["Top", "Bottom"].map((side) => (
    <svg key={side} viewBox="0 0 300 12" className={`${s.rule} ${s[`rule${side}`]} ${stay ? "" : s.passing}`} aria-hidden="true">
      <path d={curl} pathLength={1} />
      <path d={curl} pathLength={1} transform="matrix(-1 0 0 1 300 0)" />
    </svg>
  ));
}

/**
 * Нээлт: бараан бүрхүүл дээр үг үзгээр бичигдээд, бүрхүүлтэйгээ хамт бүдгэрнэ.
 * Хөдөлгөөн нь CSS-ээр явдаг тул скрипт ачаалагдахыг хүлээхгүй. Скрипт нь гүйлгэхийг түгжиж, дарахад алгасуулна.
 */
export function Opening({ drawing: d, stay }: { drawing: Drawing; /** Цагаан зураас нээлтийн дараа үлдэх үү. null бол нүүр өөрийн зураастай. */ stay: boolean | null }) {
  const veil = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"write" | "skip" | "done">("write");

  useEffect(() => {
    const el = veil.current;
    // Алгасвал нүүрний хөдөлгөөн нээлт дуусахыг хүлээхгүй, шууд эхэлнэ (.airy).
    if (phase === "skip") el?.parentElement?.setAttribute("data-skip", "");
    if (!el || phase === "done") return;
    const box = scroller(el);
    // Аль хэдийн дууссан, эсвэл хөтөч өмнө нь зогссон газарт нь буцаасан бол түгжихгүй.
    if (getComputedStyle(el).visibility === "hidden" || getComputedStyle(el).display === "none" || el.getBoundingClientRect().top < -window.innerHeight * 0.3) {
      const t = setTimeout(() => setPhase("done"));
      return () => clearTimeout(t);
    }
    const before = [box.style.overflow, box.style.scrollbarGutter];
    box.style.overflow = "hidden";
    if (box === document.documentElement) box.style.scrollbarGutter = "stable";
    const still = (e: Event) => e.preventDefault();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") setPhase("skip");
    };
    el.addEventListener("touchmove", still, { passive: false });
    window.addEventListener("keydown", key);
    return () => {
      [box.style.overflow, box.style.scrollbarGutter] = before;
      el.removeEventListener("touchmove", still);
      window.removeEventListener("keydown", key);
    };
  }, [phase]);

  return (
    <>
      {stay !== null && <Lines stay={stay} />}
      {phase !== "done" && (
        <div
          ref={veil}
          className={s.veil}
          data-phase={phase}
          style={{ "--end": `${d.end}s`, color: d.color } as CSSProperties}
          onClick={() => setPhase("skip")}
          onAnimationEnd={(e) => { if (e.target === e.currentTarget) setPhase("done"); }}
          aria-hidden="true"
        >
          <Handwriting drawing={d} id={`pen-${d.style}`} />
        </div>
      )}
    </>
  );
}
