import type { CategoryId } from "./categories.ts";
import { PRICE_MNT, SPECIAL_PRICE_MNT } from "./config.ts";
import type { FamilyId, GalleryId, Inside, MarkId } from "./inside.ts";
import type { IntroStyle } from "./intro.ts";
import type { ToneId } from "./tones.ts";

/** Нүүрний зохиомжууд. Зураглал нь components/invitation/covers.tsx, covers.module.css-д. */
export type Layout =
  | "film" | "twin" | "ribbon" | "arch" | "window" | "calm" | "ruled" | "letter"
  | "plain" | "meadow" | "round" | "curve" | "script" | "half" | "poster" | "sketch"
  | "bloom" | "silk" | "knot" | "balloons" | "snowfall" | "scissors";

type Row = {
  name: string;
  description: string;
  category: CategoryId;
  layout: Layout;
  /** Нүүрэн дээрх бичиг. Захиалагч засварын хуудсандаа өөрчилнө. */
  line: string;
  /** Жагсаалтын картын дэвсгэр */
  mat: string;
  tone: ToneId;
  /** Дотор тал: урилгын үгийн зураас, гэр бүлийн хэсэг, цомог. */
  inside: Inside;
  /** Нээлтийн үгийн хэв маяг. lib/intro.ts */
  intro: IntroStyle;
  /** Цаасан цагаан дэвсгэртэй, нарийн налуу бичигтэй дотор тал. invitation.module.css: .airy */
  airy?: true;
  /** Онцгой загвар: үнэ нь өөр (lib/config.ts) */
  special?: true;
  /** Түр үнэ, төгрөгөөр. Жинхэнэ төлбөр шалгахад л тавина, дараа нь авна. */
  testPrice?: number;
};

const inside = (mark: MarkId, family: FamilyId, gallery: GalleryId): Inside => ({ mark, family, gallery });

const ROWS = {
  // Хурим
  khustai: { name: "Хустай", description: "Хар цагаан хоёр зураг, хальсны мэдрэмж", category: "wedding", layout: "film", line: "Хуримын урилга", mat: "#d9d7d8", tone: "stone", inside: inside("heart", "stack", "grid"), intro: "A" },
  tuul: { name: "Туул", description: "Хоёр зураг, нэг өгүүлбэр", category: "wedding", layout: "twin", line: "Жаргал гэдэг нэг хүнд дахин дахин дурлахын нэр.", mat: "#cfcac4", tone: "gold", inside: inside("thread", "stack", "grid"), intro: "E" },
  khuvsgul: { name: "Хөвсгөл", description: "Дэлгэц дүүрэн зураг, урсгал зураас", category: "wedding", layout: "ribbon", line: "Бид гэрлэж байна", mat: "#e2e1dc", tone: "blue", inside: inside("butterflies", "spread", "dots"), intro: "A" },
  terelj: { name: "Тэрэлж", description: "Нуман хүрээтэй, сонгодог", category: "wedding", layout: "arch", line: "Хайраар", mat: "#eae3df", tone: "beige", inside: inside("bow", "spread", "peek-count"), intro: "F" },
  sarnai: { name: "Сарнай", description: "Гар бичмэл үгтэй, хөнгөн зөөлөн", category: "wedding", layout: "window", line: "Бидний хуримын өдөр", mat: "#e4e2e8", tone: "lavender", inside: inside("flower", "inline", "dots"), intro: "C" },
  orkhon: { name: "Орхон", description: "Энгийн цэгцтэй, намуухан", category: "wedding", layout: "calm", line: "Хуримын урилга", mat: "#e2e4e9", tone: "blue", inside: inside("rings", "center", "peek-count"), intro: "D" },
  altai: { name: "Алтай", description: "Нэг шугамтай, орчин үеийн", category: "wedding", layout: "ruled", line: "Хуримын урилга", mat: "#e8e7e2", tone: "olive", inside: inside("bow", "stack", "full-count"), intro: "E" },
  gobi: { name: "Говь", description: "Дулаан өнгөтэй, захидал маягийн", category: "wedding", layout: "letter", line: "Бид гэрлэх\nгэж байна", mat: "#ede4de", tone: "clay", inside: inside("spark", "inline", "dots"), intro: "B" },
  ulzii: { name: "Өлзий", description: "Зөвхөн хоёр нэртэй, даруухан", category: "wedding", layout: "plain", line: "Хуримын урилга", mat: "#e8e3e2", tone: "wine", inside: inside("twig", "center", "peek-count"), intro: "C" },
  zuleg: { name: "Зүлэг", description: "Дэлгэц дүүрэн зураг, цэвэрхэн бичиг", category: "wedding", layout: "meadow", line: "", mat: "#e9ebe2", tone: "green", inside: inside("clover", "center", "grid"), intro: "E" },
  tenger: { name: "Тэнгэр", description: "Том үсгээр бичсэн нэр, зууван зураг", category: "wedding", layout: "round", line: "Хуримын урилга", mat: "#e6e5e4", tone: "wine", inside: inside("laurel", "stack", "peek-count"), intro: "B" },
  tal: { name: "Тал", description: "Зөөлөн муруй хүрээ, дулаан өнгө", category: "wedding", layout: "curve", line: "", mat: "#eeebdf", tone: "clay", inside: inside("loop", "spread", "peek-count"), intro: "F" },
  khadag: { name: "Цагаан", description: "Зурган дээрх том гар бичмэл", category: "wedding", layout: "script", line: "Хоёулаа\nмөнхөд", mat: "#f7f2f1", tone: "stone", inside: inside("branch", "center", "dots"), intro: "A" },
  onon: { name: "Онон", description: "Дээр нь зураг, доор нь үг", category: "wedding", layout: "half", line: "Бидний хамгийн жаргалтай өдөр\nерөөлөө хайрлаарай.", mat: "#e7e1e8", tone: "mauve", inside: inside("ribbon", "center", "count"), intro: "B" },
  bulgan: { name: "Булган", description: "Зурагт хуудас шиг том бичигтэй", category: "wedding", layout: "poster", line: "Хамтдаа\nбаярлая", mat: "#e6ede0", tone: "olive", inside: inside("leaf", "stack", "peek-dots"), intro: "D" },
  naran: { name: "Наран", description: "Гараар зурсан хөгжилтэй хос", category: "wedding", layout: "sketch", line: "Хуримдаа урьж байна!", mat: "#e8e4e4", tone: "stone", inside: inside("laurel", "stack", "dots"), intro: "D" },
  yargui: { name: "Яргуй", description: "Нил ягаан дэлбээ, нарийхан налуу бичиг", category: "wedding", layout: "bloom", line: "Хуримын урилга\nурьж байна", mat: "#e9e4ef", tone: "lilac", inside: inside("gleam", "heart", "grid"), intro: "C", airy: true, special: true, testPrice: 100 },

  // Төрсөн өдөр
  bombolog: { name: "Бөмбөлөг", description: "Гараар зурсан өнгө өнгийн бөмбөлөг", category: "birthday", layout: "balloons", line: "Төрсөн өдөрт минь ирээрэй", mat: "#e4ebf0", tone: "blue", inside: inside("balloon", "stack", "grid"), intro: "E" },
  bayar: { name: "Баяр", description: "Дэлгэц дүүрэн зураг, том бичиг", category: "birthday", layout: "poster", line: "Хамтдаа\nбаярлая", mat: "#e2e4ec", tone: "lavender", inside: inside("spark", "center", "peek-dots"), intro: "A" },
  laa: { name: "Лаа", description: "Бялуун дээрх лааны дулаан гэрэл", category: "birthday", layout: "meadow", line: "Төрсөн өдрийн урилга", mat: "#e9e2dc", tone: "clay", inside: inside("flower", "stack", "dots"), intro: "F" },
  yagaan: { name: "Ягаан", description: "Нуман хүрээтэй зураг, гар бичмэл үг", category: "birthday", layout: "window", line: "Миний төрсөн өдөр", mat: "#f0e2e4", tone: "pink", inside: inside("ribbon", "inline", "peek-count"), intro: "B" },

  // Шинэ жил
  tsasan: { name: "Цасан", description: "Гацуур, сар, намуухан орох цас", category: "newyear", layout: "snowfall", line: "Шинэ жилийн үдэшт урьж байна", mat: "#dfe4ea", tone: "blue", inside: inside("snow", "center", "grid"), intro: "A" },
  ochir: { name: "Гялбаа", description: "Үдшийн гэрэл, урсгал зураас", category: "newyear", layout: "ribbon", line: "Шинэ оны босгон дээр", mat: "#dedbe0", tone: "stone", inside: inside("spark", "center", "full-count"), intro: "C" },
  khundaga: { name: "Хундага", description: "Дээр нь зураг, доор нь урилгын үг", category: "newyear", layout: "half", line: "Шинэ оноо\nхамтдаа угтацгаая.", mat: "#ebe5da", tone: "gold", inside: inside("laurel", "center", "peek-count"), intro: "F" },
  gatsuur: { name: "Гацуур", description: "Ногоон гацуур, сонгодог ил захидал", category: "newyear", layout: "letter", line: "Шинэ жилийн\nмэнд хүргэе", mat: "#dfe5dd", tone: "green", inside: inside("branch", "center", "dots"), intro: "E" },

  // Даахь үргээх
  khukh: { name: "Хөх хадаг", description: "Намирсан хөх торгон хадаг", category: "hair", layout: "silk", line: "Даахь үргээх ёслолын урилга", mat: "#d8e3ea", tone: "blue", inside: inside("knot", "stack", "dots"), intro: "E" },
  altan: { name: "Алтан өлзий", description: "Хүрэн улаан дэвсгэр, алтан хээ", category: "hair", layout: "knot", line: "Даахь үргээх ёслолын урилга", mat: "#e6d9d5", tone: "wine", inside: inside("knot", "center", "peek-count"), intro: "F" },
  khaich: { name: "Хайч", description: "Хадагтай хайч, инээмсэглэсэн хүүхэд", category: "hair", layout: "scissors", line: "Даахиа үргээлгэнэ шүү!", mat: "#ede6d8", tone: "clay", inside: inside("leaf", "spread", "grid"), intro: "D" },
  ulmii: { name: "Өлмий", description: "Нуман хүрээтэй, зөөлөн өнгө", category: "hair", layout: "arch", line: "Анхны үс", mat: "#ebe4e0", tone: "beige", inside: inside("flower", "stack", "peek-dots"), intro: "B" },
} as const satisfies Record<string, Row>;

export type TemplateId = keyof typeof ROWS;
export type Template = Row & { id: TemplateId };

export const TEMPLATE_IDS = Object.keys(ROWS) as TemplateId[];
export const isTemplateId = (v: unknown): v is TemplateId => typeof v === "string" && Object.hasOwn(ROWS, v);

export const TEMPLATES = Object.fromEntries(
  TEMPLATE_IDS.map((id) => [id, { ...ROWS[id], id }]),
) as Record<TemplateId, Template>;

export const TEMPLATE_LIST = TEMPLATE_IDS.map((id) => TEMPLATES[id]);
export const templatesOf = (category: CategoryId) => TEMPLATE_LIST.filter((t) => t.category === category);

/** Энэ загвартай урилгын үнэ. */
export const priceOf = (id: TemplateId) => TEMPLATES[id].testPrice ?? (TEMPLATES[id].special ? SPECIAL_PRICE_MNT : PRICE_MNT);

/** Нүүрэндээ хэдэн зураг ашигладаг вэ. */
const NO_PHOTO: Layout[] = ["plain", "sketch", "silk", "knot", "balloons", "snowfall", "scissors"];
export const photoCount = (t: Template) => (NO_PHOTO.includes(t.layout) ? 0 : t.layout === "film" || t.layout === "twin" ? 2 : 1);
