"use client";

import { useEffect, useRef } from "react";
import type { Effect } from "@/lib/types";
import s from "./invitation.module.css";

const COUNT = { petals: 20, snow: 34 };
const SPRITE = 64;

/** Нэг дэлбээг урьдчилж зурна. Хүрээ бүрд муруй дахин бодохгүй тул утсан дээр ч жигд явна. */
function petal(kind: number, color?: string) {
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE;
  const g = c.getContext("2d")!;
  g.translate(SPRITE / 2, SPRITE / 2);
  g.scale(2, 2);
  const [w, notch] = [[10, 3], [8, 1.5], [11, 4]][kind];
  g.beginPath();
  g.moveTo(0, 13);
  g.bezierCurveTo(-w * 0.9, 8, -w * 1.15, -4, -w * 0.45, -11);
  g.quadraticCurveTo(-1.5, -13, 0, -11 + notch);
  g.quadraticCurveTo(2, -13.5, w * 0.5, -10.5);
  g.bezierCurveTo(w * 1.1, -3, w * 0.8, 8, 0, 13);
  const shade = g.createLinearGradient(-w, -12, w * 0.7, 13);
  shade.addColorStop(0, color ?? "#fff");
  shade.addColorStop(0.55, color ?? "#fdfaf4");
  shade.addColorStop(1, color ?? "#ece4d6");
  // Цайвар нүүрэн дээр ч танигдах бүдэгхэн сүүдэр
  g.shadowColor = "rgb(90 70 50 / 0.28)";
  g.shadowBlur = 3;
  g.shadowOffsetY = 1.5;
  g.fillStyle = shade;
  g.fill();
  g.shadowColor = "transparent";
  g.strokeStyle = color ? "rgb(255 255 255 / 0.5)" : "rgb(214 202 182 / 0.7)";
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(0, 11);
  g.quadraticCurveTo(-1.2, 1, 0.4, -7);
  g.stroke();
  return c;
}

/** Ойрхон дэлбээ бүдгэрч харагдана: жижгээр зурсныг томруулахад зөөлөн болдог. */
function blurred(from: HTMLCanvasElement) {
  const c = document.createElement("canvas");
  c.width = c.height = 15;
  c.getContext("2d")!.drawImage(from, 0, 0, 15, 15);
  return c;
}

/**
 * Намуухан унах дэлбээ, цас. colors өгвөл дэлбээ нь тэр гурван өнгөтэй, хуудас даган унана:
 * ойр, холын дэлбээ өөр хурдтай, салхи хааяа хөдөлгөж, гүйлгэхэд хөнгөн хоцорно.
 */
export function Falling({ effect, colors }: { effect: Effect; colors?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || effect === "none" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const g = canvas.getContext("2d")!;
    const snow = effect === "snow";
    const sprites = snow ? [] : [0, 1, 2].map((kind) => petal(kind, colors?.split(" ")[kind]));
    const near = colors ? sprites.map(blurred) : [];
    const any = (a: number, b: number) => a + Math.random() * (b - a);
    let w = 0, h = 0;
    const fresh = (y: number) => ({
      x: any(-0.05, 1.05), y, size: snow ? any(1.6, 4.4) : any(13, 24), fall: snow ? any(34, 72) : any(38, 66),
      sway: any(10, 30), pace: any(0.45, 0.95), phase: any(0, 7), turn: any(-0.5, 0.5), angle: any(0, 7), flip: any(0.5, 1.1), kind: Math.floor(any(0, 3)), drift: any(-4, 12),
      /** Ойр зайн харьцаа: том нь ойр, хурдан */ near: colors ? any(0.55, 1.5) : 1,
    });
    const all = Array.from({ length: colors && !snow ? 14 : COUNT[effect] }, () => fresh(any(-0.1, 1))).sort((a, b) => a.near - b.near);

    const fit = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    };
    fit();
    const size = new ResizeObserver(fit);
    size.observe(canvas);

    let frame = 0, last = 0, t = 0;
    const page = colors ? canvas.closest("article") : null;
    let top = page?.getBoundingClientRect().top ?? 0, carry = 0;
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      const ratio = canvas.width / (w || 1);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, canvas.width, canvas.height);
      // Салхи: хоёр удаан долгионы нийлбэр. Гүйлгэсэн зай дэлбээнд аажим шингэнэ.
      const wind = colors ? 13 * Math.sin(t * 0.31) + 17 * Math.sin(t * 0.113 + 2) : 0;
      let push = 0;
      if (page) {
        const now = page.getBoundingClientRect().top;
        carry = Math.max(-900, Math.min(900, carry + now - top));
        top = now;
        push = carry * (1 - Math.exp(-dt * 5));
        carry -= push;
      }
      const shown = colors ? Math.min(1, t / 2.5) : 1;
      for (const p of all) {
        p.y += (p.fall * p.near * dt + push * p.near * 0.32) / (h || 1);
        p.x += ((p.drift + wind * p.near) * dt) / (w || 1);
        if (p.y > 1.06) Object.assign(p, fresh(-0.06), { near: p.near });
        else if (p.y < -0.12) p.y = 1.05;
        if (p.x > 1.1) p.x = -0.1;
        else if (p.x < -0.1) p.x = 1.1;
        const x = p.x * w + Math.sin(t * p.pace + p.phase) * p.sway;
        const y = p.y * h + Math.sin(t * p.pace * 2 + p.phase) * 4;
        g.setTransform(ratio, 0, 0, ratio, x * ratio, y * ratio);
        if (snow) {
          g.globalAlpha = 0.85;
          g.fillStyle = "#fff";
          g.beginPath();
          g.arc(0, 0, p.size, 0, 7);
          g.fill();
          continue;
        }
        g.rotate(p.angle + t * p.turn + Math.sin(t * p.pace + p.phase) * 0.6);
        // Дэлбээ эргэхдээ нимгэрч харагдана
        g.scale(0.35 + 0.65 * Math.abs(Math.cos(t * p.flip + p.phase)), 1);
        const close = p.near > 1.22 && near.length > 0;
        const size = p.size * (colors ? 0.35 + p.near * 0.65 : 1);
        g.globalAlpha = (close ? 0.6 : 0.94) * shown;
        g.drawImage((close ? near : sprites)[p.kind], -size / 2, -size / 2, size, size);
      }
      g.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };
    // Нүүр дэлгэцээс гармагц зогсоно.
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (!e.isIntersecting) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    });
    seen.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      size.disconnect();
    };
  }, [effect, colors]);
  return effect === "none" ? null : <canvas ref={ref} className={s.fall} aria-hidden="true" />;
}
