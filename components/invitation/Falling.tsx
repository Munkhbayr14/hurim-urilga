"use client";

import { useEffect, useRef } from "react";
import type { Effect } from "@/lib/types";
import s from "./invitation.module.css";

const COUNT = { petals: 20, snow: 34 };
const SPRITE = 64;

/** Нэг дэлбээг урьдчилж зурна. Хүрээ бүрд муруй дахин бодохгүй тул утсан дээр ч жигд явна. */
function petal(kind: number) {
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
  shade.addColorStop(0, "#fff");
  shade.addColorStop(0.55, "#fdfaf4");
  shade.addColorStop(1, "#ece4d6");
  // Цайвар нүүрэн дээр ч танигдах бүдэгхэн сүүдэр
  g.shadowColor = "rgb(90 70 50 / 0.28)";
  g.shadowBlur = 3;
  g.shadowOffsetY = 1.5;
  g.fillStyle = shade;
  g.fill();
  g.shadowColor = "transparent";
  g.strokeStyle = "rgb(214 202 182 / 0.7)";
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(0, 11);
  g.quadraticCurveTo(-1.2, 1, 0.4, -7);
  g.stroke();
  return c;
}

/** Нүүрэн дээгүүр намуухан унах дэлбээ, цас. */
export function Falling({ effect }: { effect: Effect }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || effect === "none" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const g = canvas.getContext("2d")!;
    const snow = effect === "snow";
    const sprites = snow ? [] : [0, 1, 2].map(petal);
    const any = (a: number, b: number) => a + Math.random() * (b - a);
    let w = 0, h = 0;
    const fresh = (y: number) => ({
      x: any(-0.05, 1.05), y, size: snow ? any(1.6, 4.4) : any(13, 24), fall: snow ? any(34, 72) : any(38, 66),
      sway: any(10, 30), pace: any(0.45, 0.95), phase: any(0, 7), turn: any(-0.5, 0.5), angle: any(0, 7), flip: any(0.5, 1.1), kind: Math.floor(any(0, 3)), drift: any(-4, 12),
    });
    const all = Array.from({ length: COUNT[effect] }, () => fresh(any(-0.1, 1)));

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
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      const ratio = canvas.width / (w || 1);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of all) {
        p.y += (p.fall * dt) / (h || 1);
        p.x += (p.drift * dt) / (w || 1);
        if (p.y > 1.06) Object.assign(p, fresh(-0.06));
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
        g.globalAlpha = 0.94;
        g.drawImage(sprites[p.kind], -p.size / 2, -p.size / 2, p.size, p.size);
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
  }, [effect]);
  return effect === "none" ? null : <canvas ref={ref} className={s.fall} aria-hidden="true" />;
}
