"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Area, MapLink, Text } from "@/components/editor/fields";
import { api, errorText } from "@/lib/client";
import { longDate } from "@/lib/date";
import type { MovePatch } from "@/lib/move";

type Props = {
  token: string;
  version: number;
  patch: MovePatch;
  /** Өөрчлөх боломж хэд үлдсэн */
  left: number;
  /** Урилга хаагдах өдөр. Үүнээс өмнө өөрчилнө. */
  until: string;
  labels: { day: string; place: string };
  /** Урилга дээр байгаа хэсгүүд */
  has: { reception: boolean; /** Хүлээн авалтын замын бүдүүвч зураг */ sketch: boolean; program: string[] };
};

/** Баяр хойшлоход өдөр, цаг, газраа өөрчилнө. Бусад нь түгжээтэй. */
export function Postpone(props: Props) {
  const { left, until } = props;
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <section aria-labelledby="move-h" className="mt-5 rounded-xl border border-line p-5">
      <h2 id="move-h" className="text-lg font-medium">Хойшилсон уу? Газраа сольсон уу?</h2>
      {saved && !open && <p role="status" className="mt-3 rounded-xl bg-[#e6efe1] px-4 py-3 text-[#48613c]">Өөрчиллөө. Шинэ мэдээлэл 1 минутын дотор урилга дээр гарна. Зочдод өөрөө мэдэгдэл очихгүй тул линкээ дахин илгээж хэлээрэй.</p>}
      {left > 0 ? (
        <>
          <p className="mt-2 text-soft">Өдөр, цаг, газраа эндээс өөрчилнө. Линк, QR код хэвээрээ, нэмэлт төлбөргүй. <strong className="font-medium text-ink">{left} удаа</strong> өөрчлөх боломж байна.</p>
          <p className="mt-2 text-soft"><strong className="font-medium whitespace-nowrap text-ink">{until}</strong>-нд урилга устах тул түүнээс өмнө өөрчлөөрэй.</p>
          {open
            ? <Form {...props} onClose={() => setOpen(false)} onSaved={() => { setOpen(false); setSaved(true); }} />
            : <button type="button" className="btn btn-quiet mt-4" onClick={() => setOpen(true)}>Өдөр, газраа өөрчлөх</button>}
        </>
      ) : <p className="mt-2 text-soft">Өдөр, газраа өөрчлөх боломжоо бүгдийг ашигласан байна.</p>}
    </section>
  );
}

function Form({ token, version, patch, left, labels, has, onClose, onSaved }: Props & { onClose: () => void; onSaved: () => void }) {
  const router = useRouter();
  const [d, setD] = useState(patch);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (next: Partial<MovePatch>) => setD((x) => ({ ...x, ...next }));
  const setVenue = (next: Partial<MovePatch["venue"]>) => setD((x) => ({ ...x, venue: { ...x.venue, ...next } }));
  const setParty = (next: Partial<MovePatch["reception"]>) => setD((x) => ({ ...x, reception: { ...x.reception, ...next } }));
  const renamed = d.venue.name !== patch.venue.name || d.venue.address !== patch.venue.address;
  const oldMap = renamed && !!d.venue.mapUrl && d.venue.mapUrl === patch.venue.mapUrl;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const ask = [
      "Урилга дээр ингэж гарна:",
      `${d.date && longDate(d.date)}, ${d.time}`,
      [d.venue.name, d.venue.hall].filter((x) => x.trim()).join(", "),
      "",
      left > 1 ? `Дараа нь дахин ${left - 1} удаа өөрчилж болно. Өөрчлөх үү?` : "Энэ бол сүүлийн боломж. Дахин өөрчлөх боломжгүй. Өөрчлөх үү?",
    ];
    if (!window.confirm(ask.join("\n"))) return;
    setBusy(true);
    setError("");
    try {
      await api(`/api/invitations/${token}/move`, "POST", { ...d, from: version });
      router.refresh();
      onSaved();
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-5 grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Text label={labels.day} type="date" value={d.date} onChange={(date) => set({ date })} />
        <Text label="Эхлэх цаг" type="time" value={d.time} onChange={(time) => set({ time })} />
        <Text label={labels.place} max={80} value={d.venue.name} onChange={(name) => setVenue({ name })} />
        <Text label="Танхим" max={80} value={d.venue.hall} onChange={(hall) => setVenue({ hall })} />
        <div className="sm:col-span-2"><Text label="Хаяг" max={200} value={d.venue.address} onChange={(address) => setVenue({ address })} /></div>
        <div className="sm:col-span-2"><MapLink venue={d.venue} onChange={(edit) => setD((x) => ({ ...x, venue: edit(x.venue) }))} /></div>
      </div>
      {oldMap && <p className="rounded-xl bg-blush px-4 py-3 text-[15px]">Газрын зураг хуучин газраа зааж байна. Өөр газар болсон бол Google Maps линкээ солих эсвэл арилгаарай.</p>}
      {d.directions.map((w, i) => (
        <Area key={i} label={`Ирэх зам: ${w.title || i + 1}`} max={300} rows={3} value={w.text} onChange={(text) => set({ directions: d.directions.map((x, k) => (k === i ? { ...x, text } : x)) })} />
      ))}
      {has.program.length > 0 && (
        <fieldset className="min-w-0">
          <legend className="text-[15px] font-medium">Хөтөлбөрийн цаг</legend>
          <div className="mt-2 grid gap-4 sm:grid-cols-2">
            {has.program.map((title, i) => <Text key={i} label={title || `${i + 1}-р мөр`} type="time" value={d.program[i] ?? ""} onChange={(time) => set({ program: d.program.map((x, k) => (k === i ? time : x)) })} />)}
          </div>
        </fieldset>
      )}
      {has.reception && (
        <fieldset className="min-w-0">
          <legend className="text-[15px] font-medium">Хүлээн авалт</legend>
          <div className="mt-2 grid gap-4 sm:grid-cols-2">
            <Text label="Өдөр" type="date" value={d.reception.date} onChange={(date) => setParty({ date })} />
            <Text label="Цаг" type="time" value={d.reception.time} onChange={(time) => setParty({ time })} />
            <Text label="Газар" max={120} value={d.reception.venue} onChange={(venue) => setParty({ venue })} />
            <Text label="Хаяг" max={200} value={d.reception.address} onChange={(address) => setParty({ address })} />
          </div>
          {has.sketch && <p className="mt-2 text-sm text-soft">Газар, хаягаа сольвол замын бүдүүвч зураг урилгаас хасагдана.</p>}
        </fieldset>
      )}
      <p className="text-[15px] text-soft">Нэр, зураг, үг өөрчлөгдөхгүй. Урилгын үгэндээ өдрөө бичсэн бол тэр нь хэвээр үлдэнэ.</p>
      <p role="alert" className="text-danger empty:hidden">{error}</p>
      <div className="flex flex-wrap gap-3">
        <button className="btn" disabled={busy}>{busy ? "Хадгалж байна" : "Өөрчлөх"}</button>
        <button type="button" className="btn btn-quiet" disabled={busy} onClick={onClose}>Болих</button>
      </div>
    </form>
  );
}
