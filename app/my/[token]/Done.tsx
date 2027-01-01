"use client";

import { useEffect, useState } from "react";
import { ShareCard } from "@/components/ShareCard";
import { Qr, QR_SHAPES, qrSvg, type QrShape } from "@/components/Qr";
import { download, errorText } from "@/lib/client";
import { addRecent } from "@/lib/recent";

async function downloadPng(text: string, shape: QrShape, name: string) {
  const img = new Image();
  img.src = `data:image/svg+xml,${encodeURIComponent(qrSvg(text, shape))}`;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  canvas.getContext("2d")!.drawImage(img, 0, 0, 1024, 1024);
  canvas.toBlob((b) => b && download(b, name), "image/png");
}

/** Зочдод илгээх бэлэн линк, QR код. */
export function Done({ token, code, slug, url, card }: { token: string; code: string; slug: string; url: string; card: { title: string; text: string; photo: string } }) {
  const [shape, setShape] = useState<QrShape>("heart");
  const [sent, setSent] = useState("");
  const [note, setNote] = useState("");
  useEffect(() => addRecent({ token, code }), [token, code]);
  const copy = () => navigator.clipboard.writeText(url).then(() => setSent("Линкийг хууллаа. Зочдодоо илгээгээрэй."), () => setSent("Хуулж чадсангүй. Дээрх линк дээр удаан дараад хуулна уу."));
  /** Утсан дээр Messenger, Instagram, Viber зэргээ сонгох цонх нээнэ. Ийм цонхгүй хөтөч дээр линкийг хуулна. */
  async function send() {
    try {
      await (navigator.share ? navigator.share({ url }) : copy());
    } catch (e) {
      if ((e as Error).name !== "AbortError") setSent(errorText(e));
    }
  }
  const run = (action: () => Promise<unknown>, done: string) => action().then(() => setNote(done), (e) => setNote(errorText(e)));

  return (
    <>
      <div className="mt-6 rounded-xl bg-blush p-5">
        <p className="text-[15px] text-soft">Зочдод илгээх линк</p>
        <p className="mt-1 text-lg break-all select-all">{url}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" className="btn" onClick={() => void send()}>Зочдод илгээх</button>
          <button type="button" className="btn btn-quiet" onClick={() => void copy()}>Линк хуулах</button>
          <a href={url} target="_blank" className="btn btn-quiet">Урилгаа үзэх</a>
        </div>
        <p role="status" className="mt-3 empty:hidden">{sent}</p>
        <p className="mt-6 mb-3 text-[15px] text-soft">Чатад ингэж харагдана</p>
        <ShareCard {...card} />
      </div>
      <section aria-labelledby="qr-h" className="mt-5 grid items-center gap-5 rounded-xl border border-line p-4 sm:grid-cols-[150px_1fr]">
        <Qr text={url} shape={shape} label="Урилгын QR код" className="w-[150px] max-sm:mx-auto" />
        <div>
          <h2 id="qr-h" className="text-lg">QR код</h2>
          <p className="mt-1 text-sm text-soft">Цаасан урилга, ширээний картан дээрээ хэвлүүлж болно.</p>
          <div role="group" aria-label="QR хэлбэр" className="mt-3 flex gap-2">
            {(Object.keys(QR_SHAPES) as QrShape[]).map((s) => (
              <button key={s} type="button" aria-pressed={shape === s} onClick={() => setShape(s)} className="min-h-11 cursor-pointer rounded-lg border border-line px-3.5 text-[14.5px] aria-pressed:border-ink aria-pressed:bg-milk">{QR_SHAPES[s]}</button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="btn btn-quiet px-4" onClick={() => run(() => downloadPng(url, shape, `${slug}-qr.png`), "QR зургийг татлаа.")}>QR татах (PNG)</button>
            <button type="button" className="btn btn-quiet px-4" onClick={() => download(new Blob([qrSvg(url, shape)], { type: "image/svg+xml" }), `${slug}-qr.svg`)}>Хэвлэлд (SVG)</button>
          </div>
        </div>
      </section>
      <p role="status" className="mt-3 empty:hidden">{note}</p>
    </>
  );
}
