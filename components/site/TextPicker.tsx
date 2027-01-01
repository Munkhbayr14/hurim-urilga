"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Icon } from "@/components/invitation/ornaments";
import { CATEGORIES, CATEGORY_LIST, type CategoryId } from "@/lib/categories";
import { rememberText } from "@/lib/recent";
import { GREETING_KINDS, GREETINGS, type Greeting } from "@/lib/sample";

type Item = Greeting & { id: string; category: CategoryId };

// Төрлүүд ээлжлэн харагдана: эхний мөрүүдэд дөрвөн баяр бүгд орно.
const ITEMS: Item[] = Array.from({ length: Math.max(...CATEGORY_LIST.map((c) => GREETINGS[c.id].length)) }, (_, i) =>
  CATEGORY_LIST.flatMap((c) => (GREETINGS[c.id][i] ? [{ ...GREETINGS[c.id][i], category: c.id, id: `${c.id}-${i}` }] : [])),
).flat();
const FILTERS = ["Бүгд", ...CATEGORY_LIST.map((c) => c.name), ...GREETING_KINDS];
const FIRST = 4;
const SIGN: Record<CategoryId, string> = { wedding: "Тэмүүлэн · Номин", birthday: "Ананд", newyear: "Хамт олон", hair: "Тэмүүжин" };

export function TextPicker() {
  const router = useRouter();
  const [filter, setFilter] = useState(FILTERS[0]);
  const [pickedId, setPicked] = useState(ITEMS[0].id);
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<string[]>([]);
  const [copied, setCopied] = useState("");
  const card = useRef<HTMLElement>(null);
  const items = ITEMS.filter((x) => filter === FILTERS[0] || CATEGORIES[x.category].name === filter || x.kind === filter);
  const picked = ITEMS.find((x) => x.id === pickedId)!;
  const more = !all && items.length > FIRST;
  const shown = more ? items.slice(0, FIRST + 2) : items;

  function pick(id: string) {
    setPicked(id);
    // Утсан дээр жишээ нь жагсаалтын доор байдаг тул тийш нь авч очно.
    if (matchMedia("(width < 64rem)").matches) card.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  async function copy(x: Item) {
    try {
      await navigator.clipboard.writeText(x.text);
      setCopied(x.id);
      setTimeout(() => setCopied((now) => (now === x.id ? "" : now)), 2000);
    } catch {
      setCopied("");
    }
  }

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,390px)] lg:gap-[42px]">
      <div>
        <div role="group" aria-label="Үгийн төрөл" className="flex flex-wrap gap-x-2 gap-y-2 lg:gap-y-5">
          {FILTERS.map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => { setFilter(f); setAll(false); }} className="min-h-[38px] cursor-pointer rounded-full px-5 text-[14px] hover:bg-blush aria-pressed:bg-[#8c6d6a] aria-pressed:text-white">{f}</button>
          ))}
        </div>
        <h2 className="mt-[22px] text-[17px] font-medium">Үгийн жишээ</h2>
        <div className="relative">
          <ul className="mt-5 grid gap-5 sm:grid-cols-2">
            {shown.map((x, i) => {
              const on = x.id === pickedId;
              const long = open.includes(x.id);
              const faded = more && i >= FIRST;
              return (
                <li key={x.id} inert={faded} className={`card flex flex-col border px-[21px] pt-[14px] pb-3 ${on ? "border-[#8c6d6a]" : "border-transparent"} ${faded ? "h-[76px] overflow-hidden" : "min-h-[248px]"}`}>
                  <div className="flex items-center justify-between border-b border-line pb-[9px]">
                    <p className="rounded-md bg-blush px-2.5 py-[5px] text-[12px] text-[#6d5a55]">{CATEGORIES[x.category].name} · {x.kind}</p>
                    <button type="button" aria-label={copied === x.id ? "Хууллаа" : "Үгийг хуулах"} title="Хуулах" onClick={() => copy(x)} className="-mr-2.5 grid size-10 cursor-pointer place-items-center">{copied === x.id ? <span className="text-[13px]">✓</span> : <Icon name="copy" size={18} />}</button>
                  </div>
                  <p className={`mt-4 flex-1 text-[14px] leading-[21px] whitespace-pre-line ${long ? "" : "line-clamp-4 max-h-[84px]"}`}>{x.text}</p>
                  <div className="mt-6 flex justify-between text-[13px]">
                    <button type="button" aria-expanded={long} onClick={() => setOpen((o) => (long ? o.filter((id) => id !== x.id) : [...o, x.id]))} className="min-h-10 cursor-pointer hover:underline">{long ? "Хураах" : "Бүтнээр харах"}</button>
                    <button type="button" aria-pressed={on} onClick={() => pick(x.id)} className="min-h-10 cursor-pointer text-plum hover:underline">{on ? "Үзэж байна" : "Урилга дээр үзэх"}</button>
                  </div>
                </li>
              );
            })}
          </ul>
          {more && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[84px] bg-[linear-gradient(180deg,rgb(244_243_241/0.3),var(--color-milk)_85%)]" aria-hidden="true" />}
        </div>
        {more && <p className="mt-12 text-center"><button type="button" onClick={() => setAll(true)} className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 px-4 text-[14px] hover:underline">Өөр үгс үзэх<Icon name="down" size={15} /></button></p>}
      </div>

      <aside ref={card} aria-label="Урилга дээрх харагдац" className="overflow-hidden rounded-2xl bg-paper shadow-[0_4px_14px_rgb(0_0_0/0.05)] max-lg:scroll-mt-20 lg:sticky lg:top-28 lg:-mt-[101px]">
        <p className="px-6 pt-4 text-[14px]">Урилга дээр ингэж харагдана</p>
        <div className="flex min-h-[490px] flex-col items-center px-5 pt-14 pb-10 text-center">
          <svg width="46" height="28" viewBox="0 0 46 28" fill="none" stroke="#777" strokeWidth="0.9" aria-hidden="true"><circle cx="15" cy="14" r="13" /><circle cx="31" cy="14" r="13" /></svg>
          <p aria-live="polite" className="mt-8 text-[15.5px] leading-[30px] whitespace-pre-line">{picked.text}</p>
          <p className="mt-7 text-[12.5px] text-soft">{SIGN[picked.category]}</p>
        </div>
        <div className="bg-[#f9f8f6] p-4 text-center">
          <button type="button" onClick={() => { rememberText({ category: picked.category, text: picked.text }); router.push(`/${CATEGORIES[picked.category].path}`); }} className="btn-petal min-h-[52px] w-full text-[15px] shadow-none">Энэ үгээр урилга хийх</button>
          <p className="mt-2 text-[12.5px] text-soft">Нэр, үгээ урилгаа засахдаа хүссэнээрээ өөрчилнө.</p>
        </div>
      </aside>
    </div>
  );
}
