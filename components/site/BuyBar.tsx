"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Дэлгэцийн доод ирмэгийг дагах захиалгын зурвас. Хөл хэсэг гарч ирэхэд нуугдана. */
export function BuyBar({ children }: { children: ReactNode }) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const foot = document.querySelector("footer");
    if (!foot) return;
    const seen = new IntersectionObserver(([e]) => setGone(e.isIntersecting));
    seen.observe(foot);
    return () => seen.disconnect();
  }, []);
  return (
    <div inert={gone} className={`sticky bottom-0 z-20 -mt-[104px] h-[104px] pb-[env(safe-area-inset-bottom)] transition-opacity duration-300 ${gone ? "opacity-0" : ""}`}>
      {children}
    </div>
  );
}
