/** Гараар зурсан SVG хээнүүд. Гадны зураг ашиглаагүй. */
import { Fragment, type CSSProperties, type ReactNode } from "react";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function mix(a: number[], b: number[], t: number) {
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(" ")})`;
}

type Curve = [number, number, number, number, number, number, number, number];

/** Торгон хадаг: хоёр муруйн хооронд нягт утас татаж, нугалаасыг өнгөөр гаргана. */
export function Khadag({
  from,
  to,
  viewBox,
  strands = 64,
  width = 1.5,
  folds = 3.2,
  className,
}: {
  from: Curve;
  to: Curve;
  viewBox: string;
  strands?: number;
  width?: number;
  folds?: number;
  className?: string;
}) {
  const light = [236, 245, 251];
  const deep = [92, 146, 188];
  return (
    <svg viewBox={viewBox} preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      {Array.from({ length: strands }, (_, i) => {
        const t = i / (strands - 1);
        // Дунд хэсэгтээ нарийсаж, мушгирсан мэт харагдуулна.
        const pinch = t + Math.sin(t * Math.PI * 2) * 0.07;
        const c = from.map((v, k) => lerp(v, to[k], k === 2 || k === 3 ? pinch : t).toFixed(2));
        const shade = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * folds + 0.6);
        return (
          <path
            key={i}
            d={`M${c[0]} ${c[1]}C${c[2]} ${c[3]} ${c[4]} ${c[5]} ${c[6]} ${c[7]}`}
            fill="none"
            stroke={mix(light, deep, shade * 0.82)}
            strokeWidth={width}
          />
        );
      })}
    </svg>
  );
}

/** Өлзий утас: гурав гурван шугам ээлжлэн дээгүүр, доогуур сүлжигдэнэ. */
export function Ulzii({ className, ground }: { className?: string; ground: string }) {
  const at = [20, 40, 60];
  const line = { fill: "none", stroke: "currentColor", strokeWidth: 5, strokeLinecap: "butt" as const };
  const halo = { ...line, stroke: ground, strokeWidth: 9.5 };
  const loops = [
    "M20 40V20H40", // дээд булан
    "M40 60H60V40", // доод булан
    "M40 20V12a10 10 0 0 1 20 0V20",
    "M20 60V68a10 10 0 0 0 20 0V60",
    "M20 40H12a10 10 0 0 0 0 20H20",
    "M60 20H68a10 10 0 0 1 0 20H60",
  ];
  return (
    <svg viewBox="-17 -17 114 114" className={className} aria-hidden="true">
      <g transform="rotate(45 40 40)">
        {loops.map((d) => (
          <path key={d} d={d} {...line} />
        ))}
        {at.map((y) => (
          <path key={y} d={`M20 ${y}H60`} {...line} />
        ))}
        {at.map((x) => (
          <path key={x} d={`M${x} 20V60`} {...line} />
        ))}
        {at.flatMap((x, i) =>
          at.map((y, j) => {
            const corner = (i === 0 && j === 0) || (i === 2 && j === 2);
            if (corner) return null;
            const over =
              (i + j) % 2 === 0 ? `M${x} ${y - 7}V${y + 7}` : `M${x - 7} ${y}H${x + 7}`;
            return (
              <g key={`${x}-${y}`}>
                <path d={over} {...halo} />
                <path d={over} {...line} strokeWidth={5} />
              </g>
            );
          }),
        )}
      </g>
    </svg>
  );
}

/** Зураг тойрсон хоёр нимгэн тууз. */
export function Ribbon({ className }: { className?: string }) {
  const lines = ["M43-4C46 14 52 28 54 40C56 26 63 12 73-6", "M46-4C49 12 53 26 55 40C58 26 66 10 77-6", "M-4 128C22 158 52 186 72 226", "M-4 133C24 160 50 190 66 226", "M104 130C88 158 68 190 58 226", "M104 136C90 164 72 194 64 226"];
  return (
    <svg viewBox="0 0 100 217" preserveAspectRatio="xMidYMid slice" className={className} fill="none" stroke="#fff" strokeWidth="0.75" aria-hidden="true">
      {lines.map((d) => <path key={d} d={d} pathLength={1} data-ink="" />)}
    </svg>
  );
}

const pen = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export function Balloons({ className }: { className?: string }) {
  const all = [
    { x: 58, y: 34, r: 19, c: "#f3b5a5" },
    { x: 104, y: 30, r: 20, c: "#f6d27a" },
    { x: 34, y: 70, r: 19, c: "#a9cfe0" },
    { x: 82, y: 66, r: 22, c: "#e88d80" },
    { x: 128, y: 70, r: 19, c: "#b9d3a4" },
    { x: 58, y: 100, r: 18, c: "#d6bfe2" },
    { x: 106, y: 104, r: 19, c: "#8fb8d8" },
  ];
  return (
    <svg viewBox="0 0 160 210" className={className} aria-hidden="true">
      {all.map((b) => <path key={`s${b.x}-${b.y}`} d={`M${b.x} ${b.y + b.r * 1.2}C${b.x} ${b.y + 60} 82 150 82 176`} {...pen} strokeWidth={1.1} />)}
      {all.map((b) => (
        <g key={`${b.x}-${b.y}`}>
          <path d={`M${b.x - 3} ${b.y + b.r * 1.32}l3-4 3 4Z`} {...pen} fill={b.c} />
          <ellipse cx={b.x} cy={b.y} rx={b.r} ry={b.r * 1.18} {...pen} fill={b.c} />
          <path d={`M${b.x - b.r * 0.55} ${b.y - b.r * 0.2}c0-6 3-10 7-12`} {...pen} stroke="#fff" strokeWidth={2.4} />
        </g>
      ))}
      <path d="M82 176c-12-10-24-6-20 1 3 6 13 4 20-1Zm0 0c12-10 24-6 20 1-3 6-13 4-20-1Z" {...pen} fill="#f3b5a5" />
      <path d="M82 176c-3 9-8 16-13 22M82 176c3 9 7 16 12 21" {...pen} />
    </svg>
  );
}

const fir = (x: number, base: number, h: number) => {
  const w = h * 0.27;
  const tier = (k: number, half: number) => `${(x + half).toFixed(1)} ${(base - h * k).toFixed(1)}`;
  return `M${x} ${base - h}L${tier(0.66, w * 0.5)}L${tier(0.66, w * 0.28)}L${tier(0.34, w * 0.78)}L${tier(0.34, w * 0.46)}L${tier(0.03, w)}L${tier(0.03, -w)}L${tier(0.34, -w * 0.46)}L${tier(0.34, -w * 0.78)}L${tier(0.66, -w * 0.28)}L${tier(0.66, -w * 0.5)}Z`;
};

/** Сартай шөнө, цастай гацуур ой. */
export function SnowScene({ className }: { className?: string }) {
  const back = [4, 15, 24, 35, 47, 58, 69, 80, 91, 99].map((x, i) => fir(x, 168, 34 + ((i * 17) % 23)));
  const front = [[8, 60], [27, 42], [78, 48], [95, 66]].map(([x, h]) => fir(x, 190, h));
  return (
    <svg viewBox="0 0 100 217" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      <defs><linearGradient id="winter" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#14233b" /><stop offset="0.72" stopColor="#4a6688" /></linearGradient></defs>
      <rect width="100" height="217" fill="url(#winter)" />
      <circle cx="75" cy="131" r="8" fill="#f4ecd2" />
      <path d={back.join("")} fill="#35506f" />
      <path d="M0 164C20 156 38 168 58 162S88 158 100 163V217H0Z" fill="#6f8aa8" />
      <path d={front.join("")} fill="#1c3049" />
      <path d="M0 186C22 178 44 190 64 184S90 182 100 186V217H0Z" fill="#33496a" />
      {Array.from({ length: 46 }, (_, i) => {
        const at = (k: number) => { const v = Math.sin(i * 71.3 + k * 19.7) * 9341.7; return v - Math.floor(v); };
        return <circle key={i} cx={(at(1) * 100).toFixed(1)} cy={(at(2) * 180).toFixed(1)} r={(0.35 + at(3) * 0.75).toFixed(2)} fill="#fff" opacity="0.8" />;
      })}
    </svg>
  );
}

/** Сэвлэгтэй хүүхэд, хадаг уясан хайч. */
export function ScissorsDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 170 150" className={className} aria-hidden="true">
      {/* хүүхэд */}
      <path d="M22 146c2-22 14-32 36-32s34 10 36 32Z" {...pen} fill="#c8553d" />
      <path d="M58 114l12 32M46 117c4 6 20 6 24 0" {...pen} stroke="#f2c14e" strokeWidth={2.600} />
      <circle cx="26" cy="83" r="7" {...pen} fill="#fbdcc4" />
      <circle cx="90" cy="83" r="7" {...pen} fill="#fbdcc4" />
      <circle cx="58" cy="78" r="33" {...pen} fill="#fbdcc4" />
      <path d="M40 51c2-16 12-24 20-27-2 5 0 8 3 10 5-4 8-5 12-5-3 5-2 8 0 11 2 4 2 8 1 11-10-6-26-6-36 0Z" {...pen} fill="#2c2520" />
      <path d="M44 78c2-3 6-3 8 0M65 78c2-3 6-3 8 0M50 91c4 6 13 6 17 0" {...pen} />
      <circle cx="40" cy="89" r="4.500" fill="#f2a58e" opacity="0.8" />
      <circle cx="77" cy="89" r="4.500" fill="#f2a58e" opacity="0.8" />
      {/* хайч */}
      <g transform="rotate(-24 128 60)">
        <path d="M124 62 118 14c-1-6 5-6 6-1l8 48ZM132 62l6-48c1-6-5-6-6-1l-8 48Z" {...pen} fill="#e9edf0" />
        <circle cx="128" cy="60" r="2.200" fill="currentColor" />
        <path d="M125 65c-3 6-7 6-11 9-7 6-4 19 5 19 9 0 9-10 9-17M131 65c3 6 7 6 11 9 7 6 4 19-5 19-9 0-9-10-9-17" {...pen} strokeWidth={2.600} />
      </g>
      {/* хадаг */}
      <path d="M139 86c-10 3-13 12-9 20 4 9 1 17-5 24 9 1 15-4 16-12 1-9-5-14-2-24ZM141 86c8 6 9 14 8 21-1 8 3 15 10 19-8 5-17 2-20-6-3-9 3-17 0-27Z" {...pen} fill="#8fbcdc" />
      <path d="M133 82c4-3 11-2 13 2 1 4-9 7-13 4-2-1-2-4 0-6Z" {...pen} fill="#a9cfe8" />
      <path d="M104 30l-5-4M103 40h-7M108 22l-3-6" {...pen} />
    </svg>
  );
}

/** Гэр, нар, дээлтэй хос. */
export function CoupleDoodle({ className }: { className?: string }) {
  const ink = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <svg viewBox="0 0 160 150" className={className} aria-hidden="true">
      <circle cx="124" cy="26" r="13" fill="#f6b73c" />
      <path d="M124 6v-4M124 50v-4M104 26h-4M148 26h-4M110 12l-3-3M141 43l-3-3M110 40l-3 3M141 9l-3 3" {...ink} stroke="#d98c12" />
      {/* гэр */}
      <path d="M12 118V84c0-2 1-3 3-4l31-20h12l31 20c2 1 3 2 3 4v34Z" {...ink} fill="#fff" />
      <path d="M12 84c24 5 56 5 80 0M45 60c0-5 14-5 14 0M12 101c24 4 56 4 80 0" {...ink} />
      <path d="M43 118V92h18v26" {...ink} fill="#c2410c" />
      <path d="M52 92v26" {...ink} stroke="#fffaf0" />
      <path d="M52 56V44M52 44c4-3 1-6 5-9" {...ink} />
      {/* сүйт залуу */}
      <path d="M100 138l3-34c1-7 17-7 18 0l3 34Z" {...ink} fill="#2f6690" />
      <path d="M101 122h22" {...ink} stroke="#f6b73c" strokeWidth={3.2} />
      <circle cx="112" cy="89" r="8.5" {...ink} fill="#fff" />
      <path d="M102 85c1-9 19-9 20 0ZM112 78v-4" {...ink} fill="#23211d" />
      <path d="M109 90v.4M115 90v.4M110 93.500c1 1 3 1 4 0" {...ink} />
      {/* сүйт бүсгүй */}
      <path d="M126 138l4-31c1-7 15-7 16 0l5 31Z" {...ink} fill="#fbe3d6" />
      <path d="M128 123h20" {...ink} stroke="#c2410c" strokeWidth={3.2} />
      <circle cx="138" cy="92" r="8" {...ink} fill="#fff" />
      <path d="M130 90c0-11 16-11 16 0-4-3-11-3-16 0ZM130 91c-2 5-2 10-1 14M146 91c2 5 2 10 1 14" {...ink} />
      <path d="M135 93v.4M141 93v.4M136 96.500c1 1 3 1 4 0" {...ink} />
      <path d="M121 110c3 5 6 5 9 1" {...ink} />
      <path d="M4 139c40-3 96 2 152-1M22 146c20-2 40 1 62 0" {...ink} />
      <path d="M125.500 70c-3-5-9-1-5 3l5 5 5-5c4-4-2-8-5-3Z" fill="#c2410c" />
    </svg>
  );
}

const ICONS = {
  phone: "M5 3h4l1.500 5-2.500 2a13 13 0 0 0 6 6l2-2.500 5 1.500v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z",
  message: "M4 5h16v11H9l-5 4V5Z",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  pin: "M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11Zm0-8.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  up: "M6 18 18 6M8 6h10v10",
  down: "m5 9 7 7 7-7",
  car: "M4 16v-4l2-6h12l2 6v4M4 16h16v3h-3v-3M4 16v3h3v-3M4 12h16",
  bus: "M5 4h14v13H5zM5 11h14M8 17v3M16 17v3M8.500 14h.010M15.500 14h.010",
  parking: "M4 4h16v16H4zM10 17V7h3a3 3 0 0 1 0 6h-3",
  play: "M8 5v14l11-7Z",
  pause: "M8 5v14M16 5v14",
  phoneFrame: "M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM10.500 18h3",
  envelope: "M3 6h18v12H3zM3 7l9 7 9-7",
  number: "M9 4 7 20M17 4l-2 16M4 9h16M3.500 15h16",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5",
  family: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM16.500 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5ZM2.500 20c0-4 2-6 5.500-6s5.500 2 5.500 6M15.500 15c3.500-.500 6 1.500 6 5",
  person: "M12 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM5 20c0-4 3-6 7-6s7 2 7 6",
  path: "M6 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM18 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM8 6h7a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h7",
  photo: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 9h.010",
  gift: "M4 9h16v4H4zM5.500 13v7h13v-7M12 9v11M12 9C8 9 7 4 9.500 4S12 9 12 9ZM12 9c4 0 5-5 2.500-5S12 9 12 9Z",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5M12 8h.010",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.500 2",
  pen: "M4 20l1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3",
  check: "M4 5h16v15H4zM8 12.500l3 3 5.500-6",
  glass: "M7 3h10l-1 7a4 4 0 0 1-8 0L7 3ZM12 14v6M8.500 20.500h7M7.500 7h9",
  link: "M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1",
  sparkle: "M12 3c.8 6 3 8.200 9 9-6 .8-8.200 3-9 9-.8-6-3-8.200-9-9 6-.8 8.200-3 9-9Z",
  timer: "M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 9v4M9 2h6M18.500 6l1.500-1.500",
  heart: "M12 20C6 16 3 12.500 3 9a4.500 4.500 0 0 1 9-1.500A4.500 4.500 0 0 1 21 9c0 3.500-3 7-9 11Z",
} as const;
export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={name === "play" ? "currentColor" : "none"} stroke="currentColor" strokeWidth={name === "pause" ? 3 : 1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

/**
 * Нэрсийг цэг, зураас, зүрхээр зааглана. Тэмдэг нь хоосон зайны дэвсгэр тул мөр хуваагдахад
 * зайтайгаа хамт алга болж, нэр бүр мөрөндөө голлоно.
 */
export const Joined = ({ items, by, line }: { items: ReactNode[]; by: string; line?: number }) =>
  items.map((x, i) => <Fragment key={i}>{i > 0 && <span className={by} data-gap="" data-line={line}>{" "}</span>}<span style={{ display: "inline-block", maxWidth: "100%" }}>{x}</span></Fragment>);

/** Үсэг үсгээрээ тодрох нэр. Үг дундаасаа тасрахгүй, дэлгэц уншигч бүтнээр нь уншина. from = эхний үсгийн дараалал. */
export function Letters({ text, from = 0 }: { text: string; from?: number }) {
  let n = from;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, w) => (
          <Fragment key={w}>{w > 0 && " "}<span style={{ display: "inline-block", maxWidth: "100%" }}>{Array.from(word, (c, i) => <span key={i} data-letter="" style={{ "--i": n++ } as CSSProperties}>{c}</span>)}</span></Fragment>
        ))}
      </span>
    </>
  );
}

export const Heart = () => (
  <svg width="14" height="12" viewBox="0 0 14 12" fill="#333" style={{ display: "inline", verticalAlign: "-1px" }} role="img" aria-label="ба">
    <path d="M7 11.500C2.500 8.500.500 6.200.500 3.800A3.300 3.300 0 0 1 7 2.400a3.300 3.300 0 0 1 6.500 1.400c0 2.400-2 4.700-6.500 7.700Z" />
  </svg>
);
