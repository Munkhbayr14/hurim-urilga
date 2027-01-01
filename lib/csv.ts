import { timeAgoDate } from "./date.ts";
import type { Rsvp, Wish } from "./types.ts";

/** Excel томьёо гэж уншихаас сэргийлж = + - @-ээр эхэлсэн үгийн өмнө ' тавина. */
const cell = (v: string | number) => `"${String(v).replace(/^[=+\-@\t]/, "'$&").replaceAll('"', '""')}"`;

/** Зочдын хариу, ерөөлийг Excel, Google Sheets дээр нээгдэх нэг хүснэгт болгоно. sides: сүйт хосын аль талын зочин гэдэг багана. */
export function guestsCsv(rsvps: Rsvp[], wishes: Wish[], sides: boolean): string {
  const row = (kind: string, name: string, side: string, coming: string, guests: number | string, said: string, at: number) =>
    [kind, name, ...(sides ? [side] : []), coming, guests, said, timeAgoDate(at)].map(cell).join(",");
  return (
    "\uFEFF" +
    [
      ["Төрөл", "Нэр", ...(sides ? ["Тал"] : []), "Ирэх эсэх", "Хүний тоо", "Үг", "Огноо"].map(cell).join(","),
      ...rsvps.map((r) => row("Хариу", r.name, r.side === "groom" ? "Сүйт залуу" : "Сүйт бүсгүй", r.attending ? "Ирнэ" : "Ирж чадахгүй", r.guests, r.note, r.createdAt)),
      ...wishes.map((w) => row("Ерөөл", w.name, "", "", "", w.message, w.createdAt)),
    ].join("\r\n")
  );
}
