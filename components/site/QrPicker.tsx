"use client";

import Link from "next/link";
import { useState } from "react";
import { Qr, QR_SHAPES, type QrShape } from "@/components/Qr";

/** QR хуудасны баруун талын карт: хэлбэрээ сольж харна. */
export function QrPicker({ sample, price }: { sample: string; price: string }) {
  const [shape, setShape] = useState<QrShape>("heart");
  return (
    <div className="rounded-[20px] bg-[#f4efec] p-4 sm:p-7">
      <div className="rounded-2xl bg-paper px-4 pt-[18px] pb-[21px] shadow-[0_4px_12px_rgb(0_0_0/0.06)] sm:px-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-[15px] font-medium">QR кодын хэлбэр</h2>
          <p className="flex items-center gap-2 text-[12px] text-soft"><span className="size-1.5 rounded-full bg-[#a39c9e]" aria-hidden="true" />Жишээ</p>
        </div>
        <div role="group" aria-label="QR кодын хэлбэр" className="mt-3 grid grid-cols-2 gap-2">
          {(Object.keys(QR_SHAPES) as QrShape[]).map((s) => (
            <button key={s} type="button" aria-pressed={shape === s} onClick={() => setShape(s)} className="min-h-[47px] cursor-pointer rounded-lg border border-line text-[13.5px] font-medium hover:bg-milk aria-pressed:border-[#8f888a] aria-pressed:bg-[#efedee]">{QR_SHAPES[s]}</button>
          ))}
        </div>
        <div className="mt-3 grid h-[224px] place-content-center justify-items-center gap-2 rounded-lg bg-[#f7f7f7] pt-1">
          <Qr key={shape} text={sample} shape={shape} clear label={`${QR_SHAPES[shape]}, жишээ`} className={shape === "heart" ? "w-[140px]" : "w-[136px]"} />
          <p className="px-3 text-center text-[12px] text-soft">Жишээ QR · Өөрийнхөө QR-ийг төлсний дараа татна</p>
        </div>
        <p className="mt-3 grid min-h-[47px] place-items-center rounded-lg bg-[#f7f7f7] px-3 text-center text-[13.5px] font-medium text-[#77706f]">PNG, SVG файлаар татаж болно</p>
        <div className="mt-4 border-t border-line pt-4">
          <p className="text-[13px] text-[#6f625e]">Цаасан урилга, ширээний картан дээрээ хэвлүүлээрэй.</p>
          <Link href="/templates" className="btn-petal mt-3 min-h-[47px] w-full shadow-none">Урилга хийгээд QR авах · {price}</Link>
          <p className="mt-3 text-[11.5px] text-soft">Урилга бүр нэг QR кодтой. Код өөрчлөгдөхгүй.</p>
        </div>
      </div>
    </div>
  );
}
