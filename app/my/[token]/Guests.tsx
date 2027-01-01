"use client";

import { useCallback, useEffect, useState } from "react";
import { api, download, errorText } from "@/lib/client";
import { guestsCsv } from "@/lib/csv";
import { timeAgoDate } from "@/lib/date";
import type { Rsvp, Wish } from "@/lib/types";

type Entries = { rsvps: Rsvp[]; wishes: Wish[] };

export function Guests({ token, sides, asking }: { token: string; sides: boolean; /** Урилга дээр “Ирэх эсэх” хэсэг байгаа */ asking: boolean }) {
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

  const coming = entries?.rsvps.filter((r) => r.attending) ?? [];
  const total = (side: Rsvp["side"]) => coming.filter((r) => r.side === side).reduce((n, r) => n + r.guests, 0);
  const del = "min-h-11 px-2 text-[15px] text-danger underline underline-offset-4";

  return (
    <div className="pb-10">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-7">
        <h2 className="text-lg font-medium">Ирэх зочид</h2>
        <div className="flex gap-2">
          {entries && entries.rsvps.length + entries.wishes.length > 0 && (
            <button type="button" className="btn btn-quiet px-4" onClick={() => download(new Blob([guestsCsv(entries.rsvps, entries.wishes, sides)], { type: "text/csv;charset=utf-8" }), "zochid.csv")}>Татаж авах</button>
          )}
          <button type="button" className="btn btn-quiet px-4" onClick={() => void load()}>Шинэчлэх</button>
        </div>
      </div>
      <p role="alert" className="text-danger empty:hidden">{error}</p>
      {!entries && !error && <p className="text-soft">Уншиж байна</p>}
      {entries && (
        <>
          <p className="text-lg">
            Нийт <strong>{total("groom") + total("bride")}</strong> хүн ирнэ{sides && `: сүйт залуугийн талаас ${total("groom")}, сүйт бүсгүйн талаас ${total("bride")}`}.
          </p>
          {entries.rsvps.length === 0 && <p className="mt-2 text-soft">{asking ? "Одоогоор хариу ирээгүй байна. Зочин урилга дээрх “Хариу өгөх” товчийг дармагц энд харагдана." : "Урилгадаа “Ирэх эсэх” хэсгийг оруулаагүй тул зочид хариу өгөхгүй."}</p>}
          <ul className="mt-4">
            {entries.rsvps.map((r) => (
              <li key={r.id} className="flex items-start justify-between gap-3 border-t border-line py-3">
                <div className="min-w-0">
                  <p className="font-medium break-words">{r.name}</p>
                  <p className="text-[15px] text-soft">
                    {r.attending ? `Ирнэ, ${r.guests} хүн` : "Ирж чадахгүй"}, {sides && (r.side === "groom" ? "сүйт залуугийн тал, " : "сүйт бүсгүйн тал, ")}{timeAgoDate(r.createdAt)}
                  </p>
                  {r.note && <p className="break-words">{r.note}</p>}
                </div>
                <button type="button" className={del} onClick={() => remove("rsvps", r.id, r.name)}>Устгах</button>
              </li>
            ))}
          </ul>
          <h2 className="mt-10 text-lg font-medium">Ерөөлийн үг</h2>
          {entries.wishes.length === 0 && <p className="mt-2 text-soft">Одоогоор ерөөл ирээгүй байна.</p>}
          <ul className="mt-4">
            {entries.wishes.map((w) => (
              <li key={w.id} className="flex items-start justify-between gap-3 border-t border-line py-3">
                <div className="min-w-0">
                  <p className="break-words whitespace-pre-line">{w.message}</p>
                  <p className="text-[15px] text-soft">{w.name}, {timeAgoDate(w.createdAt)}</p>
                </div>
                <button type="button" className={del} onClick={() => remove("wishes", w.id, w.name)}>Устгах</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
