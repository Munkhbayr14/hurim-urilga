import Link from "next/link";
import { Icon } from "@/components/invitation/ornaments";
import { formatMnt, PRICE_MNT, SITE_NAME, SPECIAL_PRICE_MNT, SUPPORT } from "@/lib/config";
import { Menu, Nav } from "./Nav";
import { Sparkles } from "./Sparkles";

const SLOGAN = "Хамгийн нандин мөчийн тань эхний хуудас";

export function Header() {
  return (
    <div className="sticky top-0 z-40 max-md:-top-8">
      <div className="bg-blush text-[12.5px]">
        <div className="wide flex h-8 items-center gap-7">
          <div className="min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_16px,#000_calc(100%-16px),transparent)]">
            <div className="slide [--slide:46s]">
              {[0, 1].map((half) => (
                <p key={half} aria-hidden={half === 1} className="flex shrink-0">
                  {Array.from({ length: 6 }, (_, i) => <span key={i} aria-hidden={i > 0} className="pr-[84px] whitespace-nowrap">{SLOGAN}</span>)}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
      <header className="border-b border-line bg-paper">
        <div className="wide flex h-16 items-center gap-2 sm:gap-3 2xl:h-[72px]">
          <Link href="/" className="logo mr-auto text-[19px] max-[359px]:text-[16px] sm:text-[20px] xl:ml-[3px] 2xl:text-[23px]">{SITE_NAME}</Link>
          <Nav />
          <Link href="/recover" className="relative inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-petal bg-blush px-3.5 text-[13px] font-medium whitespace-nowrap after:absolute after:inset-x-0 after:-inset-y-1 hover:bg-petal max-[359px]:px-2 max-[359px]:text-[12px] 2xl:min-h-[46px] 2xl:px-5 2xl:text-[14.5px]"><span className="max-[374px]:hidden"><Icon name="envelope" size={16} /></span>Миний урилга</Link>
          <Link href="/templates" className="btn-dark hidden text-[12.5px] min-[540px]:inline-flex 2xl:min-h-[46px] 2xl:px-[22px] 2xl:text-[14.5px]"><Sparkles />Урилга хийх</Link>
          <Menu />
        </div>
      </header>
    </div>
  );
}

const MARKS = [
  "M4 176C40 150 62 96 58 40 86 60 92 104 74 140c30-22 62-26 92-14-24 24-58 34-94 30 30 14 48 38 52 70-34-8-58-30-66-58-8 26-28 40-54 44 0-14-4-26-10-36Z",
  "M90 176C46 120 40 40 76 12c22 18 26 54 20 96 12-46 34-76 66-84 12 40-14 104-72 152Z",
  "M96 96C84 40 100 8 128 6c10 30-2 66-32 90 36-34 74-42 92-24-12 28-50 40-92 24 44 6 70 32 68 60-32 2-62-24-68-60 4 44-14 76-42 82-14-30 6-68 42-82-40 18-78 12-90-12 22-22 62-18 90 12C54 66 40 28 58 8c26 8 42 46 38 88Z",
];

/** Дэвсгэрийн цэцэг, навчны хэлбэрүүд. */
function Petals() {
  const at = [
    { d: 0, c: "left-[-40px] top-[-60px] w-[340px] rotate-[8deg]" },
    { d: 1, c: "left-[24%] top-[-90px] w-[250px] rotate-[24deg] max-md:hidden" },
    { d: 2, c: "left-[14%] bottom-[-120px] w-[330px]" },
    { d: 1, c: "left-[62%] top-[-110px] w-[240px] rotate-[168deg] max-md:hidden" },
    { d: 1, c: "right-[8%] bottom-[-30px] w-[250px] rotate-[-6deg]" },
    { d: 0, c: "right-[-120px] top-[-70px] w-[300px] rotate-[190deg]" },
  ];
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden text-[#f0e4e5]" aria-hidden="true">
      {at.map((x, i) => <svg key={i} viewBox="0 0 200 200" fill="currentColor" className={`absolute ${x.c}`}><path d={MARKS[x.d]} /></svg>)}
    </div>
  );
}

export { Petals };

const contacts = () =>
  [
    SUPPORT.phone && { href: `tel:${SUPPORT.phone}`, label: SUPPORT.phone },
    SUPPORT.email && { href: `mailto:${SUPPORT.email}`, label: SUPPORT.email },
  ].filter((x) => !!x);

export function Footer() {
  const tile = "flex items-center justify-between gap-6 rounded-lg border px-[18px] py-[13px] sm:w-[278px]";
  const links = [
    { href: "/news#sanal", label: "Санал хүсэлт" },
    ...(SUPPORT.instagram ? [{ href: SUPPORT.instagram, label: "Instagram" }] : []),
    { href: "/recover", label: "Миний урилга" },
    { href: "/texts", label: "Урилгын үг" },
    { href: "/terms", label: "Үйлчилгээний нөхцөл" },
    { href: "/privacy", label: "Нууцлалын бодлого" },
  ];
  return (
    <footer className="bg-paper">
      <div className="wide pt-[50px] pb-9">
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-7">
          <div>
            <p className="text-[18px] leading-[1.4]">Нандин өдөр тань урилгаас эхэлнэ.</p>
            <p className="mt-2 text-[13px] text-soft">Зураг, үгээ оруулаад хайртай хүмүүстээ илгээгээрэй.</p>
          </div>
          <div className="grid w-full gap-3.5 sm:w-auto sm:grid-cols-2">
            <Link href="/templates" className={`${tile} border-line bg-[#faf9f7] hover:bg-milk`}>
              <span><span className="block text-[14px] font-medium">Загвар үзэх</span><span className="mt-0.5 block text-[12px] text-soft">Бэлэн урилга ямар харагдахыг үзээрэй</span></span>
              <Icon name="up" size={20} />
            </Link>
            <Link href="/templates" className={`${tile} border-petal bg-blush hover:bg-petal`}>
              <span><span className="block text-[14px] font-medium">Урилга хийх</span><span className="mt-0.5 block text-[12px] text-soft">Эхлээд засаж үзээд, таалагдвал төлнө</span></span>
              <span className="-rotate-90"><Icon name="down" size={20} /></span>
            </Link>
          </div>
        </div>
        <ul className="mt-[29px] flex flex-wrap gap-x-10 border-y border-line py-1.5 text-[14px] font-medium sm:gap-x-16">
          {links.map((x) => <li key={x.href}><Link className="inline-block py-[13px] hover:underline" href={x.href}>{x.label}</Link></li>)}
        </ul>
        <div className="mt-3.5 flex flex-wrap justify-between gap-x-10 gap-y-1 text-[13px] leading-6 text-soft">
          <div>
            <p>Нэг урилга {formatMnt(PRICE_MNT)} · Онцгой загвар {formatMnt(SPECIAL_PRICE_MNT)} · Нэг удаагийн төлбөр · QPay</p>
            <p>
              Хурим · Төрсөн өдөр · Шинэ жил · Даахь үргээх
              {contacts().map((c) => <span key={c.href}> · <a className="hover:underline" href={c.href}>{c.label}</a></span>)}
            </p>
          </div>
          <div className="sm:text-right">
            <p>Баярт өдөр тань мартагдашгүй дурсамж болог <svg viewBox="0 0 14 12" className="inline h-[10px] w-3 fill-current text-rose" aria-hidden="true"><path d="M7 11.500C2.500 8.500.500 6.200.500 3.800A3.300 3.300 0 0 1 7 2.400a3.300 3.300 0 0 1 6.500 1.400c0 2.400-2 4.700-6.500 7.700Z" /></svg></p>
            <p>© <span className="uppercase">{SITE_NAME}</span></p>
          </div>
        </div>
      </div>
    </footer>
  );
}

/** Хуудасны төгсгөлийн цагаан зурвас: үг, нэг товч. */
export function EndBar({ title, text, href, label }: { title: string; text: string; href: string; label: string }) {
  return (
    <div className="card mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 px-6 py-[21px]">
      <div>
        <p className="text-[16px] leading-[1.4] font-medium">{title}</p>
        <p className="mt-1 text-[13px] text-soft">{text}</p>
      </div>
      <Link href={href} className="btn-petal">{label}</Link>
    </div>
  );
}

/** Баруун доод буланд дагах тусламжийн товч. */
export function HelpBubble({ raised = false }: { raised?: boolean }) {
  return (
    <Link
      href="/guide"
      aria-label="Тусламж, заавар"
      title="Тусламж, заавар"
      className={`fixed right-5 z-30 grid size-14 place-items-center rounded-[28px_28px_28px_6px] bg-petal shadow-[0_6px_16px_rgb(0_0_0/0.14)] transition-transform hover:-translate-y-0.5 md:right-[29px] ${raised ? "bottom-[84px] max-md:hidden min-[1200px]:bottom-[41px]" : "bottom-6 md:bottom-[41px]"}`}
    >
      <Logo />
    </Link>
  );
}

/** cople лого. Хөтчийн табны дүрстэй (app/icon.svg) ижил зураас. */
const Logo = () => (
  <svg width="30" height="30" viewBox="5 11 82 82" fill="none" aria-hidden="true">
    <path d="M72.98 32.72A30 30 0 1 0 72.98 71.28" stroke="#2d2140" strokeWidth="17" strokeLinecap="round" />
    <path fill="#ff4d6d" transform="rotate(-12 51 52) translate(32 33.4) scale(.38)" d="M50 24C47 17 42 13 34.5 13C22.5 13 12 22.5 12 37C12 57 33 72 47.5 83Q50 85 52.5 83C67 72 88 57 88 37C88 22.5 77.5 13 65.5 13C58 13 53 17 50 24Z" />
  </svg>
);
