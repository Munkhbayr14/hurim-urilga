"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, errorText } from "@/lib/client";
import { CLOSE_DAYS, closingDate, dotDate } from "@/lib/date";
import type { InvitationData } from "@/lib/types";
import { MAX_MOVES, type missingFields } from "@/lib/validate";

/** Засварын сүүлийн алхам: хаягаа сонгож, дутууг шалгаад төлнө. Төлмөгц урилга түгжигдэнэ. */
export function Finish({ paid, price, short, token, siteUrl, data, since, missing, onMissing, twoPhotos, flush, slug, setSlug }: {
  /** Төлсөн ч мэдээлэл нь дутуу тул нээгдээгүй */ paid: boolean; price: string; /** Төлсөн дүн нь сонгосон загварын үнэд хүрэхгүй бол тайлбар */ short: string; token: string; siteUrl: string; data: InvitationData; /** "хурим болсноос" */ since: string; missing: ReturnType<typeof missingFields>; /** Дутуу талбар руу нь аваачна */ onMissing: (group: string) => void; /** Нүүр нь хоёр зурагтай эсэх */ twoPhotos: boolean;
  flush: () => Promise<boolean>; slug: string; setSlug: (s: string) => void;
}) {
  const router = useRouter();
  const until = closingDate(data);
  const [draft, setDraft] = useState(slug);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const samples = [data.coverPhoto, twoPhotos ? data.secondPhoto : "", data.show.ending ? data.endingPhoto : ""].some((p) => p.startsWith("/samples/"));

  async function run(action: () => Promise<string>) {
    setBusy(true);
    setNote("");
    setError("");
    try {
      setNote(await action());
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  const saveSlug = async () => {
    const r = await api<{ slug: string }>(`/api/invitations/${token}/slug`, "POST", { slug: draft });
    setSlug(r.slug);
    setDraft(r.slug);
    return "Хаяг хадгалагдлаа.";
  };

  const finish = () =>
    run(async () => {
      if (!(await flush())) throw new Error("Сүүлийн засвар хадгалагдаагүй байна. Интернэт холболтоо шалгаад дахин оролдоно уу.");
      if (draft !== slug) await saveSlug();
      if (paid) await api(`/api/invitations/${token}/publish`, "POST");
      router.push(paid ? `/my/${token}` : `/pay/${token}`);
      return "";
    });

  return (
    <div className="grid gap-7">
      <form onSubmit={(e) => { e.preventDefault(); void run(saveSlug); }}>
        <label htmlFor="slug" className="text-[15px] font-medium">Урилгын хаягаа сонгоорой</label>
        <div className="flex gap-2">
          <input id="slug" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={40} placeholder="bat-nomin" autoCapitalize="none" autoComplete="off" spellCheck={false} className="field min-w-0 flex-1" aria-describedby="slug-h" />
          <button className="btn btn-quiet mt-1 px-4" disabled={busy || draft === slug}>Хадгалах</button>
        </div>
        <p id="slug-h" className="mt-1.5 text-sm text-soft">Зочдод очих линк: <span className="break-all text-ink">{siteUrl}/i/{draft || "..."}</span><br />Латин жижиг үсэг, тоо, дундуур зураас ашиглана. Төлсний дараа хаягаа солих боломжгүй.</p>
        <p role="status" className="mt-2 empty:hidden">{note}</p>
      </form>

      {missing.length > 0 && (
        <div className="rounded-xl bg-blush p-4">
          <p className="font-medium">{paid ? "Урилгаа нээхээс өмнө бөглөнө үү:" : "Төлөхөөс өмнө бөглөнө үү:"}</p>
          <ul className="mt-2 grid gap-2">
            {missing.map((m) => (
              <li key={m.label}><button type="button" onClick={() => onMissing(m.group)} className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-md bg-paper px-4 py-2 text-left">{m.label}<span className="shrink-0 text-rosy">Бөглөх</span></button></li>
            ))}
          </ul>
        </div>
      )}
      {short && <p className="rounded-xl bg-blush p-4">{short}</p>}
      {samples && <p className="rounded-xl bg-blush p-4">Жишээ зураг үлдсэн байна. “Нүүр”, “Төгсгөлийн зураг” хэсгээс өөрийн зургаар солиорой.</p>}
      {!data.show.rsvp && <p className="rounded-xl bg-blush p-4">“Ирэх эсэх” хэсгийг нуусан байна. Зочид хариугаа өгч чадахгүй тул хэн ирэхийг харах боломжгүй.</p>}

      <div>
        <div className="mb-5 flex gap-3 rounded-xl border border-[#efdfa8] bg-[#fdf7e1] p-4 text-[15px] text-[#66541c]">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0" aria-hidden="true"><path d="M10 2.8 18.2 17H1.8Z" /><path d="M10 8v4.2M10 14.6v.1" /></svg>
          <div className="grid gap-2">
            <p>Урилгаа эхнээс нь дуустал сайтар шалгаарай. {paid ? "Нээсний" : "Төлсний"} дараа нэр, зураг, үгээ засах боломжгүй. Баяр хойшилбол өдөр, цаг, газраа {MAX_MOVES} удаа өөрчилж болно.</p>
            {until && <p>Урилга {data.show.reception && data.reception.date > data.date ? "хүлээн авалт болсноос" : since} хойш {CLOSE_DAYS} хоног буюу <strong className="font-medium whitespace-nowrap">{dotDate(until)}</strong> хүртэл зочдод нээлттэй. Тэр өдөр зураг, дуу, үг, зочдын хариу бүрмөсөн устаж, линк дээр “Баярлалаа” гэсэн талархлын үг гарна.</p>}
          </div>
        </div>
        <button type="button" className="btn min-h-[54px] max-lg:w-full" disabled={busy || missing.length > 0 || !!short} onClick={finish}>{paid ? "Урилгаа нээж, линкээ авах" : `${price} төлж, линкээ авах`}</button>
        {!paid && <p className="mt-3 text-[15px] text-soft">Нэг удаа төлнө. Төлмөгц урилгын линк, QR код бэлэн болно.</p>}
      </div>
      <p role="alert" className="text-danger empty:hidden">{error}</p>
    </div>
  );
}
