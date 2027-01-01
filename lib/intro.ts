import { CATEGORIES } from "./categories.ts";
import { TEMPLATES, type TemplateId } from "./templates.ts";
import type { InvitationData } from "./types.ts";

/** Урилга нээгдэхэд гараар бичигдэх үгийн хэв маягууд. Фонтын өгөгдөл нь lib/handwriting/*.json-д. */
export const INTROS = {
  A: { name: "Уран бичлэг", phrase: "Celebrate\nwith us", color: "#ffffff", size: 74, lines: 2, latin: "pinyon", cyrillic: "great-vibes" },
  B: { name: "Нимгэн зураас", phrase: "Happily\never after", color: "#f9b9cd", size: 74, lines: 2, latin: "sacramento", cyrillic: "bad-script" },
  C: { name: "Гарын үсэг", phrase: "Welcome to\nour wedding", color: "#d3c4f5", size: 96, lines: 2, latin: "delafield", cyrillic: "comforter" },
  D: { name: "Бийр", phrase: "We are\ngetting married", color: "#9ccbf5", size: 56, lines: 2, latin: "kaushan", cyrillic: "pacifico" },
  E: { name: "Үзэг, ногоон", phrase: "Тавтай морил", color: "#c3dcae", size: 44, lines: 1, latin: "caveat", cyrillic: "caveat" },
  F: { name: "Үзэг, шаргал", phrase: "Бид гэрлэж байна", color: "#eed7b6", size: 36, lines: 1, latin: "bad-script", cyrillic: "bad-script" },
} as const;
export type IntroStyle = keyof typeof INTROS;

export const introStyleOf = (id: TemplateId, choice: IntroStyle | "" | undefined): IntroStyle => choice || TEMPLATES[id].intro;

/** Хэв маягийн өөрийнх нь үг. Хуримаас бусад төрөлд хуримын үг гарахгүй. */
export function introPhrase(id: TemplateId, choice: IntroStyle | "" | undefined): string {
  const style = introStyleOf(id, choice);
  const c = CATEGORIES[TEMPLATES[id].category];
  return c.id === "wedding" || style === "A" ? INTROS[style].phrase : c.intro;
}

/** Загвар, хэв маяг солиход захиалагч өөрөө бичээгүй үг л дагаж солигдоно. */
export function followIntro(from: [TemplateId, IntroStyle | ""], to: [TemplateId, IntroStyle | ""], data: InvitationData): InvitationData {
  return { ...data, introStyle: to[1], intro: data.intro === introPhrase(...from) ? introPhrase(...to) : data.intro };
}
