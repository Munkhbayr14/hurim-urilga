import { MAX_GALLERY } from "./config.ts";
import { CATEGORIES, type Category } from "./categories.ts";
import { isClosed } from "./date.ts";
import { isFontId } from "./fonts.ts";
import { FAMILIES, GALLERIES, MARKS, type FamilyId, type GalleryId, type MarkId } from "./inside.ts";
import { INTROS, type IntroStyle } from "./intro.ts";
import { isPin, placeOf } from "./map.ts";
import { isToneId } from "./tones.ts";
import { EFFECTS, MUSIC, SECTIONS, type Effect, type InvitationData, type MusicId, type OrderDetails, type SectionId } from "./types.ts";

type Obj = Record<string, unknown>;

/** Төлсний дараа өдөр, цаг, газраа хэдэн удаа өөрчилж болох вэ. */
export const MAX_MOVES = 2;

const obj = (v: unknown): Obj =>
  v !== null && typeof v === "object" && !Array.isArray(v) ? (v as Obj) : {};

/** Мөрийг цэвэрлэж, уртыг нь хязгаарлана. */
export function text(v: unknown, max: number, multiline = false): string {
  if (typeof v !== "string") return "";
  const cleaned = multiline
    ? v.replace(/\r\n?/g, "\n").replace(/[^\P{Cc}\n]/gu, "")
    : v.replace(/\p{Cc}/gu, " ");
  return Array.from(cleaned).slice(0, max).join("");
}

const list = <T>(v: unknown, max: number, map: (o: Obj) => T): T[] =>
  Array.isArray(v) ? v.slice(0, max).map((item) => map(obj(item))) : [];

export function isDate(v: unknown): v is string {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

export const isTime = (v: unknown): v is string =>
  typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

/** Монголын 8 оронтой дугаар. +976 болон зайг зөвшөөрнө. */
export function normalizePhone(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const digits = v.replace(/[\s()-]/g, "").replace(/^(\+?976)(?=\d{8}$)/, "");
  return /^[5-9]\d{7}$/.test(digits) ? digits : null;
}

const RESERVED = new Set(["admin", "api", "edit", "pay", "new", "test", "www"]);

export function normalizeSlug(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim().toLowerCase();
  return /^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$/.test(s) && !s.includes("--") && !RESERVED.has(s)
    ? s
    : null;
}

/** Зочны дарах линк. Зөвхөн https, нэр нууц үг агуулаагүй хаяг. "youtube.com/..." гэж бичвэл https-ийг нь нөхнө. */
export function safeLink(v: unknown): string {
  if (typeof v !== "string" || !v.trim()) return "";
  const link = v.trim();
  try {
    const u = new URL(/^[\w-]+(\.[\w-]+)+([/?#]|$)/.test(link) ? `https://${link}` : link);
    return u.protocol === "https:" && !u.username && !u.password && u.href.length <= 1000 ? u.href : "";
  } catch {
    return "";
  }
}

const MAP_HOST = /^(maps\.app\.goo\.gl|goo\.gl|((www|maps)\.)?google\.(com|mn))$/;

export function safeMapUrl(v: unknown): string {
  const link = safeLink(v);
  return link && MAP_HOST.test(new URL(link).hostname) ? link : "";
}

const oneOf = <K extends string, F>(options: Record<K, unknown>, v: unknown, fallback: F): K | F =>
  typeof v === "string" && Object.hasOwn(options, v) ? (v as K) : fallback;

/** Зөвхөн тухайн урилгын өөрийн дуу. */
const songPath = (v: unknown, invitationId: string): string =>
  typeof v === "string" && /^\/songs\/([a-z0-9]+)\/[a-z0-9]+\.mp3$/.exec(v)?.[1] === invitationId ? v : "";

/** Зөвхөн жишээ зураг эсвэл тухайн урилгын өөрийн зураг. */
export function photoPath(v: unknown, invitationId: string): string {
  if (typeof v !== "string") return "";
  if (/^\/samples\/[a-z-]+\.webp$/.test(v)) return v;
  const own = /^\/photos\/([a-z0-9]+)\/[a-z0-9]+\.jpg$/.exec(v);
  return own && own[1] === invitationId ? v : "";
}

/** Эдгээрийг анх нуух боломжгүй байсан: өмнөх урилгад утга нь байхгүй бол харагдсан хэвээр. */
const ALWAYS_WERE: SectionId[] = ["greeting", "note"];

export function sanitizeInvitation(input: unknown, invitationId: string): InvitationData {
  const d = obj(input);
  const person = (v: unknown) => {
    const p = obj(v);
    return {
      name: text(p.name, 40),
      latin: text(p.latin, 40),
      father: text(p.father, 60),
      mother: text(p.mother, 60),
      photo: photoPath(p.photo, invitationId),
      bio: text(p.bio, 300, true),
    };
  };
  const venue = obj(d.venue);
  const mapUrl = safeMapUrl(venue.mapUrl);
  const reception = obj(d.reception);
  const show = obj(d.show);
  const inside = obj(d.inside);
  const song = songPath(d.song, invitationId);
  const moved = obj(d.moved);
  return {
    groom: person(d.groom),
    bride: person(d.bride),
    tone: isToneId(d.tone) ? d.tone : "",
    font: isFontId(d.font) ? d.font : "",
    inside: {
      mark: oneOf<MarkId, "">(MARKS, inside.mark, ""),
      family: oneOf<FamilyId, "">(FAMILIES, inside.family, ""),
      gallery: oneOf<GalleryId, "">(GALLERIES, inside.gallery, ""),
    },
    effect: oneOf<Effect, Effect>(EFFECTS, d.effect, "none"),
    music: d.music === "own" ? (song ? "own" : "") : oneOf<MusicId, "">(MUSIC, d.music, ""),
    song,
    songName: song && text(d.songName, 80),
    introStyle: oneOf<IntroStyle, "">(INTROS, d.introStyle, ""),
    intro: text(d.intro, 40, true),
    date: isDate(d.date) ? d.date : "",
    time: isTime(d.time) ? d.time : "",
    venue: {
      name: text(venue.name, 80),
      hall: text(venue.hall, 80),
      address: text(venue.address, 200),
      mapUrl,
      pin: mapUrl && isPin(venue.pin) ? venue.pin : placeOf(mapUrl).pin,
    },
    directions: list(d.directions, 6, (o) => ({ title: text(o.title, 40), text: text(o.text, 300, true) })),
    coverLine: text(d.coverLine, 60, true),
    greetingTitle: text(d.greetingTitle, 80),
    greeting: text(d.greeting, 1200, true),
    coverPhoto: photoPath(d.coverPhoto, invitationId),
    secondPhoto: photoPath(d.secondPhoto, invitationId),
    sharePhoto: photoPath(d.sharePhoto, invitationId),
    // Өмнө нь энэ хоёр нэг зураг байсан.
    greetingPhoto: photoPath(d.greetingPhoto ?? d.secondPhoto, invitationId),
    greetingScript: text(d.greetingScript, 40, true),
    gallery: Array.isArray(d.gallery)
      ? d.gallery
          .slice(0, MAX_GALLERY)
          .map((p) => photoPath(p, invitationId))
          .filter(Boolean)
      : [],
    timeline: list(d.timeline, 10, (o) => ({
      date: text(o.date, 30),
      title: text(o.title, 50),
      text: text(o.text, 160, true),
      photo: photoPath(o.photo, invitationId),
    })),
    program: list(d.program, 15, (o) => ({
      time: isTime(o.time) ? o.time : "",
      title: text(o.title, 80),
    })),
    accounts: list(d.accounts, 6, (o) => ({
      label: text(o.label, 40),
      bank: text(o.bank, 40),
      number: text(o.number, 34),
      holder: text(o.holder, 60),
    })),
    contacts: list(d.contacts, 6, (o) => ({ label: text(o.label, 40), phone: text(o.phone, 20) })),
    noteTitle: text(d.noteTitle, 60),
    note: text(d.note, 600, true),
    notePhoto: photoPath(d.notePhoto, invitationId),
    letter: text(d.letter, 400, true),
    reception: {
      date: isDate(reception.date) ? reception.date : "",
      time: isTime(reception.time) ? reception.time : "",
      venue: text(reception.venue, 120),
      address: text(reception.address, 200),
      text: text(reception.text, 400, true),
      photo: photoPath(reception.photo, invitationId),
    },
    links: list(d.links, 4, (o) => ({
      title: text(o.title, 60),
      text: text(o.text, 160, true),
      label: text(o.label, 30),
      url: safeLink(o.url),
    })),
    wreath: text(d.wreath, 200, true),
    endingPhoto: photoPath(d.endingPhoto, invitationId),
    endingText: text(d.endingText, 200, true),
    show: Object.fromEntries(SECTIONS.map((s) => [s, ALWAYS_WERE.includes(s) ? show[s] !== false : show[s] === true])) as Record<
      SectionId,
      boolean
    >,
    ...(Number.isSafeInteger(moved.times) && Number(moved.times) > 0 && Number.isSafeInteger(moved.at) && {
      moved: { times: Number(moved.times), at: Number(moved.at), day: moved.day === true, hour: moved.hour === true, place: moved.place === true, party: moved.party === true },
    }),
  };
}

export function orderDetails(input: unknown): OrderDetails {
  const d = obj(input);
  return {
    groom: text(d.groom, 40).trim(),
    bride: text(d.bride, 40).trim(),
    date: isDate(d.date) ? d.date : "",
    tone: isToneId(d.tone) ? d.tone : "",
    font: isFontId(d.font) ? d.font : "",
    slug: normalizeSlug(d.slug) ?? "",
    greeting: text(d.greeting, 1200, true).trim(),
  };
}

/** Нийтлэхийн өмнө заавал байх мэдээлэл. */
export const missingForPublish = (d: InvitationData, c: Category = CATEGORIES.wedding): string[] => missingFields(d, c).map((m) => m.label);

/** Дутуу талбар бүр засварын аль хэсэгт байгааг хамт хэлнэ. */
export function missingFields(d: InvitationData, c: Category): { group: "cover" | "map"; label: string }[] {
  const missing: ReturnType<typeof missingFields> = [];
  if (!d.groom.name.trim()) missing.push({ group: "cover", label: c.couple ? `${c.hosts[0]}: нэр` : c.nameLabel });
  if (c.couple && !d.bride.name.trim()) missing.push({ group: "cover", label: `${c.hosts[1]}: нэр` });
  if (!d.date) missing.push({ group: "cover", label: c.day });
  else if (isClosed(d)) missing.push({ group: "cover", label: `${c.day}: өнгөрсөн огноо` });
  if (!d.time) missing.push({ group: "cover", label: "Эхлэх цаг" });
  if (!d.venue.name.trim()) missing.push({ group: "map", label: c.place });
  return missing;
}
