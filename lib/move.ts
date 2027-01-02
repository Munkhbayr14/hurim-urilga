import { CATEGORIES, type Category } from "./categories.ts";
import { daysLeft, longDate } from "./date.ts";
import type { InvitationData, Moved } from "./types.ts";
import { MAX_MOVES, sanitizeInvitation } from "./validate.ts";

/** Төлсний дараа өөрчилж болох цорын ганц зүйлс: өдөр, цаг, газар. Нэр, зураг, үг энд байхгүй. */
export type MovePatch = Pick<InvitationData, "date" | "time" | "venue" | "directions"> & {
  reception: Pick<InvitationData["reception"], "date" | "time" | "venue" | "address">;
  /** Хөтөлбөрийн мөр бүрийн цаг, дарааллаараа */
  program: string[];
};

export const movePatch = (d: InvitationData): MovePatch => ({
  date: d.date,
  time: d.time,
  venue: d.venue,
  directions: d.directions,
  reception: { date: d.reception.date, time: d.reception.time, venue: d.reception.venue, address: d.reception.address },
  program: d.program.map((x) => x.time),
});

export const movesLeft = (d: Pick<InvitationData, "moved">) => MAX_MOVES - (d.moved?.times ?? 0);

const obj = (v: unknown) => (v !== null && typeof v === "object" ? (v as Record<string, unknown>) : {});

/** Түгжигдсэн урилгын өдөр, цаг, газрыг солино. Өөр талбар ирсэн ч тоохгүй. */
export function moveEvent(d: InvitationData, input: unknown, id: string, now = Date.now(), c: Category = CATEGORIES.wedding): { data: InvitationData } | { error: string } {
  if (movesLeft(d) <= 0) return { error: `Өдөр, газраа ${MAX_MOVES} удаа өөрчилсөн тул дахин өөрчлөх боломжгүй.` };
  const p = obj(input);
  const party = obj(p.reception);
  const times = Array.isArray(p.program) ? p.program : [];
  const ways = Array.isArray(p.directions) ? p.directions : d.directions;
  const next = sanitizeInvitation(
    {
      ...d,
      date: p.date,
      time: p.time,
      venue: p.venue,
      directions: ways.slice(0, d.directions.length),
      program: d.program.map((x, i) => ({ ...x, time: times[i] ?? x.time })),
      reception: d.show.reception ? { ...d.reception, date: party.date, time: party.time, venue: party.venue, address: party.address } : d.reception,
    },
    id,
  );
  if (!next.date) return { error: "Өдрөө сонгоно уу." };
  if (!next.time) return { error: "Эхлэх цагаа сонгоно уу." };
  if (!next.venue.name.trim()) return { error: `${c.place}: нэрийг нь бичнэ үү.` };
  const passed = (was: string, is: string) => is !== was && !!is && daysLeft(is, now) < 0;
  if (passed(d.date, next.date) || passed(d.reception.date, next.reception.date)) return { error: "Өнгөрсөн өдөр сонгосон байна. Өдрөө шалгана уу." };

  const differs = <T extends object>(a: T, b: T, keys: (keyof T)[]) => keys.some((k) => a[k] !== b[k]);
  const changed = {
    day: next.date !== d.date,
    hour: next.time !== d.time,
    place: differs(d.venue, next.venue, ["name", "hall", "address", "mapUrl"]),
    party: differs(d.reception, next.reception, ["date", "time", "venue", "address"]),
  };
  if (!Object.values(changed).some(Boolean)) return { error: "Өдөр, цаг, газар хэвээрээ байна. Өөрчлөх зүйлээ засаад дахин дарна уу." };
  // Замын бүдүүвч зураг нь хуучин газрынх болж хоцорно.
  if (differs(d.reception, next.reception, ["venue", "address"])) next.reception.photo = "";
  const was = d.moved;
  return {
    data: {
      ...next,
      moved: {
        times: (was?.times ?? 0) + 1,
        at: now,
        day: changed.day || !!was?.day,
        hour: changed.hour || !!was?.hour,
        place: changed.place || !!was?.place,
        party: changed.party || !!was?.party,
      },
    },
  };
}

/** Зочдод гарах мэдэгдэл: юу өөрчлөгдсөн, одоо ямар байгаа. */
export function moveNotice(d: InvitationData, m: Moved, c: Category): { title: string; lines: string[] } {
  // “Төрсөн өдөр өөрчлөгдлөө” гэвэл утга нь буруу болно.
  const day = c.id === "birthday" ? "Тэмдэглэх өдөр" : c.day;
  const what = [m.day ? day : m.hour ? "Эхлэх цаг" : "", m.place ? (m.day || m.hour ? "газар" : c.place) : ""].filter(Boolean);
  const party = [d.reception.date && longDate(d.reception.date), d.reception.time, d.reception.venue.trim()].filter(Boolean).join(", ");
  return {
    title: `${what.join(", ") || "Хүлээн авалт"} өөрчлөгдлөө`,
    lines: [
      m.day || m.hour ? `${longDate(d.date)}, ${d.time}` : "",
      m.place ? [d.venue.name, d.venue.hall].filter((x) => x.trim()).join(", ") : "",
      m.party && d.show.reception && party ? (what.length ? `Хүлээн авалт: ${party}` : party) : "",
    ].filter(Boolean),
  };
}
