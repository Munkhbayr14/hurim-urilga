import type { FontId } from "./fonts";
import type { InsideChoice } from "./inside";
import type { IntroStyle } from "./intro";
import type { ToneId } from "./tones";

export type Person = {
  name: string;
  /** Гэр бүлийн хэсэгт нэрийн доор гарах латин нэр. Хоосон бол харагдахгүй. */
  latin: string;
  father: string;
  mother: string;
  photo: string;
  bio: string;
};
type ProgramItem = { time: string; title: string };
export type Account = { label: string; bank: string; number: string; holder: string };
type Contact = { label: string; phone: string };
type Moment = { date: string; title: string; text: string; photo: string };
/** Ёслолын дараах тусдаа хүлээн авалт. */
type Reception = { date: string; time: string; venue: string; address: string; text: string; /** Замын бүдүүвч зураг */ photo: string };
type ExtraLink = { title: string; text: string; label: string; url: string };
type Direction = { title: string; text: string };
/** Төлсний дараа өдөр, цаг, газраа өөрчилсөн тэмдэглэл (lib/move.ts). */
export type Moved = { /** Хэдэн удаа */ times: number; /** Сүүлд хэзээ, ms */ at: number; day: boolean; hour: boolean; place: boolean; /** Хүлээн авалт */ party: boolean };

/** Урилга дээр гарах дарааллаараа. */
export const SECTIONS = [
  "greeting",
  "highlight",
  "calendar",
  "parents",
  "contacts",
  "about",
  "timeline",
  "gallery",
  "map",
  "gifts",
  "wishes",
  "note",
  "program",
  "letter",
  "rsvp",
  "reception",
  "links",
  "wreath",
  "ending",
] as const;
export type SectionId = (typeof SECTIONS)[number];
/** Урилга дээрх data-block. contacts нь parents хэсэгт хамт байрлана. */
export type BlockId = Exclude<SectionId, "contacts"> | "cover" | "share";

export const EFFECTS = { none: "Байхгүй", petals: "Дэлбээ", snow: "Цас" } as const;
export type Effect = keyof typeof EFFECTS;

export const MUSIC = {
  "clair-de-lune": "Дебюсси, “Сарны гэрэл”",
  nocturne: "Шопен, Ноктюрн",
} as const;
export type MusicId = keyof typeof MUSIC;

export type InvitationData = {
  /** Хуримаас бусад төрөлд groom нь эзэн (хүүхэд, байгууллага), bride хоосон. lib/categories.ts */
  groom: Person;
  bride: Person;
  /** Хоосон бол загварын өөрийн өнгө */
  tone: ToneId | "";
  /** Хоосон бол загварын өөрийн фонтууд */
  font: FontId | "";
  /** Дотор талын хэлбэр */
  inside: InsideChoice;
  effect: Effect;
  /** own бол доорх song тоглоно */
  music: MusicId | "own" | "";
  /** Захиалагчийн оруулсан MP3: /songs/<урилга>/<хувилбар>.mp3, файлын нэр */
  song: string;
  songName: string;
  /** Нээлтийн үгийн хэв маяг. Хоосон бол загварынх нь. */
  introStyle: IntroStyle | "";
  /** Нээгдэхэд гараар бичигдэх үг. Хоосон бол оршилгүй. */
  intro: string;
  /** YYYY-MM-DD, хоосон байж болно */
  date: string;
  /** HH:MM, хоосон байж болно */
  time: string;
  venue: { name: string; hall: string; address: string; mapUrl: string; /** Линкнээс олсон яг байршил. lib/map.ts */ pin: string };
  directions: Direction[];
  coverLine: string;
  greetingTitle: string;
  greeting: string;
  coverPhoto: string;
  /** Хоёр зурагтай нүүрний хоёр дахь зураг */
  secondPhoto: string;
  /** Линк илгээхэд картан дээр гарах зураг. Хоосон бол lib/share.ts өөрөө сонгоно. */
  sharePhoto: string;
  /** Урилгын үгийн доорх зураг */
  greetingPhoto: string;
  /** Тэр зурган дээр гараар бичигдэх үг. Хоосон бол зураг хэвээрээ. */
  greetingScript: string;
  gallery: string[];
  timeline: Moment[];
  program: ProgramItem[];
  accounts: Account[];
  contacts: Contact[];
  noteTitle: string;
  note: string;
  notePhoto: string;
  letter: string;
  reception: Reception;
  links: ExtraLink[];
  /** Хоног тоолох цэцгэн хүрээний доорх үг */
  wreath: string;
  endingPhoto: string;
  endingText: string;
  show: Record<SectionId, boolean>;
  /** Нээгдсэнээс хойш өөрчлөгдөөгүй бол байхгүй */
  moved?: Moved;
};

/** Урилга эхлүүлэхэд бичсэн мэдээлэл. Бүгд хоосон байж болно. */
export type OrderDetails = Pick<InvitationData, "date" | "tone" | "font"> & { groom: string; bride: string; /** Хүссэн хаяг, хоосон байж болно */ slug: string; /** Урилгын үг хуудаснаас сонгосон үг */ greeting: string };

export type Wish = { id: string; name: string; message: string; createdAt: number };
export type Rsvp = {
  id: string;
  name: string;
  side: "groom" | "bride";
  attending: boolean;
  guests: number;
  note: string;
  createdAt: number;
};
