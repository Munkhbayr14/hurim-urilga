import { INTROS, type IntroStyle } from "./intro.ts";

/** scripts/handwriting.py-ийн гаргасан фонтын өгөгдөл. 1 em = 1000. */
type Pen = {
  space: number;
  /** тэмдэгт → [өргөн, дүрс, [үзгийн өргөн, урт, зам][]] */
  glyphs: Record<string, [number, string, [number, number, string][]]>;
  kern: Record<string, number>;
};

/** Зөвхөн хэрэгтэй фонт нь ачаалагдана. */
const PENS: Record<string, () => Promise<unknown>> = {
  pinyon: () => import("./handwriting/pinyon.json", { with: { type: "json" } }),
  "great-vibes": () => import("./handwriting/great-vibes.json", { with: { type: "json" } }),
  sacramento: () => import("./handwriting/sacramento.json", { with: { type: "json" } }),
  "bad-script": () => import("./handwriting/bad-script.json", { with: { type: "json" } }),
  delafield: () => import("./handwriting/delafield.json", { with: { type: "json" } }),
  comforter: () => import("./handwriting/comforter.json", { with: { type: "json" } }),
  kaushan: () => import("./handwriting/kaushan.json", { with: { type: "json" } }),
  pacifico: () => import("./handwriting/pacifico.json", { with: { type: "json" } }),
  caveat: () => import("./handwriting/caveat.json", { with: { type: "json" } }),
};

export type Drawing = {
  style: IntroStyle;
  color: string;
  /** 390px өргөн дэлгэц дээрх өргөн, px */
  width: number;
  box: string;
  /** Бичиж дуусах мөч, секунд */
  end: number;
  letters: { x: number; y: number; d: string; strokes: { w: number; d: string; at: number; for: number }[] }[];
};

const START = 0.25;

/** Мөр заагаагүй урт үгийг хоёр ойролцоо урттай мөр болгоно. */
export function introLines(text: string, lines: number): string[] {
  const own = text.split("\n").map((x) => x.trim().replace(/\s+/g, " ")).filter(Boolean);
  if (own.length !== 1 || own[0].length <= (lines === 1 ? 20 : 11)) return own.slice(0, 3);
  const words = own[0].split(" ");
  if (words.length < 2) return own;
  const cuts = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
  return cuts.reduce((a, b) => (Math.max(...b.map((x) => x.length)) < Math.max(...a.map((x) => x.length)) ? b : a));
}

/** Үгийг үзгийн зурлагуудад задалж, зурлага бүрийн эхлэх, үргэлжлэх хугацааг тооцно. */
export async function handwrite(style: IntroStyle, text: string): Promise<Drawing | null> {
  const look = INTROS[style];
  const lines = introLines(text, look.lines);
  if (!lines.length) return null;
  const loaded = (await PENS[/[Ѐ-ӿ]/.test(text) ? look.cyrillic : look.latin]()) as { default: Pen };
  const pen = loaded.default;

  const leading = look.lines === 1 ? 1150 : 1020;
  const letters: Drawing["letters"] = [];
  let clock = 0;
  let count = 0;
  const widths = lines.map((line) => {
    let x = 0;
    return Array.from(line).reduce((w, c, i, all) => {
      const g = pen.glyphs[c];
      x += g ? g[0] + (pen.kern[c + all[i + 1]] ?? 0) : pen.space;
      return Math.max(w, x);
    }, 0);
  });
  const widest = Math.max(...widths);
  lines.forEach((line, n) => {
    let x = (widest - widths[n]) / 2;
    const chars = Array.from(line);
    chars.forEach((c, i) => {
      const g = pen.glyphs[c];
      if (!g) {
        x += pen.space;
        clock += 160;
        return;
      }
      count++;
      letters.push({
        x: Math.round(x), y: n * leading, d: g[1],
        strokes: g[2].map(([w, size, d]) => {
          // Урт зурлагыг арай хурдан, богиныг арай удаан татна. Үзэг өргөх зуурын завсар бий.
          const cost = 60 + size ** 0.92;
          const s = { w, d, at: clock, for: cost };
          clock += cost + 25;
          return s;
        }),
      });
      x += g[0] + (pen.kern[c + chars[i + 1]] ?? 0);
    });
    clock += 220;
  });
  if (!letters.length) return null;

  // Нийт хугацаа ойролцоогоор 2.6 секунд. Эхлэл, төгсгөл нь зөөлөн.
  const writing = Math.min(3.4, Math.max(2.3, 1.15 + count * 0.075));
  const soft = (t: number) => {
    // y = 0.65x + 0.35·smoothstep(x) -ийн урвуу
    let lo = 0, hi = 1;
    for (let k = 0; k < 18; k++) {
      const m = (lo + hi) / 2;
      if (0.65 * m + 0.35 * m * m * (3 - 2 * m) < t) lo = m;
      else hi = m;
    }
    return lo;
  };
  for (const l of letters)
    for (const s of l.strokes) {
      const a = soft(s.at / clock), b = soft((s.at + s.for) / clock);
      s.at = Number((START + a * writing).toFixed(3));
      s.for = Number(Math.max(0.03, (b - a) * writing).toFixed(3));
    }

  // Том үсгийн дэгээ, доош сунах сүүл тасрахгүй байх зай
  const side = 260, top = 900, bottom = 420;
  const w = widest + side * 2;
  const h = (lines.length - 1) * leading + top + bottom;
  return { style, color: look.color, width: Math.round((w / 1000) * look.size), box: `${-side} ${-top} ${w} ${h}`, end: Number((START + writing).toFixed(2)), letters };
}
