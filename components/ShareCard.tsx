import { SITE_NAME } from "@/lib/config";

/** Чатад линк илгээхэд гарах картын дүрс. Зургийг Facebook-ийн стандарт харьцаагаар голоос нь тайрна. */
export function ShareCard({ title, text, photo }: { title: string; text: string; photo: string }) {
  return (
    <div className="w-full max-w-[320px] overflow-hidden rounded-2xl border border-line bg-paper shadow-[0_6px_18px_rgb(90_50_60/0.08)]">
      <img src={photo} alt="Картын зураг" className="aspect-[1.91] w-full bg-milk object-cover" />
      <div className="px-4 pt-3 pb-3.5 font-sans">
        <p className="text-[15.5px] leading-snug font-medium break-words">{title}</p>
        {text && <p className="mt-1 text-[13.5px] leading-snug break-words text-soft">{text}</p>}
        <p className="mt-2.5 border-t border-line pt-2.5 text-[12px] text-soft">{SITE_NAME}</p>
      </div>
    </div>
  );
}
