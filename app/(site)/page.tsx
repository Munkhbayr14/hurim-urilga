import Link from "next/link";
import { Cover } from "@/components/invitation/covers";
import { Icon, type IconName } from "@/components/invitation/ornaments";
import { BuyBar } from "@/components/site/BuyBar";
import { HelpBubble, Petals } from "@/components/site/Chrome";
import { Sparkles } from "@/components/site/Sparkles";
import { Drift, Price, Rise } from "@/components/site/Move";
import { SlugStart } from "@/components/site/SlugStart";
import { CATEGORIES } from "@/lib/categories";
import { formatMnt, PRICE_MNT, SPECIAL_PRICE_MNT } from "@/lib/config";
import { NEWS } from "@/lib/news";
import { sampleData } from "@/lib/sample";
import { priceOf, TEMPLATE_LIST, TEMPLATES, type TemplateId } from "@/lib/templates";

const REASONS: { big: string; label: string; icon: IconName; text: string }[] = [
  { big: "3 алхам", label: "Сонгоно, засна, илгээнэ", icon: "timer", text: "Урилгаа өөрөө засаж үзээд,\nтаалагдвал төлж илгээнэ." },
  { big: `${TEMPLATE_LIST.length} загвар`, label: "Баяр бүрт тохирсон", icon: "sparkle", text: "Хурим, төрсөн өдөр, шинэ жил,\nдаахь үргээх ёслолд зориулав." },
  { big: "1 үнэ", label: "Нэмэлт төлбөргүй", icon: "gift", text: "Бүх загвар, бүх хэсэг нэг үнэд багтсан.\nТөлмөгц линк тань бэлэн болно." },
];

const INCLUDED: { text: string; tag: string }[] = [
  { text: "Огноо, хуанли, үлдсэн хоногийн тоолуур", tag: "Тоолуур" },
  { text: "Газрын зураг, зам заалгах товч, зогсоол, автобусны мэдээлэл", tag: "Байршил" },
  { text: "Хэн, хэдүүлээ ирэхийг “Миний урилга” хуудаснаасаа харна", tag: "Зочид" },
  { text: "30 хүртэл зурагтай цомог, он цагийн дурсамж, гар бичмэл захидал", tag: "Дурсамж" },
  { text: "Зочид дансны дугаарыг нэг даралтаар хуулна. Хүсвэл харуулахгүй ч байж болно", tag: "Бэлэг" },
  { text: "Өөрийн сонгосон хаяг, хэвлэж болох QR код", tag: "Хаяг" },
];

const RAIL: { id: TemplateId; text: string }[] = [
  { id: "yargui", text: "Нил ягаан дэлбээ эхнээсээ дуустал хуудас даган зөөлөн унана.\n\nНэрс нь үсэг үсгээрээ тодорч, нарийхан налуу бичигтэй. Цайвар дэвсгэртэй студийн зурагт хамгийн сайхан зохино." },
  { id: "terelj", text: "Хамгийн дуртай ганц зургаа онцолмоор байвал энэ загвар таарна.\n\nЗургийн доор зөвхөн хоёр нэр, огноо байрлана. Зөөлөн шаргал дэвсгэр нь цайвар хувцастай зурагт сайхан зохицдог." },
  { id: "khukh", text: "Хүүхдийн даахь үргээх ёслолд зориулсан.\n\nТоргон хадаг дэлгэц дүүрэн намирна. Зураг шаардлагагүй тул нэр, огноогоо бичээд л илгээхэд болно." },
  { id: "bayar", text: "Том үсэг, тод өнгөтэй. Нээмэгц юуны баяр болох нь шууд харагдана.\n\nХүүхдийн төрсөн өдөрт ч, найзуудын үдэшлэгт ч тохирно." },
  { id: "tsasan", text: "Сартай шөнө, цастай гацуур. Урилгыг нээхэд дэлгэц дээгүүр цас намуухан орно.\n\nБайгууллагын нэрээ томоор, доор нь үдэшлэгийн цаг, газраа бичнэ." },
  { id: "khustai", text: "Хар цагаан хоёр зурагтай. Нэр, огноо нь гэрэл зургийн хальсны бичиг шиг захаараа босоо байрлана.\n\nХуримын зургаасаа хамгийн дуртай хоёроо сонгоход л хангалттай." },
  { id: "bombolog", text: "Гараар зурсан бөмбөлөгтэй.\n\nЗураг бэлдээгүй байсан ч болно. Нэр, огноогоо бичээд л урилгаа илгээчихээрэй." },
  { id: "gatsuur", text: "Ногоон дэвсгэр дээрх цагаан ил захидал маягийн загвар.\n\nГэр бүлийн ч, хамт олны ч шинэ жилд тохирно. Мэндчилгээний үгийг хүссэнээрээ солиорой." },
  { id: "altan", text: "Хүрэн улаан дэвсгэр дээр алтан өлзий хээ.\n\nУламжлалт ёслолд зориулсан загвар. Урилгыг нээхэд өлзий хээ аажмаар зурагдаж гарна." },
];

export default function Home() {
  return (
    <>
      {/* JS ачаалагдаагүй үед хөдөлгөөнт хэсгүүд нуугдаж үлдэхгүй. */}
      <noscript><style>{`main [style*="opacity"] { opacity: 1 !important; transform: none !important; }`}</style></noscript>
      <div>
        <section className="relative isolate grid min-h-[max(560px,calc(var(--screen,100svh)-112px))] place-items-center overflow-hidden bg-[#4a3c33] text-center text-white">
          <Drift src="/samples/hero-hands.webp" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-[62%_50%]" />
          <div className="absolute inset-0 -z-10 bg-[#2a201a]/60" />
          <div className="px-5 pb-[124px]">
            <Rise now><h1 className="display text-[clamp(2rem,3.5vw,3.3rem)]">Sharing our love</h1></Rise>
            <Rise now delay={0.25} className="mt-9 text-[15.5px] leading-7 lg:mt-[62px]">
              <p>Өөрийн зураг, үгээр бүтээсэн<br />цахим урилга</p>
            </Rise>
            <Rise now delay={0.45} className="mt-9 lg:mt-[62px]">
              <Link href="/templates" className="pill px-6 text-[15px]"><Sparkles />Урилгаа хийж эхлэх</Link>
            </Rise>
          </div>
          <a href="#why" aria-label="Доош гүйлгэх" className="absolute bottom-9 grid h-11 w-16 place-items-center opacity-80 max-md:hidden">
            <svg width="56" height="18" viewBox="0 0 56 18" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 3 25 11L53 3" /></svg>
          </a>
        </section>

        <section id="why" className="wide scroll-mt-24 py-16 text-center lg:pt-[122px] lg:pb-32">
          <Rise><h2 className="text-[17px] leading-[1.9] lg:text-[19px] lg:leading-[38px]">Өөрийн хаяг · Автомат хадгалалт · Зочдын хариу<br />Баяраа илүү онцгой болгоорой</h2></Rise>
          <div className="mx-auto mt-16 grid max-w-[960px] gap-16 md:grid-cols-3 md:gap-10 lg:mt-[110px] lg:gap-[84px]">
            {REASONS.map((x, i) => (
              <Rise key={x.big} delay={i * 0.12}>
                <h3 className="display text-[38px] whitespace-nowrap lg:text-[42px]">{x.big}</h3>
                <p className="mt-7 text-[13.5px] text-blossom lg:mt-8">{x.label}</p>
                <p className="mt-10 flex justify-center border-b border-line pb-8 text-blossom"><Icon name={x.icon} size={44} /></p>
                <p className="mt-8 text-[13px] leading-5 text-soft lg:whitespace-pre-line">{x.text}</p>
              </Rise>
            ))}
          </div>
          <Rise className="mt-16 flex flex-wrap justify-center gap-3 lg:mt-[128px]">
            <Link href="/templates" className="pill pill-dark min-h-[58px] min-w-44 text-[15px]">Урилгаа хийх</Link>
            <Link href="/templates/zuleg" className="pill pill-line min-h-[58px] min-w-44 text-[15px]">Жишээ үзэх</Link>
          </Rise>
        </section>

        <section id="price" className="scroll-mt-24 bg-petal py-14 lg:pt-20 lg:pb-20">
          <div className="mx-auto max-w-[1000px] px-5 text-center">
            <Rise><h2 className="text-[18px] lg:text-[20px]">Бүх зүйл багтсан нэг урилгын үнэ</h2></Rise>
            <Rise delay={0.1}>
              <p className="mt-6 font-cute text-[42px] leading-[60px] font-light tabular-nums lg:text-[48px]"><Price amount={PRICE_MNT} /></p>
              <p className="mt-3 text-[15px] text-[#74595c]">Онцгой загвар {formatMnt(SPECIAL_PRICE_MNT)}</p>
              <p className="mt-4 text-[15px] text-[#74595c]">Нэг удаа төлнө. Нэмэлт төлбөр гарахгүй.</p>
            </Rise>
            <Rise delay={0.15} className="mt-9 rounded-2xl bg-paper px-5 py-[22px] text-left shadow-[0_10px_24px_rgb(120_70_78/0.1)] sm:px-6">
              <ul>
                {INCLUDED.map((x) => (
                  <li key={x.tag} className="flex items-center justify-between gap-6 py-2.5 text-[13.5px] leading-snug sm:min-h-[42.3px] sm:py-1">
                    <span>{x.text}</span><span className="shrink-0 text-blossom">{x.tag}</span>
                  </li>
                ))}
              </ul>
            </Rise>
            <Rise className="mt-10"><Link href="/templates" className="pill pill-dark text-[15px]">Загвараа сонгоод эхлэх</Link></Rise>
          </div>
        </section>

        <section className="overflow-hidden bg-mist pt-14 pb-16 lg:pt-20 lg:pb-24">
          <Rise className="px-5 text-center">
            <h2 className="text-[18px] lg:text-[20px]">Дөрвөн төрлийн баярт тохирсон загварууд</h2>
            <p className="mt-9 inline-grid min-h-12 place-items-center rounded bg-petal px-4 text-[15px]">Нийт {TEMPLATE_LIST.length} загвар · Нэг урилга {formatMnt(PRICE_MNT)}-өөс</p>
          </Rise>
          <div className="mt-16 [mask-image:linear-gradient(90deg,transparent,#000_9%,#000_91%,transparent)] motion-reduce:overflow-x-auto lg:mt-[92px]">
            <div className="slide pb-3 [--slide:80s]">
              {[0, 1].map((half) => (
                <ul key={half} aria-hidden={half === 1} inert={half === 1} className="flex shrink-0 gap-6 pr-6 lg:gap-8 lg:pr-8">
                  {RAIL.map(({ id, text }) => {
                    const t = TEMPLATES[id];
                    return (
                      <li key={id} className="w-[270px] shrink-0 lg:w-[288px]">
                        <Link href={`/templates/${id}`} className="flex h-full flex-col overflow-hidden rounded-2xl bg-paper shadow-[0_3px_8px_rgb(0_0_0/0.06)]">
                          <div className="h-[240px] overflow-hidden" aria-hidden="true"><div className="h-[600px]"><Cover templateId={id} data={sampleData(id)} /></div></div>
                          <div className="flex flex-1 flex-col px-6 pt-4 pb-[18px]">
                            <p className="text-[13.5px] text-blossom">{CATEGORIES[t.category].name}</p>
                            <h3 className="mt-3 text-[15px]">{t.name}</h3>
                            <p className="mt-1.5 flex-1 pb-8 text-[13.5px] leading-5 whitespace-pre-line">{text}</p>
                            <p className="flex justify-between text-[13.5px]"><span className="font-medium">Загвар үзэх</span><span className={t.special ? "text-blossom" : "text-soft"}>{t.special && "Онцгой · "}{formatMnt(priceOf(id))}</span></p>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ))}
            </div>
          </div>
          <Rise className="mt-[72px] text-center"><Link href="/templates" className="pill pill-dark text-[15px]">Бүх загвар үзэх</Link></Rise>
        </section>

        <section className="bg-[#666] px-5 pt-16 pb-16 lg:pt-24 lg:pb-24">
          <h2 className="sr-only">Шинэ мэдээ</h2>
          <ul className="mx-auto grid max-w-[960px] gap-2">
            {NEWS.slice(0, 5).map((n) => (
              <li key={n.title}>
                <Link href="/news" className="flex min-h-20 items-center gap-x-6 rounded-xl bg-paper px-5 py-4 hover:bg-[#fdf8f8] max-sm:flex-wrap sm:px-8">
                  <span className="text-[14.5px] text-blossom sm:w-[128px]">Шинэчлэл</span>
                  <span className="text-[16.5px] max-sm:order-last max-sm:w-full sm:flex-1">{n.title}</span>
                  <span className="text-[15.5px] text-soft tabular-nums max-sm:ml-auto">{n.date.slice(2)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-16 text-center"><Link href="/news" className="pill text-[15px]">Бүх мэдээ үзэх</Link></p>
        </section>

      <section id="hayag" className="relative isolate scroll-mt-24 overflow-hidden bg-[#f4eeee] px-5 pt-20 pb-36 text-center lg:pt-[139px] lg:pb-[104px]">
        <Petals />
        <Rise>
          <h2 className="text-[19px] leading-[36px] text-[#1c1a1f] lg:text-[20px]">Урилгынхаа хаягийг<br />өөрөө сонгоорой</h2>
          <SlugStart />
        </Rise>
      </section>

        <BuyBar>
          <p className="absolute bottom-full left-1/2 flex -translate-x-1/2 gap-7 rounded-lg bg-[#f7f2f1] px-3.5 py-[7px] text-[13px] whitespace-nowrap shadow-[0_2px_6px_rgb(0_0_0/0.06)] max-md:hidden">
            <span className="text-blossom"><span aria-hidden="true">★ </span>{formatMnt(PRICE_MNT)}-өөс</span>
            <span><span className="text-blossom">Нэг удаа</span> төлж, линкээ шууд авна</span>
          </p>
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(255_255_255/0),rgb(255_255_255/0.95)_26%)]" />
          <div className="mx-auto flex h-full max-w-[1060px] items-center justify-between gap-4 px-5 pt-5">
            <p className="flex items-center gap-1.5 text-[15px] max-md:hidden">
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="9" fill="var(--color-rose)" /><path d="m5.5 9.2 2.4 2.3 4.6-4.8" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span className="text-soft"><span className="font-medium text-blossom">Эхлээд засаж үзээд,</span> таалагдвал төлнө</span>
            </p>
            <div className="flex gap-1 text-[15px] max-md:w-full">
              <Link href="/guide" className="grid min-h-[52px] place-items-center rounded-xl bg-petal px-5 font-medium hover:bg-petal-deep max-md:flex-1 max-[359px]:px-2">Заавар</Link>
              <Link href="/templates" className="flex min-h-[52px] items-center justify-center gap-3.5 rounded-xl bg-dark pr-5 pl-3.5 font-medium whitespace-nowrap text-white max-sm:gap-2 max-sm:px-2.5 hover:bg-deeper max-md:flex-2">
                <span className="rounded-full bg-[#b9727e] px-2.5 py-0.5 text-[13.5px]">{formatMnt(PRICE_MNT)}<span className="max-[379px]:hidden">-өөс</span></span>Урилга хийх
              </Link>
            </div>
          </div>
        </BuyBar>
      </div>
      <HelpBubble raised />
    </>
  );
}
