import type { InvitationData } from "./types.ts";

const CATEGORY_IDS = ["wedding", "birthday", "newyear", "hair"] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

/** Арга хэмжээ бүрийн хаяг, нэршил. Урилга, засвар, захиалга бүгд үгээ эндээс авна. */
export type Category = {
  id: CategoryId;
  /** Сайтын хаяг: /hurim */
  path: string;
  name: string;
  title: string;
  lead: string;
  /** true бол хоёр эзэнтэй (groom, bride). Бусад нь зөвхөн groom талбарыг ашиглана. */
  couple: boolean;
  /** Эцэг эхийн нэр асуух эсэх */
  elders: boolean;
  hosts: readonly [string, string?];
  /** Эцэг эхийн нэрийн доорх үг */
  child: readonly [string, string?];
  nameLabel: string;
  day: string;
  place: string;
  /** "... болоход 5 хоног үлдлээ" */
  until: string;
  /** "... хойш 7 хоног" */
  since: string;
  /** Нээгдэхэд гараар бичигдэх үг */
  intro: string;
  words: {
    dayLead: string;
    parents: string;
    about: [string, string];
    timeline: [string, string];
    program: string;
    gifts: string;
    rsvp: string;
    ending: string;
  };
};

export const CATEGORIES: Record<CategoryId, Category> = {
  wedding: {
    id: "wedding",
    path: "hurim",
    name: "Хурим",
    title: "Хуримын урилга",
    lead: "Хайртай хүмүүсээ хуримдаа урих загварууд.",
    couple: true,
    elders: true,
    hosts: ["Сүйт залуу", "Сүйт бүсгүй"],
    child: ["хүү", "охин"],
    nameLabel: "Нэр",
    day: "Хуримын өдөр",
    place: "Хурим болох газар",
    until: "хурим болоход",
    since: "хурим болсноос",
    intro: "Бид гэрлэж байна",
    words: {
      dayLead: "Хуримын өдөр",
      parents: "Хоёр гэр бүл",
      about: ["Бидний тухай", "Бие биеэ олсон хоёр хүн"],
      timeline: ["Бидний түүх", "Танилцсан өдрөөс өнөөдрийг хүртэл"],
      program: "Хуримын хөтөлбөр",
      gifts: "Ирж амжихгүй зочдод зориулж үлдээв.\nСэтгэл гаргасан танд баярлалаа.",
      rsvp: "Суудал, зоогоо бэлдэх тул ирэх эсэхээ мэдэгдэнэ үү",
      ending: "Хуримын дараа тусдаа үдэшлэг хийх бол бөглөөрэй. Хоосон орхивол харагдахгүй.",
    },
  },
  birthday: {
    id: "birthday",
    path: "torson-odor",
    name: "Төрсөн өдөр",
    title: "Төрсөн өдрийн урилга",
    lead: "Нэг насны баяраас наян насны ой хүртэл.",
    couple: false,
    elders: true,
    hosts: ["Төрсөн өдрийн эзэн"],
    child: ["хүүхэд"],
    nameLabel: "Төрсөн өдрийн эзний нэр",
    day: "Төрсөн өдөр",
    place: "Тэмдэглэх газар",
    until: "төрсөн өдөр болоход",
    since: "төрсөн өдрөөс",
    intro: "Төрсөн өдөр!",
    words: {
      dayLead: "Төрсөн өдөр",
      parents: "Гэр бүл",
      about: ["Миний тухай", "Өөрийгөө танилцуулъя"],
      timeline: ["Миний он жилүүд", "Нас нэмэх бүрийн дурсамж"],
      program: "Баярын хөтөлбөр",
      gifts: "Ирж амжихгүй зочдод зориулж үлдээв.\nСэтгэл гаргасан танд баярлалаа.",
      rsvp: "Суудал, бялуугаа бэлдэх тул ирэх эсэхээ мэдэгдэнэ үү",
      ending: "Дараа нь тусдаа үдэшлэг хийх бол бөглөөрэй. Хоосон орхивол харагдахгүй.",
    },
  },
  newyear: {
    id: "newyear",
    path: "shine-jil",
    name: "Шинэ жил",
    title: "Шинэ жилийн урилга",
    lead: "Хамт олон, найз нөхөд, гэр бүлээрээ шинэ жилээ тэмдэглэхэд.",
    couple: false,
    elders: false,
    hosts: ["Зохион байгуулагч"],
    child: [""],
    nameLabel: "Байгууллага, хамт олны нэр",
    day: "Үдэшлэгийн өдөр",
    place: "Үдэшлэг болох газар",
    until: "шинэ жилийн үдэш болоход",
    since: "үдэшлэг болсноос",
    intro: "Шинэ оны мэнд",
    words: {
      dayLead: "Шинэ жилийн үдэш",
      parents: "Холбоо барих",
      about: ["Бидний тухай", "Энэ жилийг хамт туулсан хүмүүс"],
      timeline: ["Энэ оны дурсамж", "Он гарахаас өмнө эргэн дурсъя"],
      program: "Үдэшлэгийн хөтөлбөр",
      gifts: "Үдэшлэгийн хураамжаа энд шилжүүлнэ үү.",
      rsvp: "Ширээ, зоогоо захиалах тул ирэх эсэхээ мэдэгдэнэ үү",
      ending: "Үдэшлэгээ өөр газар үргэлжлүүлэх бол бөглөөрэй. Хоосон орхивол харагдахгүй.",
    },
  },
  hair: {
    id: "hair",
    path: "daahi",
    name: "Даахь үргээх",
    title: "Даахь үргээх ёслолын урилга",
    lead: "Үрийнхээ даахийг үргээх өлзийт өдөрт.",
    couple: false,
    elders: true,
    hosts: ["Даахь үргээлгэх хүүхэд"],
    child: ["хүүхэд"],
    nameLabel: "Хүүхдийн нэр",
    day: "Ёслолын өдөр",
    place: "Ёслол болох газар",
    until: "даахь үргээх ёслол болоход",
    since: "ёслол болсноос",
    intro: "Даахиа үргээлгэнэ",
    words: {
      dayLead: "Даахь үргээх өдөр",
      parents: "Аав, ээж",
      about: ["Миний тухай", "Манай гэрийн бяцхан хүн"],
      timeline: ["Миний анхны алхмууд", "Төрснөөс хойших дурсамж"],
      program: "Ёслолын хөтөлбөр",
      gifts: "Ирж амжихгүй зочдод зориулж үлдээв.\nЕрөөл бэлгээ хайрласан танд баярлалаа.",
      rsvp: "Суудал, зоогоо бэлдэх тул ирэх эсэхээ мэдэгдэнэ үү",
      ending: "Ёслолын дараа тусдаа хүлээн авалт хийх бол бөглөөрэй. Хоосон орхивол харагдахгүй.",
    },
  },
};

export const CATEGORY_LIST = CATEGORY_IDS.map((id) => CATEGORIES[id]);
export const categoryByPath = (path: string) => CATEGORY_LIST.find((c) => c.path === path);

type Hosts = Pick<InvitationData, "groom" | "bride">;

/** Нэр бичээгүй бол үүргийн нэр: "Сүйт залуу". */
export const hostNames = (c: Category, d: Hosts): string[] =>
  (["groom", "bride"] as const).slice(0, c.couple ? 2 : 1).map((who, i) => d[who].name.trim() || c.hosts[i]!);

/** Хуваалцах болон хуудасны гарчиг. */
export const invitationTitle = (c: Category, d: Hosts): string => {
  const names = hostNames(c, d);
  return c.couple ? `${names.join(", ")} нарын хуримын урилга` : `${names[0]}: ${c.title.toLowerCase()}`;
};
