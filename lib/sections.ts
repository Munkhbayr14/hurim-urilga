import type { Category } from "./categories.ts";
import type { InvitationData, SectionId } from "./types.ts";

/** Хэсгүүдийн нэр. Засварын жагсаалт, бөглөөгүй хэсгийн байранд хоёуланд нь ижил. */
export const sectionTitles = (c: Category): Record<SectionId, string> => ({
  greeting: "Урилгын үг",
  highlight: "Онцлох огноо",
  calendar: "Хуанли",
  parents: c.words.parents,
  contacts: "Холбоо барих",
  about: c.words.about[0],
  timeline: c.words.timeline[0],
  gallery: "Зургийн цомог",
  map: "Байршил",
  gifts: c.id === "newyear" ? "Хураамжийн данс" : "Бэлгийн данс",
  wishes: "Ерөөлийн үг",
  note: "Мэдээлэл",
  program: "Хөтөлбөр",
  letter: "Гар бичмэл захидал",
  rsvp: "Ирэх эсэх",
  reception: "Хүлээн авалт",
  links: "Нэмэлт линк",
  wreath: "Хоног тоолох хүрээ",
  ending: "Төгсгөлийн зураг",
});

/** Харуулахаар сонгосон ч мэдээлэл нь хоосон тул зочдод харагдахгүй хэсгүүд. */
export function blankSections(d: InvitationData, couple: boolean): Set<SectionId> {
  const some = (...texts: string[]) => texts.some((t) => t.trim());
  const filled: Record<SectionId, boolean> = {
    greeting: some(d.greetingTitle, d.greeting, d.greetingPhoto),
    highlight: !!d.date,
    calendar: !!d.date,
    parents: true,
    contacts: d.contacts.some((x) => some(x.phone)),
    about: [d.groom, ...(couple ? [d.bride] : [])].some((p) => some(p.photo, p.bio)),
    timeline: d.timeline.some((x) => some(x.title, x.date, x.photo)),
    gallery: d.gallery.length > 0,
    map: some(d.venue.name, d.venue.mapUrl),
    gifts: d.accounts.some((x) => some(x.number)),
    wishes: true,
    note: some(d.note, d.notePhoto),
    program: d.program.some((x) => some(x.title)),
    letter: some(d.letter),
    rsvp: true,
    reception: some(d.reception.date, d.reception.time, d.reception.venue),
    links: d.links.some((x) => x.url && some(x.title, x.label)),
    wreath: !!d.date,
    ending: some(d.endingPhoto, d.endingText),
  };
  return new Set((Object.keys(filled) as SectionId[]).filter((id) => !filled[id]));
}
