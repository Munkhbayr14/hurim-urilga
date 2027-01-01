"use client";

import { useEffect, useRef } from "react";

/** Дэлгэцийн доор байгаа хэсгүүдийг гүйлгэхэд аажим гаргана. */
export function Motion() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = ref.current?.parentElement?.querySelectorAll<HTMLElement>("[data-reveal]") ?? [];
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.reveal = "in";
          seen.unobserve(e.target);
        }
      },
      // scrollMargin: утасны хүрээн дотор гүйлгэх үед ч (загвар үзэх, засвар) мөн адил ажиллана.
      { rootMargin: "0px 0px -12% 0px", scrollMargin: "0px 0px -12% 0px" } as IntersectionObserverInit,
    );
    // data-replay: дээрээс, доороос очих бүрд дахин тоглоно. Дэлгэцээс бүрэн гарсны дараа л далдлах тул анивчихгүй.
    const again = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const el = e.target as HTMLElement;
          if (!e.isIntersecting) el.dataset.reveal = "wait";
          else if (e.intersectionRatio >= 0.4) el.dataset.reveal = "in";
        }
      },
      { threshold: [0, 0.4] },
    );
    for (const el of items) {
      if (el.dataset.replay !== undefined) {
        el.dataset.reveal = "wait";
        again.observe(el);
        continue;
      }
      // Нээгдэхэд аль хэдийн харагдаж байгаа бичгийг анивчуулахгүй. Зураасыг л эхнээс нь зурна.
      if (el.dataset.fx !== "draw" && el.getBoundingClientRect().top < window.innerHeight) continue;
      el.dataset.reveal = "wait";
      seen.observe(el);
    }
    return () => {
      seen.disconnect();
      again.disconnect();
      for (const el of items) el.dataset.reveal = "in";
    };
  }, []);
  return <span ref={ref} hidden />;
}
