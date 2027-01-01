import type { CSSProperties } from "react";
import { FONT_IDS, FONTS, type FontId } from "@/lib/fonts";

const look = (id: FontId): CSSProperties => ({ fontFamily: `var(${FONTS[id].family})`, fontSizeAdjust: FONTS[id].size ?? "none" });

/** Үсгийн фонтыг нэрээр нь биш, өөрийнх нь бичгээр харж сонгоно. names нь урилга дээрх нэрс: товчинд багтах богиныг нь харуулна. */
export function FontPicker({ value, names, onPick, row = false }: {
  value: FontId | ""; names: string[]; onPick: (id: FontId | "") => void; /** Утсан дээр нэг эгнээгээр, хажуу тийш гүйлгэнэ */ row?: boolean;
}) {
  const sample = names.reduce((a, b) => (b.length < a.length ? b : a));
  return (
    <fieldset className="min-w-0">
      <legend className="text-[14.5px] font-medium">Үсгийн фонт</legend>
      <div className={row ? "-mx-5 mt-2 flex snap-x gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none]" : "mt-2 grid grid-cols-2 gap-2 @md:grid-cols-3"}>
        {(["", ...FONT_IDS] as const).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={value === id}
            onClick={() => onPick(id)}
            className={`min-w-0 cursor-pointer rounded-md border border-line bg-paper px-2 py-2 text-center hover:bg-milk aria-pressed:border-dark aria-pressed:bg-blush ${row ? "w-[124px] shrink-0 snap-start scroll-ml-5" : ""}`}
          >
            <span aria-hidden="true" className={`block truncate text-[18px] leading-[30px] ${id ? "" : "font-cute font-light"}`} style={id ? look(id) : undefined}>{sample}</span>
            <span className="block truncate text-[12.5px] leading-[18px] text-soft">{id ? FONTS[id].name : "Загварын өөрийн"}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
