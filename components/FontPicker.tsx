import type { CSSProperties } from "react";
import { FONT_IDS, FONTS, type FontId } from "@/lib/fonts";

const look = (id: FontId | ""): CSSProperties => {
  const { family, size } = FONTS[id || "raleway"];
  return { fontFamily: `var(${family})`, fontSizeAdjust: size ?? "none", ...(!id && { fontStyle: "italic" }) };
};

/** Үсгийн фонтыг нэрээр нь биш, өөрийнх нь бичгээр харж сонгоно. names нь урилга дээрх нэрс: товчинд багтах богиныг нь харуулна. */
export function FontPicker({ value, names, onPick }: {
  value: FontId | ""; names: string[]; onPick: (id: FontId | "") => void;
}) {
  const sample = names.reduce((a, b) => (b.length < a.length ? b : a));
  return (
    <fieldset className="min-w-0">
      <legend className="text-[14.5px] font-medium">Үсгийн фонт</legend>
      {/* Утсан дээр нэг эгнээгээр, хажуу тийш гүйлгэнэ */}
      <div className="mt-2 flex snap-x gap-2 overflow-x-auto pb-2 [scrollbar-width:none] max-lg:-mx-5 max-lg:px-5 lg:grid lg:grid-cols-2 lg:overflow-visible lg:pb-0 lg:@md:grid-cols-3">
        {(["", ...FONT_IDS] as const).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={value === id}
            onClick={() => onPick(id)}
            className="w-[124px] min-w-0 shrink-0 cursor-pointer snap-start scroll-ml-5 rounded-md border border-line bg-paper px-2 py-2 text-center hover:bg-milk aria-pressed:border-dark aria-pressed:bg-blush lg:w-auto"
          >
            <span aria-hidden="true" className="block truncate text-[18px] leading-[30px] font-light" style={look(id)}>{sample}</span>
            <span className="block truncate text-[12.5px] leading-[18px] text-soft">{id ? FONTS[id].name : "Загварын өөрийн"}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
