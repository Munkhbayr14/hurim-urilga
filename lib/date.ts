import type { InvitationData } from "./types.ts";

export const WEEKDAYS = ["Ням", "Даваа", "Мягмар", "Лхагва", "Пүрэв", "Баасан", "Бямба"];

export function parts(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return { y, m, d, weekday: new Date(Date.UTC(y, m - 1, d)).getUTCDay() };
}

/** 2027.06.19 */
export const dotDate = (date: string) => date.replaceAll("-", ".");

/** 2027.06.19, Бямба гараг */
export const longDate = (date: string) => `${dotDate(date)}, ${WEEKDAYS[parts(date).weekday]}\u00a0гараг`;

/** Эхлэх мөч. Монгол орон UTC+8, зуны цаггүй. */
export const startsAt = (date: string, time: string) =>
  new Date(`${date}T${time || "00:00"}:00+08:00`).getTime();

/** Даваагаас эхэлсэн сарын хүснэгт. Хоосон нүд нь null. */
export function monthGrid(date: string): (number | null)[] {
  const { y, m } = parts(date);
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return [...Array<null>(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
}

export const timeAgoDate = (ms: number) =>
  new Date(ms + 8 * 3600_000).toISOString().slice(0, 16).replace("T", " ").replaceAll("-", ".");

/** Улаанбаатарын өдрөөр хэдэн хоног үлдсэн. Өнгөрсөн бол сөрөг. */
export const daysLeft = (date: string, now: number) =>
  Math.round(Date.parse(`${date}T00:00:00Z`) / 86400_000) - Math.floor((now + 8 * 3600_000) / 86400_000);

type Days = Pick<InvitationData, "date" | "reception" | "show">;

/** Баяраас хойш хэд хоногийн дараа урилга хаагдаж, оруулсан мэдээлэл нь устах вэ. */
export const CLOSE_DAYS = 7;

/** Огноогүй, төлөөгүй орхисон ноорог сүүлийн засвараасаа хойш хэд хоноод устах вэ. */
export const DRAFT_DAYS = 30;

/** Баяр, хүлээн авалтын сүүлийнх нь. Огноогүй бол хоосон. */
export const lastDay = (d: Days): string => [d.date, d.show.reception ? d.reception.date : ""].sort().at(-1)!;

/** Урилга зочдод хаагдах өдөр. Огноогүй бол хоосон. */
export function closingDate(d: Days): string {
  const last = lastDay(d);
  return last && new Date(Date.parse(`${last}T00:00:00Z`) + CLOSE_DAYS * 86400_000).toISOString().slice(0, 10);
}

/** Хаагдсаны дараа линкээр ороход талархлын үг гарна. Мэдээллийг нь lib/cleanup.ts устгана. */
export const isClosed = (d: Days, now = Date.now()) => {
  const end = closingDate(d);
  return !!end && now >= startsAt(end, "");
};
