"use client";

import { useEffect } from "react";

/**
 * Утсан дээр дэлгэцийн өндрийг (--screen) тогтооно. Messenger зэрэг апп доторх хөтөч гүйлгэх бүрд дээд,
 * доод самбараа нууж, гаргахдаа svh-г ч өөрчилдөг тул нүүрний өндөр хөдөлж, доорх бүх хэсэг үсэрдэг байсан.
 */
export function Screen() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: coarse)").matches) return;
    const root = document.documentElement;
    let width = 0, scrolled = window.scrollY > 0;
    const measure = () => {
      const probe = document.createElement("div");
      probe.style.cssText = "position:fixed;top:0;height:100svh;visibility:hidden";
      document.body.append(probe);
      const height = probe.offsetHeight;
      probe.remove();
      if (!height) return;
      width = window.innerWidth;
      root.style.setProperty("--screen", `${height}px`);
    };
    const scroll = () => { scrolled ||= window.scrollY > 0; };
    const resize = () => {
      // Нэг хүрээнд resize нь scroll-оос түрүүлж ирдэг.
      scroll();
      // Гүйлгэж эхлэхээс өмнө самбар нь байрандаа орж амжаагүй байж болно. Дараа нь зөвхөн утсаа эргүүлэхэд хэмжинэ.
      const typing = document.activeElement?.matches("input, textarea, select");
      if (window.innerWidth !== width || (!scrolled && !typing)) measure();
    };
    measure();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", scroll);
      root.style.removeProperty("--screen");
    };
  }, []);
  return null;
}
