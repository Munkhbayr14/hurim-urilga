/**
 * Загваруудын үндсэн фонт нь Raleway: covers.module.css, invitation.module.css-ийн эхэнд.
 * Захиалагчийн сонгох үсгийн фонтууд. Файл нь app/fonts.ts-д.
 * script бол зөвхөн нэр, гарчиг солигдоно: жижиг бичвэр нь гар бичмэлээр уншигдахгүй.
 * size = x үсгийн өндөр (font-size-adjust). Фонт бүр нүдэнд ойролцоо хэмжээтэй харагдана.
 */
export const FONTS = {
  soft: { name: "Зөөлөн", family: "--font-shantell-sans", body: "--font-text", size: null, script: false },
  comfortaa: { name: "Дугуй", family: "--font-comfortaa", size: 0.49, script: false },
  pangolin: { name: "Хүүхдийн", family: "--font-pangolin", size: 0.5, script: false },
  badscript: { name: "Нарийн бичмэл", family: "--font-script", size: null, script: true },
  caveat: { name: "Гар бичмэл", family: "--font-caveat", size: 0.52, script: true },
  pacifico: { name: "Бийр бичмэл", family: "--font-pacifico", size: 0.44, script: true },
  kurale: { name: "Уран", family: "--font-kurale", size: null, script: false },
  cormorant: { name: "Сонгодог", family: "--font-cormorant", size: 0.44, script: false },
  playfair: { name: "Тансаг", family: "--font-playfair", size: 0.44, script: false },
  forum: { name: "Хээнцэр", family: "--font-forum", size: 0.46, script: false },
  raleway: { name: "Цэвэрхэн", family: "--font-raleway", size: 0.49, script: false },
  advent: { name: "Нарийхан", family: "--font-advent", size: 0.52, script: false },
} as const;

export type FontId = keyof typeof FONTS;
export const FONT_IDS = Object.keys(FONTS) as FontId[];
export const isFontId = (v: unknown): v is FontId => typeof v === "string" && Object.hasOwn(FONTS, v);

/**
 * Сонгосон фонтыг урилга, нүүрт дамжуулах CSS хувьсагчууд. Хоосон бол загварын үндсэн фонт.
 * --slant: нэрийг зөвхөн үндсэн фонтоор налуулна.
 */
export function fontVars(id: FontId | ""): Record<string, string> {
  if (!id) return {};
  const { family, size, script, body = family }: { family: string; size: number | null; script: boolean; body?: string } = FONTS[id];
  const fit = String(size ?? "none");
  return {
    "--head": `var(${family})`, "--head-fit": fit, "--hand": `var(${family})`, "--slant": "normal",
    ...(!script && { "--body": `var(${body})`, "--body-fit": fit }),
  };
}
