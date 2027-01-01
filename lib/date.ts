export const WEEKDAYS = ["Ням", "Даваа", "Мягмар", "Лхагва", "Пүрэв", "Баасан", "Бямба"];

export function parts(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return { y, m, d, weekday: new Date(Date.UTC(y, m - 1, d)).getUTCDay() };
}

export const longDate = (date: string) => {
  const p = parts(date);
  return `${p.y} оны ${p.m}\u00a0сарын\u00a0${p.d}, ${WEEKDAYS[p.weekday]} гараг`;
};

export const dotDate = (date: string) => date.replaceAll("-", ".");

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
