/**
 * Урилгын өнгө. wash = нүүрний дэвсгэр, хүрээ, button = товч, deep = өнгөтэй бичиг.
 * Дотор талын дэвсгэрүүд: t8 гэр бүл ба байршил, t20 тухай ба ерөөл, t57 мэдээлэл, paper захидал, main хоног тоолох хүрээ, end төгсгөл.
 */
type Tone = Record<"name" | "wash" | "button" | "deep" | "t8" | "t20" | "t57" | "paper" | "main" | "end", string>;

/** OKLCH-ээс hex: хуучин утасны хөтөч oklch() ойлгодоггүй. */
function hex(l: number, c: number, hue: number): string {
  const [a, b] = [c * Math.cos((hue * Math.PI) / 180), c * Math.sin((hue * Math.PI) / 180)];
  const x = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const y = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const z = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
    -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
    -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,
  ];
  return `#${rgb.map((v) => Math.round(255 * Math.min(1, Math.max(0, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055))).toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Бүх өнгө ижил гэрэлтэй, зөвхөн өнгөний байр (hue), ханалт (chroma) нь ялгаатай. Тиймээс аль нь ч хурц харагдахгүй.
 * chroma 0.06-аас хэтрэхгүй (tests/validate.test.ts). light нь зөвхөн нүүрний дэвсгэрийг цайруулна.
 */
const tone = (name: string, hue: number, chroma: number, light = 0.79): Tone => ({
  name,
  wash: hex(light, chroma, hue),
  button: hex(0.595, chroma * 1.2, hue),
  deep: hex(0.47, chroma * 1.25, hue),
  t8: hex(0.967, chroma * 0.18, hue),
  t20: hex(0.937, chroma * 0.36, hue),
  t57: hex(0.872, chroma * 0.62, hue),
  paper: hex(0.955, chroma * 0.16, hue),
  main: hex(0.685, chroma * 1.15, hue),
  end: hex(0.55, chroma, hue),
});

/** Гулсуур дээрх дараалал: ягаанаас хөх, ногоон, шар, шаргал руу зөөлөн шилжинэ. */
export const TONES = {
  wine: tone("Хүрэн улаан", 15, 0.06, 0.74),
  rose: tone("Сарнай", 12, 0.05, 0.77),
  pink: tone("Ягаан", 5, 0.055),
  blush: tone("Цайвар ягаан", 2, 0.04, 0.83),
  orchid: tone("Цахирмаа", 345, 0.048),
  mauve: tone("Голт бор", 327, 0.05, 0.78),
  lilac: tone("Голт бор цэцэг", 314, 0.045, 0.81),
  lavender: tone("Нил ягаан", 301, 0.05, 0.77),
  iris: tone("Цахилдаг", 286, 0.045, 0.79),
  dusk: tone("Үдшийн хөх", 272, 0.045, 0.76),
  blue: tone("Хөх", 252, 0.045, 0.77),
  sky: tone("Тэнгэрийн хөх", 236, 0.045, 0.82),
  mist: tone("Манан хөх", 228, 0.022, 0.79),
  lake: tone("Нуурын хөх", 212, 0.042, 0.78),
  turquoise: tone("Оюу", 190, 0.042, 0.8),
  mint: tone("Гаа", 166, 0.04, 0.83),
  sage: tone("Агь", 148, 0.028, 0.78),
  green: tone("Ногоон", 130, 0.05, 0.77),
  moss: tone("Хөвд", 118, 0.038, 0.75),
  olive: tone("Чидун ногоон", 107, 0.05, 0.8),
  butter: tone("Цөцгийн тос", 97, 0.055, 0.86),
  gold: tone("Алтан шар", 90, 0.06, 0.79),
  honey: tone("Зөгийн бал", 80, 0.055, 0.83),
  clay: tone("Улбар шар", 60, 0.06, 0.79),
  apricot: tone("Гүйлс", 54, 0.05, 0.84),
  peach: tone("Тоор", 38, 0.05, 0.82),
  coral: tone("Шүр", 26, 0.06, 0.78),
  cocoa: tone("Какао", 42, 0.032, 0.72),
  latte: tone("Сүүтэй цай", 60, 0.03, 0.825),
  beige: tone("Шаргал", 78, 0.038, 0.79),
  sand: tone("Элс", 88, 0.026, 0.84),
  pearl: tone("Сувд", 50, 0.01, 0.82),
  stone: tone("Саарал", 260, 0.004, 0.77),
} as const;

export type ToneId = keyof typeof TONES;
export const TONE_IDS = Object.keys(TONES) as ToneId[];
export const isToneId = (v: unknown): v is ToneId => typeof v === "string" && Object.hasOwn(TONES, v);
