import type { CSSProperties, ReactNode } from "react";
import type { MarkId } from "@/lib/inside";
import s from "./invitation.module.css";

/** Урилгын үгийн дээрх зураас. Гүйлгэж ирэхэд үзгээр зурж байгаа мэт гарна (invitation.module.css: .stroke, .fill). */

const at = (i: number) => ({ "--i": i }) as CSSProperties;
const Line = ({ d, i = 0, w }: { d: string; i?: number; w?: number }) => <path d={d} pathLength={1} className={s.stroke} style={at(i)} strokeWidth={w} />;
const Fill = ({ d, i = 0, transform }: { d: string; i?: number; transform?: string }) => <path d={d} className={s.fill} style={at(i)} transform={transform} />;

const xy = (r: number, deg: number, cx = 70, cy = 30) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
};
/** Дэлбээ бүр нь гадагш товойсон нум. */
const bloom = (n: number, inner: number, arc: number) =>
  `M${xy(inner, 0)}${Array.from({ length: n }, (_, i) => `A${arc} ${arc} 0 1 1 ${xy(inner, ((i + 1) * 360) / n)}`).join("")}`;

const LEAF = "M0 0C2-4 6-5 10-4C8 0 4 2 0 0Z";
/** Доороос дээш муруйсан мөчир, хоёр талд нь навч. */
function Sprig({ flip = false }: { flip?: boolean }) {
  const leaves = Array.from({ length: 6 }, (_, i) => {
    const t = 0.22 + i * 0.145;
    const x = (1 - t) ** 2 * 80 + 2 * (1 - t) * t * 112 + t * t * 134;
    const y = (1 - t) ** 2 * 42 + 2 * (1 - t) * t * 42 + t * t * 18;
    return [x.toFixed(1), y.toFixed(1), -8 - t * 42] as const;
  });
  return (
    <g transform={flip ? "matrix(-1 0 0 1 140 0)" : undefined}>
      <Line d="M80 42Q112 42 134 18" w={1.1} />
      {leaves.map(([x, y, a], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <Fill d={LEAF} i={i + 3} transform={`rotate(${a - 38})`} />
          <Fill d={LEAF} i={i + 3} transform={`rotate(${a + 62}) scale(1 -1) rotate(-20)`} />
        </g>
      ))}
    </g>
  );
}

const WING = "M0 0C-3-10-13-15-15-8C-16-2-8 2 0 0ZM0 0C-7 1-12 6-9 11C-6 14-1 8 0 0Z";
const Butterfly = ({ x, y, turn, k, i }: { x: number; y: number; turn: number; k: number; i: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${k})`}>
    <g className={s.flutter} style={at(i)}>
      <Fill d={WING} i={i} />
      <Fill d={WING} i={i} transform="scale(-1 1)" />
    </g>
    <path d="M0-4V7M0-4l-3-5M0-4l3-5" strokeWidth={1} className={s.fade} />
  </g>
);

const TWIG = "M22 47C40 27 54 22 70 22";
const marks: Record<MarkId, ReactNode> = {
  heart: (
    <>
      <Line d="M70 47C58 38 53 31 53 23c0-6 4-10 9-10 4 0 7 3 8 6 1-3 4-6 8-6 5 0 9 4 9 10 0 8-5 15-17 24Z" w={2} />
      <Line d="M55 22l9-7-8 13 13-11-10 18 24-20-20 25 23-19-18 23 15-13" i={5} w={2.8} />
    </>
  ),
  thread: (
    <>
      <Line d="M4 31C28 30 48 35 63 36C70 36 75 31 79 25C83 18 77 12 72 16C70 18 70 21 70 23" w={1.2} />
      <Line d="M136 27C112 28 92 35 77 36C70 36 65 31 61 25C57 18 63 12 68 16C70 18 70 21 70 23" w={1.2} />
    </>
  ),
  butterflies: (<><Butterfly x={54} y={22} turn={24} k={1} i={0} /><Butterfly x={88} y={37} turn={-28} k={0.86} i={3} /></>),
  bow: <Line d="M57 44C62 38 66 34 70 31C81 22 99 17 99 27C99 37 80 34 70 30C60 26 41 23 41 32C41 41 60 37 70 30C76 26 82 25 86 24" w={2.4} />,
  flower: <Line d={bloom(6, 8.4, 4.7)} w={2} />,
  rings: (<><Line d="M57 12a18 18 0 1 1-.01 0" w={1.1} /><Line d="M83 12a18 18 0 1 1-.01 0" i={4} w={1.1} /></>),
  spark: (
    <g className={s.twinkle}>
      {["M70 22V9", "M78 30h13", "M70 38v13", "M62 30H49"].map((d, i) => <Line key={d} d={d} i={i * 2} w={1.2} />)}
    </g>
  ),
  twig: (
    <>
      <Line d="M76 49C62 40 55 32 55 23c0-7 5-11 10-11 5 0 9 3 10 8 1-5 5-8 10-8 6 0 11 5 11 12 0 9-8 17-21 25" w={1.2} />
      {["M55 38C48 38 42 34 38 29", "M50 37C46 40 42 41 37 40", "M54 25C49 24 46 20 45 14", "M50 22C46 23 42 22 39 19"].map((d, i) => <Line key={d} d={d} i={i + 6} w={1.1} />)}
      {[[37, 28], [36, 40], [45, 12], [38, 18], [43, 34]].map(([x, y], i) => <Fill key={x + y * 99} d={`M${x - 1.8} ${y}a1.8 1.8 0 1 1 0 .01Z`} i={i + 9} />)}
    </>
  ),
  clover: (<><Line d={bloom(4, 7, 5.9)} w={2} /><Line d="M75 36C77 42 80 46 86 48" i={7} w={2} /></>),
  laurel: (<><Sprig flip /><Sprig /></>),
  loop: <Line d="M57 50C68 47 86 34 88 23C90 12 77 6 70 19C63 6 50 12 52 23C54 34 72 47 83 50" w={2.6} />,
  branch: (
    <>
      <Line d={TWIG} w={1.1} />
      <Line d="M118 47C100 27 86 22 70 22" w={1.1} />
      {[false, true].map((flip) => (
        <g key={String(flip)} transform={flip ? "matrix(-1 0 0 1 140 0)" : undefined}>
          {["M34 35C32 30 28 27 24 27", "M34 35C40 35 45 38 47 42", "M46 27C45 21 41 17 37 16", "M46 27C52 28 56 31 58 35", "M58 23C58 18 56 14 53 12"].map((d, i) => <Line key={d} d={d} i={i + 4} w={1} />)}
          {[[24, 27], [47, 42], [37, 16], [58, 35], [53, 12], [22, 47]].map(([x, y], i) => <Fill key={x} d={`M${x} ${y}m-2.200 0a2.200 1.600 0 1 0 4.400 0a2.200 1.600 0 1 0-4.400 0Z`} i={i + 7} />)}
        </g>
      ))}
    </>
  ),
  ribbon: (
    <>
      <Line d="M70 19C62 10 45 7 46 15C47 23 61 22 70 19C78 15 95 7 95 14C95 22 80 22 70 19" w={3.4} />
      <Line d="M70 19C61 23 52 29 51 40" i={6} w={3.4} />
      <Line d="M70 19C79 25 90 28 86 36C82 42 85 47 91 51" i={6} w={3.4} />
    </>
  ),
  leaf: (<><Line d="M70 50C57 39 54 24 70 9C86 24 83 39 70 50" w={2} /><Line d="M70 54V20M70 40l7-7M70 34l-6-6" i={7} w={1.4} /></>),
  snow: (
    <g className={s.drift}>
      {[0, 60, 120, 180, 240, 300].map((a, i) => <g key={a} transform={`rotate(${a} 70 30)`}><Line d="M70 30V9M70 16l-5-5M70 16l5-5M70 22l-4-4M70 22l4-4" i={i} w={1.4} /></g>)}
    </g>
  ),
  balloon: (
    <g className={s.bob}>
      <Line d="M62 34C53 31 49 24 50 17C51 9 57 4 63 5C71 6 75 13 74 20C73 28 69 34 62 34L60 38H65L62 34" w={1.8} />
      <Line d="M82 38C75 35 72 29 73 23M74 21C77 14 82 12 86 13C93 15 95 22 93 28C91 35 87 38 82 38L80 42H85L82 38" i={3} w={1.8} />
      <Line d="M62 38C62 46 70 48 72 57M82 42C82 48 74 50 72 57" i={7} w={1.2} />
    </g>
  ),
  knot: (
    <g transform="rotate(45 70 30)">
      <Line d="M58 18H82V42H58ZM58 26H82M58 34H82M66 18V42M74 18V42" w={1.8} />
      <Line d="M66 18V14A4 4 0 0 1 74 14V18M66 42V46A4 4 0 0 0 74 46V42M58 26H54A4 4 0 0 0 54 34H58M82 26H86A4 4 0 0 1 86 34H82" i={6} w={1.8} />
    </g>
  ),
  gleam: (
    <>
      <Line d="M52 30H8" w={0.7} /><Line d="M88 30H132" w={0.7} />
      <g className={s.twinkle}><Line d="M70 42C70 34 74 31 82 30C74 29 70 26 70 18C70 26 66 29 58 30C66 31 70 34 70 42Z" i={4} w={1.1} /></g>
    </>
  ),
};

export const Mark = ({ id, className }: { id: MarkId; className?: string }) => (
  <svg viewBox="0 0 140 60" className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{marks[id]}</svg>
);

/** Хоног тоолох цэцгэн хүрээ. Цэцэг бүр тойрч нэг нэгээр дэлгэрнэ. */
export function Wreath({ className }: { className?: string }) {
  const PETAL = "M0 0C-3-3-3-8 0-10C3-8 3-3 0 0Z";
  return (
    <svg viewBox="0 0 160 160" className={className} fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M80 18a62 62 0 1 1-.01 0" pathLength={1} className={s.stroke} style={at(0)} strokeWidth={0.8} />
      {Array.from({ length: 20 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 18} 80 80) translate(80 18)`}>
          {i % 2 === 0
            ? <Fill d={`${PETAL}M-1-1C-5-2-8-5-8-8C-5-8-2-5-1-1ZM1-1C5-2 8-5 8-8C5-8 2-5 1-1Z`} i={i} />
            : <Fill d="M0 0C3-5 8-6 11-4C9 0 4 2 0 0ZM0 0C3 5 8 6 11 4C9 0 4-1 0 0Z" i={i} transform="rotate(180)" />}
          <Fill d="M9-9a1 1 0 1 1 0 .01Z" i={i} />
        </g>
      ))}
    </svg>
  );
}

/** Нэмэлт хуудасны дээрх дөрвөн үзүүрт од. */
export const Star = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" width="32" height="32" className={className} fill="currentColor" aria-hidden="true"><path d="M12 0c.9 7.800 3.400 10.900 12 12-8.600 1.100-11.100 4.200-12 12-.9-7.800-3.400-10.900-12-12C8.600 10.900 11.100 7.800 12 0Z" /></svg>
);
