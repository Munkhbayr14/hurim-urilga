import { CATEGORIES, type CategoryId } from "./categories.ts";
import { introPhrase } from "./intro.ts";
import { toLatin } from "./latin.ts";
import { TEMPLATES, templatesOf, type TemplateId } from "./templates.ts";
import type { InvitationData, OrderDetails, SectionId, Wish } from "./types.ts";

const p = (name: string) => `/samples/${name}.webp`;

type Sample = { a: string; b?: string; date: string; time: string; cover: string; /** Нүүр нь хоёр зурагтай загварт харагдана */ second?: string };

/** Загвар үзүүлэхэд ашиглах зохиомол хүмүүс. */
const SAMPLES: Record<TemplateId, Sample> = {
  khustai: { a: "Тэнүүн", b: "Энэрэл", date: "2027-05-29", time: "17:00", cover: "veil-lift", second: "veil-bouquet" },
  tuul: { a: "Марал-Эрдэнэ", b: "Содон", date: "2027-07-03", time: "13:00", cover: "tulip-groom", second: "white-roses" },
  khuvsgul: { a: "Ананд", b: "Мишээл", date: "2027-07-24", time: "16:00", cover: "hall-aisle", second: "orchid-pair" },
  terelj: { a: "Билгүүн", b: "Сарнай", date: "2027-08-14", time: "14:00", cover: "orchid-pair", second: "light-gaze" },
  sarnai: { a: "Мөнхжин", b: "Анужин", date: "2027-06-05", time: "15:30", cover: "light-gaze", second: "flower-kiss" },
  orkhon: { a: "Эрхэс", b: "Марал", date: "2027-08-28", time: "15:00", cover: "flower-kiss", second: "wall-pair" },
  altai: { a: "Чингүүн", b: "Ивээл", date: "2027-10-16", time: "18:00", cover: "shades-point", second: "veil-lift" },
  gobi: { a: "Дөлгөөн", b: "Хулан", date: "2027-09-25", time: "16:00", cover: "wall-pair", second: "white-roses" },
  ulzii: { a: "Тэмүүн", b: "Ундрал", date: "2027-09-11", time: "12:00", cover: "palms-together", second: "orchid-pair" },
  zuleg: { a: "Тэнгис", b: "Солонго", date: "2027-06-19", time: "15:00", cover: "green-lawn", second: "lawn-laugh" },
  tenger: { a: "Дархан", b: "Соёл", date: "2027-07-10", time: "15:00", cover: "sky-hug", second: "sky-lift" },
  tal: { a: "Тэгшжаргал", b: "Оюундарь", date: "2027-07-17", time: "16:30", cover: "white-roses", second: "sky-hug" },
  khadag: { a: "Тэмүүлэн", b: "Номин", date: "2027-06-19", time: "15:00", cover: "dark-leaves", second: "veil-bouquet" },
  onon: { a: "Баяр", b: "Ариун", date: "2027-08-07", time: "17:00", cover: "lawn-laugh", second: "orchid-pair" },
  bulgan: { a: "Санчир", b: "Уянга", date: "2027-06-12", time: "14:00", cover: "sky-lift", second: "shades-point" },
  naran: { a: "Жавхлан", b: "Нандин", date: "2027-06-26", time: "14:00", cover: "hands-green", second: "lawn-laugh" },
  yargui: { a: "Хонгор", b: "Цэлмэг", date: "2027-09-18", time: "16:00", cover: "flower-kiss", second: "light-gaze" },
  bombolog: { a: "Мишээл", date: "2027-04-17", time: "13:00", cover: "balloons-dots" },
  bayar: { a: "Тэмүүлэн", date: "2027-06-01", time: "12:00", cover: "boy-crown" },
  laa: { a: "Номун", date: "2027-03-20", time: "18:00", cover: "baby-cake" },
  yagaan: { a: "Анударь", date: "2027-05-15", time: "14:00", cover: "baby-hanbok" },
  tsasan: { a: "Жишээ ХХК", date: "2027-12-24", time: "18:00", cover: "snow-trees" },
  ochir: { a: "Жишээ ХХК", date: "2027-12-30", time: "19:00", cover: "city-tree" },
  khundaga: { a: "Бидний анги", date: "2027-12-25", time: "18:30", cover: "glasses-sun" },
  gatsuur: { a: "Батынхан", date: "2027-12-31", time: "20:00", cover: "firs" },
  khukh: { a: "Тэмүүжин", date: "2027-08-21", time: "12:00", cover: "baby-hands" },
  altan: { a: "Энхжин", date: "2027-09-04", time: "11:00", cover: "tiny-shoes" },
  khaich: { a: "Хүслэн", date: "2027-07-31", time: "13:00", cover: "baby-feet" },
  ulmii: { a: "Амин-Эрдэнэ", date: "2027-10-02", time: "12:00", cover: "baby-asleep" },
};

export const GREETING_KINDS = ["Хүндэтгэлийн", "Дотно", "Эцэг эхээс", "Богино", "Шүлэглэсэн", "Хөгжилтэй"] as const;
type GreetingKind = (typeof GREETING_KINDS)[number];
export type Greeting = { title: string; kind: GreetingKind; text: string };

export const GREETINGS: Record<CategoryId, Greeting[]> = {
  wedding: [
    { title: "Хүндэтгэлийн", kind: "Хүндэтгэлийн", text: "Амьдралынхаа хамгийн нандин өдөр\nхайртай хүмүүсийнхээ дунд байх нь\nбидний хүсэл юм.\n\nТаныг хүрэлцэн ирэхийг\nхүндэтгэн урьж байна." },
    { title: "Дотно", kind: "Дотно", text: "Өөр өөрийн замаар явж ирсэн бид хоёр\nодоо ханилан суух гэж байна.\n\nЭнэ баярт өдрөө\nойр дотны хүмүүстэйгээ хамт\nтэмдэглэмээр байна. Заавал ирээрэй." },
    { title: "Эцэг эхээс", kind: "Эцэг эхээс", text: "Үр хүүхдүүд маань\nөрх гэр болох гэж байна.\n\nТа бүхэн хүрэлцэн ирж,\nхоёр хүүхдэд маань\nалтан ерөөлөө хайрлана уу." },
    { title: "Богино", kind: "Богино", text: "Бид гэрлэх гэж байна.\nЭнэ баярт өдрөө тантай хамт тэмдэглэе." },
    { title: "Шүлэглэсэн", kind: "Шүлэглэсэн", text: "Учрах ёсоор учирсан бид хоёр\nурт насны хань болохоор шийдлээ.\n\nГал голомтоо бадраах\nгэгээн сайхан өдрөө\nтаныг хүндэтгэн урья." },
    { title: "Хөгжилтэй", kind: "Хөгжилтэй", text: "Ингээд бид гэрлэх нь ээ!\n\nБүжиглэхэд эвтэйхэн гутлаа өмсөөд,\nсайхан сэтгэлээ аваад ирээрэй.\nБусдыг нь бид бэлдчихнэ." },
  ],
  birthday: [
    { title: "Хүүхдийн", kind: "Хөгжилтэй", text: "Би удахгүй нэг нас нэмнэ!\n\nБялуу, бөмбөлөг, тоглоом бүгд бэлэн.\nТа ирвэл бүр ч хөгжилтэй байх болно." },
    { title: "Насанд хүрэгчийн", kind: "Дотно", text: "Нэг нас нэмэх өдрөө\nхайртай хүмүүстэйгээ хамт\nөнгөрүүлмээр байна.\n\nБэлэг хэрэггүй, та өөрөө ирвэл болоо." },
    { title: "Ахмадын ой", kind: "Хүндэтгэлийн", text: "Аавынхаа төрсөн өдрийн ойг\nтэмдэглэх гэж байна.\n\nОлон жил нөхөрлөсөн та бүхнийг\nзоог барьж, хууч хөөрөхөд\nхүндэтгэн урьж байна." },
    { title: "Богино", kind: "Богино", text: "Төрсөн өдрийнхөө баярт\nтаныг урьж байна." },
    { title: "Эцэг эхээс", kind: "Эцэг эхээс", text: "Бяцхан үр маань\nнэг нас нэмэх гэж байна.\n\nАнхны алхам, анхны үгэнд нь\nхамт баярлаж явсан та бүхнийг\nтөрсөн өдөрт нь урьж байна." },
  ],
  newyear: [
    { title: "Хамт олны", kind: "Хүндэтгэлийн", text: "Нэг жилийн ажил, амжилтаа\nхамтдаа дүгнэх цаг боллоо.\n\nХамт олныхоо шинэ жилийн үдэшлэгт\nтаныг урьж байна." },
    { title: "Найзуудын", kind: "Хөгжилтэй", text: "Он гарахаас өмнө\nнэг сайн уулзацгаая.\n\nГоё хувцсаа өмсөөд,\nсайхан сэтгэлээ аваад ирээрэй." },
    { title: "Гэр бүлийн", kind: "Дотно", text: "Хуучин оноо үдэж, шинэ оноо угтах үдшээ\nгэр бүл, төрөл садантайгаа\nнэг ширээний ард өнгөрүүлцгээе." },
    { title: "Богино", kind: "Богино", text: "Шинэ жилийн үдэшт\nтаныг хүндэтгэн урьж байна." },
    { title: "Шүлэглэсэн", kind: "Шүлэглэсэн", text: "Цасан ширхэг намуухан буусан\nцагаан өвлийн үдэш\n\nхундага тулгах тэр мөчийг\nхамтдаа угтацгаая." },
  ],
  hair: [
    { title: "Хүндэтгэлийн", kind: "Хүндэтгэлийн", text: "Үрийнхээ даахийг үргээх\nөлзийт сайхан өдөр\nхүрэлцэн ирж, ерөөлөө хайрлахыг\nхүндэтгэн урьж байна." },
    { title: "Хүүхдийн үгээр", kind: "Хөгжилтэй", text: "Миний даахийг\nта үргээж өгөөрэй.\n\nАав, ээж хоёр минь\nхадагтай хайчаа бэлдчихээд\nтаныг хүлээж байна." },
    { title: "Эцэг эхээс", kind: "Эцэг эхээс", text: "Бяцхан үр маань том болж,\nдаахиа үргээлгэх нас нь боллоо.\n\nТа хүрэлцэн ирж,\nүрд маань алтан ерөөлөө\nхайрлана уу." },
    { title: "Богино", kind: "Богино", text: "Даахь үргээх ёслолдоо\nтаныг урьж байна." },
    { title: "Шүлэглэсэн", kind: "Шүлэглэсэн", text: "Алтан хайч, хөх хадгаа\nариун сүүтэйгээ бэлдлээ.\n\nҮрийнхээ даахийг үргээх\nөлзийт ёслолд хүрэлцэн ирж,\nүгийн дээд ерөөлөө хайрлаарай." },
  ],
};

const DEFAULT_SHOW = {
  greeting: true,
  highlight: true,
  calendar: true,
  parents: true,
  contacts: true,
  about: true,
  timeline: true,
  gallery: true,
  map: true,
  gifts: false,
  wishes: true,
  note: true,
  program: true,
  letter: true,
  rsvp: true,
  reception: true,
  links: true,
  wreath: true,
  ending: true,
};

/** Товч загварт эхнээсээ нуусан хэсгүүд. Захиалагч засварын хуудсандаа нээж болно. */
const EXTRA: SectionId[] = ["highlight", "timeline", "note", "program", "letter", "reception", "links", "wreath"];
const shownIn = (id: TemplateId) => ({ ...DEFAULT_SHOW, ...(TEMPLATES[id].airy && Object.fromEntries(EXTRA.map((x) => [x, false]))) });

/** Загвар үзэх хуудсанд харагдах зохиомол ерөөл. */
const wish = (id: string, name: string, message: string): Wish => ({ id, name, message, createdAt: Date.UTC(2027, 1, 20 - id.charCodeAt(0) % 5, 4, 21) });
export const SAMPLE_WISHES: Record<CategoryId, Wish[]> = {
  wedding: [
    wish("a", "Наран", "Хоёр найздаа баяр хүргэе! 💐\nИнээд хөөрөөр дүүрэн,\nурт удаан жаргаарай."),
    wish("b", "Ууганаа ах", "Хуримын баярын мэнд хүргэе.\nБие биеэ хайрлан хүндэтгэж,\nнасан туршдаа хамт яваарай."),
    wish("c", "Мишээл", "Ямар гоё урилга вэ!\nХуримын өдрийг тэсэн ядан хүлээж байна."),
  ],
  birthday: [
    wish("a", "Наран", "Төрсөн өдрийн мэнд! 🎂\nХүссэн бүхэн чинь биелэх болтугай."),
    wish("b", "Ууганаа ах", "Урт наслаж, удаан жаргаарай."),
    wish("c", "Мишээл", "Надад бялуу үлдээгээрэй!"),
  ],
  newyear: [
    wish("a", "Наран", "Шинэ оны мэнд! ❄️\nШинэ ондоо улам их инээж явцгаая."),
    wish("b", "Ууганаа", "Энэ жил хамт байсан бүхэндээ баярлалаа.\nҮдэшлэг дээр уулзъя."),
    wish("c", "Мишээл", "Юу өмсөхөө одооноос бодож эхэллээ."),
  ],
  hair: [
    wish("a", "Наран эгч", "Даахь үргээх баярын мэнд хүргэе.\nУхаалаг, эрүүл, энэрэнгүй хүн болоорой."),
    wish("b", "Өвөө", "Урт наслаж, удаан жаргаарай,\nүр минь."),
    wish("c", "Мишээл", "Бэлгээ бариад очлоо шүү!"),
  ],
};

const person = { name: "", latin: "", father: "", mother: "", photo: "", bio: "" };
const hour = (time: string, add: number) => `${String((Number(time.slice(0, 2)) + add) % 24).padStart(2, "0")}:00`;

type Story = Pick<InvitationData, "timeline" | "noteTitle" | "note" | "notePhoto" | "letter" | "endingPhoto" | "endingText"> & {
  /** Урилгын үгийн доорх зурган дээр гараар бичигдэх үг */
  script: string;
  gallery: string[];
  program: string[];
  bio: [string, string?];
  photo: [string, string?];
  /** Жишээнд хамаагүй хэсгүүд */
  hide: (keyof InvitationData["show"])[];
};

const STORIES: Record<CategoryId, Story> = {
  wedding: {
    photo: ["tulip-groom", "white-roses"],
    bio: ["Улаанбаатарт төрсөн\nАяллаж, зураг авах дуртай\nКофегүй бол өдөр нь эхэлдэггүй", "Дарханд төрсөн\nНом, цэцэг хоёрт дуртай\nҮргэлж инээж явдаг"],
    gallery: ["wall-pair", "veil-lift", "lawn-laugh", "light-gaze", "shades-point", "sky-hug", "flower-kiss", "orchid-pair", "sky-lift", "white-roses", "veil-bouquet", "tulip-groom"],
    timeline: [
      { date: "2022 оны 3 сар", title: "Анхны уулзалт", text: "Жижигхэн кафед\nанх танилцсан", photo: p("cafe-hands") },
      { date: "1,280 хоног", title: "Жаргалтай он жилүүд", text: "Хамт өнгөрүүлсэн\nинээд дүүрэн өдрүүд", photo: p("lantern-walk") },
      { date: "Нэгэн орой", title: "Гэрлэх санал", text: "Ганц асуулт,\nганц хариулт: “Тийм!”", photo: p("studio-kneel") },
      { date: "Хуримын өдөр", title: "Өрх гэр болно", text: "Нэг гал\nголомттой болно", photo: p("ger-sunset") },
    ],
    program: ["Зочид угтах", "Гэрлэх ёслол", "Хуримын найр"],
    noteTitle: "Хоол, хувцаслалт",
    note: "Ёслолын дараа оройн зоогтой.\n\nЦайвар өнгийн хувцастай ирвэл зурагт гоё гарна шүү.",
    notePhoto: p("table-white"),
    letter: "Инээж баярласан\nөдөр бүхэн минь\nчамтай хамт байсан.\n\nИрэх өдөр бүхнээ ч\nчамтайгаа л\nөнгөрүүлмээр байна.",
    script: "Forever\nstarts here",
    endingPhoto: p("flower-ring"),
    endingText: "Биднийг үргэлж хайрлаж,\nдэмжиж ирсэн та бүхэнд баярлалаа.",
    hide: [],
  },
  birthday: {
    photo: ["boy-camera"],
    bio: ["Дуртай өнгө: шар\nДуртай хоол: бууз, бялуу\nМөрөөдөл: сансарт нисэх"],
    gallery: ["boy-crown", "baby-toys", "balloons-dots", "baby-hanbok", "baby-smile", "baby-cake", "boy-screen", "balloons-sky", "baby-bear"],
    timeline: [
      { date: "Төрсөн өдөр", title: "Анхны өдөр", text: "Манайх нэг хүнээр\nнэмэгдсэн өдөр", photo: p("baby-yawn") },
      { date: "1 нас", title: "Анхны алхам", text: "Ээжээс аав хүртэл\nдөрвөн алхам", photo: p("tiny-shoes") },
      { date: "Өнөөдөр", title: "Дахиад нэг нас", text: "Лаагаа үлээгээд\nхүслээ шивнэнэ", photo: p("baby-cake") },
    ],
    program: ["Зочид угтах", "Лаа үлээж, бялуу хуваах", "Тоглоом, наадам"],
    noteTitle: "Зочдын анхааралд",
    note: "Хүүхдүүд тоглох булантай.\n\nХүнсний харшилтай бол урьдчилан хэлээрэй.",
    notePhoto: p("cake-table"),
    letter: "Нас нэмэх бүрд\nнайз нөхөд, сайхан дурсамж\nбас нэмэгддэг.\n\nТа бүхэндээ\nбаярлалаа.",
    script: "Make\na wish",
    endingPhoto: p("boy-crown"),
    endingText: "Хамт баярласан\nта бүхэндээ баярлалаа.",
    hide: [],
  },
  newyear: {
    photo: ["long-table"],
    bio: ["Хорин найман хүн, нэг баг\nИнээд, кофе хоёр тасардаггүй"],
    gallery: ["city-tree", "night", "toast", "tree-toys", "snow-trees", "glasses", "snow-walk", "firs", "long-table"],
    timeline: [
      { date: "Хавар", title: "Шинэ гараа", text: "Шинэ байр,\nшинэ нөхөд", photo: p("coffee") },
      { date: "Зун", title: "Хамтын аялал", text: "Түүдэг гал тойрч\nхуучилсан орой", photo: p("ger-sunset") },
      { date: "Өвөл", title: "Он гарах мөч", text: "Хундагаа\nхамтдаа өргөцгөөе", photo: p("toast") },
    ],
    program: ["Зочид угтах", "Шилдгүүдээ шагнах", "Зоог, бүжиг"],
    noteTitle: "Хувцаслалт",
    note: "Хувцасны өнгө: хар, алтлаг.\n\nБэлэг солилцох тул нэг хүн нэг бэлэг авчраарай.",
    notePhoto: p("tree-toys"),
    letter: "Хуучин оноо\nталархан үдье.\n\nИрж буй он\nэрүүл энх, аз жаргал\nдүүрэн байх болтугай.",
    script: "Cheers to\na new year",
    endingPhoto: p("night"),
    endingText: "Шинэ онд бүх сайн сайхныг\nхүсэн ерөөе.",
    hide: ["parents"],
  },
  hair: {
    photo: ["deel-laugh"],
    bio: ["Гурван настай\nМорь, машин хоёрт дуртай\nҮсээ самнуулах дургүй"],
    gallery: ["deel-lamb", "baby-asleep", "ger-hill", "deel-curtain", "baby-bear", "deel-laugh", "ger-family", "baby-yawn", "ger-sunset"],
    timeline: [
      { date: "Төрсөн өдөр", title: "Гэртээ ирсэн өдөр", text: "Бидний хамгийн их\nхүлээсэн бяцхан хүн", photo: p("baby-asleep") },
      { date: "11 сартай", title: "Анхны алхам", text: "Гутлаа өмсөөд\nхаалга руу зүглэсэн", photo: p("tiny-shoes") },
      { date: "Өнөөдөр", title: "Анхны үс", text: "Даахиа үргээлгэж,\nтом хүн болно", photo: p("deel-lamb") },
    ],
    program: ["Зочид угтах, цайллага", "Даахь үргээх ёслол", "Ерөөл, зоог"],
    noteTitle: "Ёслолын тухай",
    note: "Ивээл жилтэй хүн нь эхэлж үргээнэ.\n\nХайч, хадаг, үс хийх уут бэлэн байгаа.",
    notePhoto: p("table-white"),
    letter: "Урт наслаж,\nудаан жаргаарай.\n\nУхаалаг, эрүүл,\nцагаан сэтгэлтэй\nхүн болоорой.",
    script: "Blessed\n& loved",
    endingPhoto: p("ger-family"),
    endingText: "Ерөөлөө хайрласан\nта бүхэнд баярлалаа.",
    hide: [],
  },
};

const WREATH = "Энэ өдрийг хуанлидаа тэмдэглээд\nбидэнтэй хамт хүлээгээрэй.";

export function sampleData(id: TemplateId): InvitationData {
  const s = SAMPLES[id];
  const t = TEMPLATES[id];
  const c = CATEGORIES[t.category];
  const story = STORIES[t.category];
  const show = { ...shownIn(id), gifts: true };
  for (const x of story.hide) show[x] = false;
  // Загвар бүрийн цомог өөр зургаар эхэлнэ.
  const turn = (templatesOf(t.category).findIndex((x) => x.id === id) * 5) % story.gallery.length;
  const elders = [["Батбаяр", "Оюунчимэг"], ["Ганзориг", "Энхтуяа"]];
  const host = (i: 0 | 1) => ({
    ...person,
    name: (i ? s.b : s.a) ?? "",
    latin: t.category === "newyear" ? "" : toLatin((i ? s.b : s.a) ?? ""),
    father: c.elders ? elders[i][0] : "",
    mother: c.elders ? elders[i][1] : "",
    photo: story.photo[i] ? p(story.photo[i]) : "",
    bio: t.airy ? "" : (story.bio[i] ?? ""),
  });
  return {
    groom: host(0),
    bride: c.couple ? host(1) : person,
    tone: "",
    font: "",
    inside: { mark: "", family: "", gallery: "" },
    effect: t.category === "newyear" ? "snow" : "petals",
    music: "clair-de-lune",
    song: "",
    songName: "",
    introStyle: "",
    intro: introPhrase(id, ""),
    date: s.date,
    time: s.time,
    venue: { name: c.id === "wedding" ? "Жишээ хуримын ордон" : "Жишээ ресторан", hall: "Их танхим", address: "Улаанбаатар, Сүхбаатарын талбай", mapUrl: "https://www.google.com/maps?q=47.9189,106.9176", pin: "47.9189,106.9176" },
    directions: [
      { title: "Машинаар", text: "Газрын зураг дээр нэрээр нь хайгаарай." },
      { title: "Автобусаар", text: "“Жишээ” буудал дээр буугаад баруун тийш 5 минут алхана." },
      { title: "Зогсоол", text: "Доод давхрын зогсоолд 3 цаг төлбөргүй зогсоно." },
    ],
    coverLine: t.line,
    greetingTitle: "Хүндэт зочин танаа",
    greeting: GREETINGS[t.category][t.category === "wedding" ? 1 : 0].text,
    coverPhoto: p(s.cover),
    secondPhoto: s.second ? p(s.second) : "",
    sharePhoto: "",
    // Бүх загварт нэг ижил зураг.
    greetingPhoto: p("rings-pinky"),
    greetingScript: story.script,
    gallery: (id === "khustai" ? ["flower-kiss", "orchid-pair", "sky-hug"] : [...story.gallery.slice(turn), ...story.gallery.slice(0, turn)]).map(p),
    timeline: story.timeline,
    program: story.program.map((title, i) => ({ time: i ? hour(s.time, i) : s.time, title })),
    accounts: c.hosts.map((label, i) => ({ label: label!, bank: "Жишээ банк", number: "0000 0000 00", holder: (i ? s.b : s.a)! })),
    contacts: c.hosts.map((label) => ({ label: label!, phone: "0000 0000" })),
    noteTitle: story.noteTitle,
    note: story.note,
    notePhoto: story.notePhoto,
    letter: story.letter,
    reception: {
      date: s.date,
      time: "20:00",
      venue: "Жишээ зочид буудал, дээврийн танхим",
      address: "Улаанбаатар, Энхтайваны өргөн чөлөө",
      text: "Найз нөхөд, хамт олонтойгоо\nүдшийг хамт өнгөрүүлье.",
      photo: p("map-sketch"),
    },
    links: [
      { title: "Бидний видео", text: "Гурван минутын дурсамж", label: "Видео үзэх", url: "https://example.com/" },
      { title: "Очиж үзэх газрууд", text: "Холоос ирэх зочдод зориулав", label: "Жагсаалт нээх", url: "https://example.com/" },
    ],
    wreath: WREATH,
    endingPhoto: story.endingPhoto,
    endingText: story.endingText,
    show,
  };
}

/** Засварын хуудасны эхний байдал: жишээ зурагтай, эхлүүлэхдээ бичсэн нэр, огноотой. */
export function starterData(id: TemplateId, details: OrderDetails): InvitationData {
  return {
    ...sampleData(id),
    groom: { ...person, name: details.groom },
    bride: { ...person, name: CATEGORIES[TEMPLATES[id].category].couple ? details.bride : "" },
    tone: details.tone,
    font: details.font,
    ...(details.greeting && { greeting: details.greeting }),
    date: details.date,
    time: "",
    venue: { name: "", hall: "", address: "", mapUrl: "", pin: "" },
    directions: [],
    gallery: [],
    timeline: [],
    program: [],
    accounts: [],
    contacts: [],
    noteTitle: "",
    note: "",
    notePhoto: "",
    letter: "",
    reception: { date: "", time: "", venue: "", address: "", text: "", photo: "" },
    links: [],
    show: { ...shownIn(id), parents: CATEGORIES[TEMPLATES[id].category].elders },
  };
}
