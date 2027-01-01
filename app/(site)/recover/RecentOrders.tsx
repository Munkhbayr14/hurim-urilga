"use client";

import { useEffect, useState } from "react";
import { readRecent, removeRecent, type Recent } from "@/lib/recent";

export function RecentOrders() {
  const [items, setItems] = useState<Recent[]>([]);
  useEffect(() => {
    // localStorage серверт байхгүй тул хуудас ачаалсны дараа уншина.
    const frame = requestAnimationFrame(() => setItems(readRecent()));
    return () => cancelAnimationFrame(frame);
  }, []);
  if (items.length === 0) return null;
  return (
    <section className="mt-10 rounded-xl bg-blush p-5">
      <h2 className="text-lg font-medium">Энэ төхөөрөмж дээр хийсэн урилга</h2>
      <ul className="mt-3">
        {items.map((x) => (
          <li key={x.token} className="flex flex-wrap items-center justify-between gap-x-4 border-t border-ink/15 py-2 first:border-0">
            <a href={`/edit/${x.token}`} className="py-2 font-medium underline underline-offset-4">{x.code} нээх</a>
            <button type="button" className="min-h-11 cursor-pointer px-2 text-[15px] text-soft hover:underline" aria-label={`${x.code} кодыг энэ жагсаалтаас хасах`} onClick={() => setItems(removeRecent(x.token))}>Жагсаалтаас хасах</button>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[15px] text-soft">Бусадтай дундаа хэрэглэдэг төхөөрөмж бол жагсаалтаас хасаарай.</p>
    </section>
  );
}
