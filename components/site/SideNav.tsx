"use client";

import { useEffect, useState } from "react";
import { Icon, type IconName } from "@/components/invitation/ornaments";

/** Уншиж буй хэсгээ тодруулдаг хажуугийн цэс. */
export function SideNav({ items }: { items: { id: string; label: string; icon: IconName }[] }) {
  const [at, setAt] = useState(items[0].id);
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => { for (const e of entries) if (e.isIntersecting) setAt(e.target.id); },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    items.forEach((x) => { const el = document.getElementById(x.id); if (el) seen.observe(el); });
    return () => seen.disconnect();
  }, [items]);
  return (
    <nav aria-label="Давуу талууд" className="flex gap-2 max-lg:overflow-x-auto max-lg:pb-2 lg:sticky lg:top-32 lg:grid lg:self-start">
      {items.map((x) => (
        <a key={x.id} href={`#${x.id}`} aria-current={at === x.id ? "true" : undefined} className="flex min-h-12 items-center gap-4 rounded-lg px-3 text-[15px] whitespace-nowrap text-soft hover:text-ink aria-[current]:bg-blush aria-[current]:text-ink">
          <Icon name={x.icon} size={22} />{x.label}
        </a>
      ))}
    </nav>
  );
}
