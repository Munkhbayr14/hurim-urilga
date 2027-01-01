"use client";

import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { smallPhoto } from "@/lib/photo";
import s from "./invitation.module.css";

const Chevron = ({ d }: { d: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

/** Жижиг хувь нь цомгоос аль хэдийн татагдсан тул шууд гарна. Нээсэн зургийн бүтэн нягтаршилтай нь ирмэгц чимээгүй солигдоно. */
function Sharp({ src, alt, now }: { src: string; alt: string; now: boolean }) {
  const [full, setFull] = useState("");
  useEffect(() => {
    if (!now) return;
    let gone = false;
    const img = new Image();
    img.src = src;
    img.decode().then(() => { if (!gone) setFull(src); }, () => {});
    return () => { gone = true; };
  }, [src, now]);
  return <img src={now && full === src ? src : smallPhoto(src)} alt={alt} draggable={false} />;
}

/** Зураг томруулж үзэх цагаан цонх. Хуруугаар, сумаар, гарын товчоор гүйлгэнэ. */
export function Lightbox({ photos, index, opened, onIndex, dialog }: { photos: string[]; index: number; /** Нэг ч удаа нээгээгүй бол том зургийг татахгүй */ opened: boolean; onIndex: (i: number) => void; dialog: RefObject<HTMLDialogElement | null> }) {
  const reel = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; at: number; moved: number } | null>(null);
  const last = photos.length - 1;
  const at = Math.min(index, last);
  const go = (i: number) => onIndex(Math.max(0, Math.min(last, i)));
  const shift = (px: number) => reel.current?.style.setProperty("--drag", `${px}px`);

  useEffect(() => {
    // Дараагийн зураг ирэхэд хоосон харагдахгүйн тулд хоёр талынхыг нь урьдчилж татна.
    if (dialog.current?.open) for (const i of [at - 2, at + 2]) if (photos[i]) new Image().src = smallPhoto(photos[i]);
  }, [at, photos, dialog]);

  function release(e: PointerEvent) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    reel.current?.removeAttribute("data-held");
    shift(0);
    const speed = d.moved / Math.max(1, e.timeStamp - d.at);
    if (e.type === "pointerup" && (Math.abs(d.moved) > 70 || Math.abs(speed) > 0.35)) go(at - Math.sign(d.moved));
  }

  return (
    <dialog
      ref={dialog}
      className={s.lightbox}
      aria-label="Зураг"
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(at + 1);
        if (e.key === "ArrowLeft") go(at - 1);
      }}
    >
      <div className={s.sheet}>
        <button type="button" className={s.close} aria-label="Хаах" onClick={() => dialog.current?.close()}><Chevron d="M4 4L20 20M20 4L4 20" /></button>
        <div
          className={s.stage}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button || !last) return;
            drag.current = { id: e.pointerId, x: e.clientX, at: e.timeStamp, moved: 0 };
            e.currentTarget.setPointerCapture(e.pointerId);
            reel.current?.setAttribute("data-held", "");
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d || d.id !== e.pointerId) return;
            d.moved = e.clientX - d.x;
            // Эхний, сүүлийн зураг дээр цааш гүйхгүйг эсэргүүцлээр мэдрүүлнэ.
            const stuck = (at === 0 && d.moved > 0) || (at === last && d.moved < 0);
            shift(d.moved * (stuck ? 0.28 : 1));
          }}
          onPointerUp={release}
          onPointerCancel={release}
        >
          <div ref={reel} className={s.reel} style={{ translate: `calc(${-at * 100}% + var(--drag, 0px))` }}>
            {photos.map((src, i) => (
              <div key={src + i} data-now={i === at || undefined}>
                {Math.abs(i - at) <= 1 && <Sharp src={src} alt={`${i + 1}-р зураг`} now={opened && i === at} />}
              </div>
            ))}
          </div>
        </div>
        {last > 0 && (
          <div className={s.pager}>
            <button type="button" aria-label="Өмнөх зураг" disabled={at === 0} onClick={() => go(at - 1)}><Chevron d="M15 4L7 12L15 20" /></button>
            <p aria-live="polite">{at + 1} / {photos.length}</p>
            <button type="button" aria-label="Дараагийн зураг" disabled={at === last} onClick={() => go(at + 1)}><Chevron d="M9 4L17 12L9 20" /></button>
          </div>
        )}
      </div>
    </dialog>
  );
}

/** Дарсан жижиг зургаасаа зөөлөн томорч гарна. */
export function growFrom(thumb: Element, dialog: HTMLDialogElement) {
  const img = dialog.querySelector<HTMLElement>("[data-now] img");
  if (!img || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const a = thumb.getBoundingClientRect(), b = img.getBoundingClientRect();
  if (!b.width || !b.height) return;
  const k = Math.min(1, Math.max(a.width / b.width, a.height / b.height));
  const x = a.left + a.width / 2 - b.left - b.width / 2, y = a.top + a.height / 2 - b.top - b.height / 2;
  img.animate(
    [{ transform: `translate(${x}px, ${y}px) scale(${k})`, opacity: 0.35 }, { opacity: 1, offset: 0.45 }, { transform: "none", opacity: 1 }],
    { duration: 850, easing: "cubic-bezier(0.25, 0.75, 0.2, 1)" },
  );
}
