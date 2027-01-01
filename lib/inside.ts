/** Урилгын дотор талын хэлбэрүүд. Загвар бүр өөрийн хослолтой (lib/templates.ts), захиалагч засварын хуудсандаа солино. */

/** Урилгын үгийн дээрх зураас. Зурлага нь components/invitation/marks.tsx-д. */
export const MARKS = {
  heart: "Дүүрэн зүрх",
  thread: "Нийлэх утас",
  butterflies: "Эрвээхэй",
  bow: "Зангилаа",
  flower: "Цэцэг",
  rings: "Хос бөгж",
  spark: "Оч",
  twig: "Мөчиртэй зүрх",
  clover: "Хошоонгор",
  laurel: "Навчит хүрээ",
  loop: "Нэг зураасан зүрх",
  branch: "Мөчир",
  ribbon: "Тууз",
  leaf: "Навч",
  snow: "Цасан ширхэг",
  balloon: "Бөмбөлөг",
  knot: "Өлзий",
  gleam: "Гялбаа",
} as const;
export type MarkId = keyof typeof MARKS;

export const FAMILIES = {
  stack: "Тус тусад нь",
  center: "Голдоо, хоёр мөрөөр",
  spread: "Хоёр захад тэгшилсэн",
  inline: "Нэг мөрөнд",
  heart: "Голдоо, зүрхээр холбосон",
} as const;
export type FamilyId = keyof typeof FAMILIES;

export const GALLERIES = {
  grid: "Гурван багана",
  dots: "Нэг нэгээр, доороо цэгтэй",
  count: "Нэг нэгээр, доороо дугаартай",
  "peek-dots": "Хажуугийн зураг цухуйсан, цэгтэй",
  "peek-count": "Хажуугийн зураг цухуйсан, дугаартай",
  "full-count": "Дэлгэц дүүрэн, дугаартай",
} as const;
export type GalleryId = keyof typeof GALLERIES;

export type Inside = { mark: MarkId; family: FamilyId; gallery: GalleryId };
/** Захиалагчийн сонголт. Хоосон бол загварынх нь. */
export type InsideChoice = { [K in keyof Inside]: Inside[K] | "" };

export const insideOf = (template: Inside, choice: InsideChoice): Inside => ({
  mark: choice.mark || template.mark,
  family: choice.family || template.family,
  gallery: choice.gallery || template.gallery,
});
