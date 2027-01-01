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
 *
 * gate: хөгжимтэй урилга. Утасны хөтөч зочин дэлгэцэд хүрэхээс өмнө дуу гаргадаггүй тул “Урилга нээх” товч хүлээнэ:
 * дарахад бичиг, хөгжим хамт эхэлнэ. Хөтөч зөвшөөрч хөгжим өөрөө эхэлбэл товч гаралгүй шууд нээгдэнэ.
 */
export function Opening({ drawing: d, gate, stay }: { drawing: Drawing; gate: boolean; /** Цагаан зураас нээлтийн дараа үлдэх үү. null бол нүүр өөрийн зураастай. */ stay: boolean | null }) {
  const veil = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"wait" | "write" | "skip" | "done">(gate ? "wait" : "write");
  const opened = useRef(0);
  const open = () => { opened.current = Date.now(); setPhase("write"); };
  // Нэг хөдөлгөөнөөр нээгээд шууд алгасуулчихгүй: товчийг хоёр дарах, хулганаар үргэлжлүүлэн гүйлгэх.
  const skip = () => { if (Date.now() - opened.current > 700) setPhase("skip"); };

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
    // Бүрхүүл бүдгэрч эхэлмэгц гүйлгэж болно.
    if (phase === "skip") return;
    const before = [box.style.overflow, box.style.scrollbarGutter];
    box.style.overflow = "hidden";
    if (box === document.documentElement) box.style.scrollbarGutter = "stable";
    // Түгжээтэй үед гүйлгэх гэсэн хүнд хуудас гацсан мэт санагдуулахгүй: эхнийх нь нээнэ, дараагийнх нь алгасуулна.
    const go = phase === "wait" ? open : skip;
    let swiped = true;
    const touch = () => { swiped = false; };
    const still = (e: Event) => {
      e.preventDefault();
      if (!swiped) go();
      swiped = true;
    };
    const wheel = (e: WheelEvent) => { if (e.deltaY > 0) go(); };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape" && e.key !== "Enter" && e.key !== " ") return;
      // Засварт нээлт тоглож байх зуур текст бичиж, өөр товч дарж болно.
      if (e.target !== document.body && !el.contains(e.target as Node)) return;
      e.preventDefault();
      go();
    };
    // Товч зөвхөн дарахад ажиллах болсон үедээ харагдана.
    const root = phase === "wait" ? el.closest("article") : null;
    if (root) el.dataset.ready = "";
    root?.addEventListener("playing", open, true);
    el.addEventListener("touchstart", touch, { passive: true });
    el.addEventListener("touchmove", still, { passive: false });
    el.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      [box.style.overflow, box.style.scrollbarGutter] = before;
      el.removeEventListener("touchstart", touch);
      el.removeEventListener("touchmove", still);
      el.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
      root?.removeEventListener("playing", open, true);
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
          onClick={() => (phase === "wait" ? open : skip)()}
          onAnimationEnd={(e) => { if (e.target === e.currentTarget) setPhase("done"); }}
          aria-hidden={phase !== "wait"}
        >
          <Handwriting drawing={d} id={`pen-${d.style}`} />
          {gate && (
            <button type="button" className={s.gate} tabIndex={phase === "wait" ? 0 : -1}>
              <svg viewBox="0 0 64 48" aria-hidden="true"><rect x="2" y="2" width="60" height="44" rx="5" /><path d="M3.5 5 28 25.5Q32 28.6 36 25.5L60.5 5" /><path d="M32 39.5C27.6 36.4 26 34.6 26 32.6A3.1 3.1 0 0 1 32 31.5 3.1 3.1 0 0 1 38 32.6C38 34.6 36.4 36.4 32 39.5Z" /></svg>
              <span>Урилга нээх</span>
            </button>
          )}
        </div>
      )}
    </>
  );
}
