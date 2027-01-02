"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { api, errorText } from "@/lib/client";
import { rememberSlug } from "@/lib/recent";

const never = () => () => {};

/** Хаягаа шалгаад загвар сонгох руу орно. Хаяг засварын сүүлийн алхамд (Finish.tsx) бөглөгдсөн гарна. */
export function SlugStart() {
  const router = useRouter();
  const host = useSyncExternalStore(never, () => window.location.host, () => "");
  const [slug, setSlug] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!slug.trim()) return router.push("/templates");
    setBusy(true);
    setNote("");
    try {
      const r = await api<{ slug: string; free: boolean }>(`/api/slugs/${encodeURIComponent(slug.trim())}`);
      if (r.free) {
        rememberSlug(r.slug);
        return router.push("/templates");
      }
      setNote("Энэ хаягийг өөр хүн авсан байна. Өөр хаяг бичээд үзээрэй.");
    } catch (err) {
      setNote(errorText(err));
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-9 grid max-w-[480px] gap-2">
      <label className="flex min-h-[64px] items-center gap-2.5 rounded-full border border-[#1c1a1f] bg-paper/60 px-6 text-left text-[15px] shadow-[0_2px_4px_rgb(0_0_0/0.12)] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-rosy sm:px-11">
        <span className={`size-3 shrink-0 rounded-full ${note ? "bg-rose" : "bg-[#7dbb8a]"}`} aria-hidden="true" />
        <span className="shrink-0 text-[#77706e] max-sm:sr-only">{host}/i/</span>
        <span className="sr-only">Урилгын хаяг</span>
        <input
          value={slug}
          onChange={(e) => { setSlug(e.target.value); setNote(""); }}
          maxLength={40}
          placeholder="bat-nomin"
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          aria-describedby="slug-note"
          className="min-w-0 flex-1 bg-transparent py-3 text-[16px] text-[#222] outline-none placeholder:text-[#77706e]"
        />
      </label>
      <button disabled={busy} className="pill pill-dark min-h-[64px] w-full bg-[#666]! text-[15.5px]">{busy ? "Хаяг шалгаж байна" : "Энэ хаягаар эхлэх"}</button>
      <p id="slug-note" role="status" className="mt-1 text-[14.5px] text-soft">{note || "Латин жижиг үсэг, тоо, дундуур зураас. Төлөх хүртлээ сольж болно."}</p>
    </form>
  );
}
