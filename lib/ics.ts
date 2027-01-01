import { startsAt } from "./date.ts";

const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, "");
const escape = (v: string) => v.replace(/([\\;,])/g, "\\$1").replace(/\r?\n/g, "\\n");

/** RFC 5545: мөр 75 байтаас хэтрэхгүй. Кирилл үсэг 2 байт. */
function fold(line: string): string {
  const out: string[] = [];
  let row = "";
  let size = 0;
  for (const c of line) {
    const n = new TextEncoder().encode(c).length;
    if (size + n > 73) {
      out.push(row);
      row = " ";
      size = 1;
    }
    row += c;
    size += n;
  }
  return [...out, row].join("\r\n");
}

/** Утасны хуанлид нэмэх үйл явдал. Цаггүй бол бүтэн өдөр. */
export function icsEvent(e: { id: string; title: string; date: string; time: string; place: string; url: string }): string {
  const start = startsAt(e.date, e.time);
  const next = new Date(Date.parse(`${e.date}T00:00:00Z`) + 86400_000).toISOString().slice(0, 10);
  const when = e.time
    ? [`DTSTART:${stamp(start)}`, `DTEND:${stamp(start + 3 * 3600_000)}`]
    : [`DTSTART;VALUE=DATE:${e.date.replaceAll("-", "")}`, `DTEND;VALUE=DATE:${next.replaceAll("-", "")}`];
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Online Urilga//MN", "BEGIN:VEVENT",
    `UID:${e.id}@online-urilga`, `DTSTAMP:${stamp(start)}`, ...when,
    `SUMMARY:${escape(e.title)}`, ...(e.place ? [`LOCATION:${escape(e.place)}`] : []), `URL:${e.url}`,
    "END:VEVENT", "END:VCALENDAR",
  ].map(fold).join("\r\n") + "\r\n";
}
