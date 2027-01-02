"use client";

import { Fragment, useCallback, useEffect, useState } from "react";
import { api, download, errorText } from "@/lib/client";
import { guestsCsv } from "@/lib/csv";
import { timeAgoDate } from "@/lib/date";
import type { Rsvp, Wish } from "@/lib/types";

type Entries = { rsvps: Rsvp[]; wishes: Wish[] };

export function Guests({ token, sides, asking, movedAt }: { token: string; sides: boolean; /** Урилга дээр “Ирэх эсэх” хэсэг байгаа */ asking: boolean; /** Өдөр, газраа сүүлд өөрчилсөн мөч, ms. Өөрчлөөгүй бол 0. */ movedAt: number }) {
  const [entries, setEntries] = useState<Entries | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(
    () => api<Entries>(`/api/invitations/${token}/entries`).then(
      (e) => { setEntries(e); setError(""); },
      (e) => setError(errorText(e)),
    ),
    [token],
  );
  useEffect(() => { void load(); }, [load]);

  async function remove(type: "rsvps" | "wishes", id: string, name: string) {
    if (!window.confirm(`${name}: энэ бичвэрийг устгах уу? Буцаах боломжгүй.`)) return;
    try {
      await api(`/api/invitations/${token}/entries`, "DELETE", { type, id });
      await load();
    } catch (e) {
      setError(errorText(e));
    }
  }

  const rsvps = entries?.rsvps ?? [];
  const wishes = entries?.wishes ?? [];
  const coming = rsvps.filter((r) => r.attending);
  const away = rsvps.filter((r) => !r.attending);
  const early = rsvps.filter((r) => r.createdAt < movedAt);
  const people = (list: Rsvp[]) => list.reduce((n, r) => n + r.guests, 0);
  const sideName = (r: Rsvp) => (r.side === "groom" ? "Сүйт залуу" : "Сүйт бүсгүй");
  const sums = [
    { label: "Нийт ирэх хүн", n: people(coming), main: true },
    ...(sides ? [
      { label: "Сүйт залуугийн талаас", n: people(coming.filter((r) => r.side === "groom")) },
      { label: "Сүйт бүсгүйн талаас", n: people(coming.filter((r) => r.side === "bride")) },
    ] : []),
    { label: "Ирж чадахгүй", n: away.length },
  ];

  return (
    <div className="pt-12 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h2 className="text-lg font-medium">Хэн ирэх вэ?</h2>
        <div className="flex gap-2">
          {rsvps.length + wishes.length > 0 && (
            <button type="button" className="btn btn-quiet px-4" onClick={() => download(new Blob([guestsCsv(rsvps, wishes, sides)], { type: "text/csv;charset=utf-8" }), "zochid.csv")}>Татаж авах</button>
          )}
          <button type="button" className="btn btn-quiet px-4" onClick={() => void load()}>Шинэчлэх</button>
        </div>
      </div>
      <p role="alert" className="mt-3 text-danger empty:hidden">{error}</p>
      {!entries && !error && <p className="mt-3 text-soft">Уншиж байна</p>}
      {entries && (
        <>
          {!asking && <p className="mt-3 text-soft">Урилгадаа “Ирэх эсэх” хэсгийг оруулаагүй тул зочид хариу өгөхгүй.</p>}
          {asking && (
            <>
              <dl className={`mt-5 grid grid-cols-2 gap-2.5 ${sides ? "sm:grid-cols-4" : ""}`}>
                {sums.map((x) => (
                  <div key={x.label} className={`flex flex-col justify-between rounded-xl px-4 py-3.5 ${x.main ? "bg-blush" : "bg-milk"}`}>
                    <dt className="text-[13.5px] leading-snug text-soft">{x.label}</dt>
                    <dd className="mt-1 text-[24px] leading-tight tabular-nums">{x.n} <span className="text-[14px] text-soft">хүн</span></dd>
                  </div>
                ))}
              </dl>
              {early.length > 0 && <p className="mt-4 rounded-xl bg-[#fdf7e1] px-4 py-3 text-[15px] text-[#66541c]">{early.length} хариу өөрчлөлтөөс өмнө ирсэн. Тэр зочдоос ирж чадах эсэхийг нь дахин асуугаарай. Дахин хариулсан бол хуучин хариуг нь устгавал хүний тоо давхардахгүй.</p>}
              <div className={box}>
                <table className={table}>
                  <thead>
                    <tr>
                      <th scope="col">Зочны нэр</th>
                      {sides && <th scope="col" className="max-sm:hidden">Аль талаас</th>}
                      <th scope="col">Ирэх эсэх</th>
                      <th scope="col">Хэдүүлээ</th>
                      <th scope="col"><span className="sr-only">Устгах</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...coming, ...away].map((r) => (
                      <Fragment key={r.id}>
                        <tr>
                          <td>
                            <p className="font-medium">{r.name}</p>
                            {sides && <p className="text-[13.5px] text-soft sm:hidden">{sideName(r)}</p>}
                            <p className="text-[12.5px] text-soft min-[360px]:whitespace-nowrap">{timeAgoDate(r.createdAt)}</p>
                            {r.createdAt < movedAt && <p className="text-[12.5px] text-[#8a6a1c]">Өөрчлөлтөөс өмнө</p>}
                          </td>
                          {sides && <td className="whitespace-nowrap max-sm:hidden">{sideName(r)}</td>}
                          <td><span className={`inline-block rounded-full px-2.5 py-0.5 text-[13.5px] whitespace-nowrap max-[359px]:px-2 ${r.attending ? "bg-[#e6efe1] text-[#48613c]" : "bg-milk text-soft"}`}>{r.attending ? "Ирнэ" : "Ирэхгүй"}</span></td>
                          <td className="whitespace-nowrap tabular-nums">{r.attending ? `${r.guests} хүн` : "–"}</td>
                          <td className={bin}><Remove name={r.name} onClick={() => remove("rsvps", r.id, r.name)} /></td>
                        </tr>
                        {r.note && <tr><td colSpan={sides ? 5 : 4} className="!border-0 !pt-0 text-[14.5px]">“{r.note}”</td></tr>}
                      </Fragment>
                    ))}
                    {rsvps.length === 0 && <tr><td colSpan={sides ? 5 : 4} className={none}>Одоогоор хариу ирээгүй байна.<br />Зочин урилга дээрээс “Хариу өгөх” товчийг дарж бөглөхөд нэр нь энд гарна.</td></tr>}
                  </tbody>
                </table>
              </div>
            </>
          )}

          <h2 className="mt-12 text-lg font-medium">Зочдын ерөөл</h2>
          <div className={box}>
            <table className={table}>
              <thead>
                <tr><th scope="col" className="w-[30%] whitespace-nowrap">Зочны нэр</th><th scope="col">Ерөөл</th><th scope="col"><span className="sr-only">Устгах</span></th></tr>
              </thead>
              <tbody>
                {wishes.map((w) => (
                  <tr key={w.id}>
                    <td><p className="font-medium">{w.name}</p><p className="text-[12.5px] text-soft min-[360px]:whitespace-nowrap">{timeAgoDate(w.createdAt)}</p></td>
                    <td className="whitespace-pre-line">{w.message}</td>
                    <td className={bin}><Remove name={w.name} onClick={() => remove("wishes", w.id, w.name)} /></td>
                  </tr>
                ))}
                {wishes.length === 0 && <tr><td colSpan={3} className={none}>Одоогоор ерөөл ирээгүй байна.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

const box = "mt-4 overflow-hidden rounded-xl border border-line";
const table = "w-full border-collapse text-left text-[15px] max-[359px]:text-[14px] max-[359px]:[&_td]:!px-1 max-[359px]:[&_th]:!px-1 [&_td]:border-t [&_td]:border-line [&_td]:px-2.5 [&_td]:py-3 [&_td]:align-top [&_td]:break-words sm:[&_td]:px-4 [&_th]:bg-milk [&_th]:px-2.5 [&_th]:py-2.5 [&_th]:text-[13px] [&_th]:font-normal [&_th]:text-soft sm:[&_th]:px-4";
const none = "text-center text-soft !px-6 !py-8";
const bin = "w-11 !p-0 max-[359px]:w-8";

function Remove({ name, onClick }: { name: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={`${name}: устгах`} title="Устгах" onClick={onClick} className="grid h-12 w-11 max-[359px]:w-8 cursor-pointer place-items-center text-soft hover:text-danger">
      <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 3.8h11M5.4 3.8V2h4.2v1.8M3.3 3.8l.6 9.2h7.2l.6-9.2M6.2 6.4v4M8.8 6.4v4" /></svg>
    </button>
  );
}
