"use client";

import { useState, type FormEvent } from "react";
import { api, errorText } from "@/lib/client";

export function IdeaForm() {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNote("");
    try {
      await api("/api/messages", "POST", { text });
      setText("");
      setNote("Баярлалаа. Саналыг тань хүлээж авлаа.");
    } catch (err) {
      setNote(errorText(err));
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit}>
      <label>
        <span className="sr-only">Санал, асуулт</span>
        <textarea value={text} onChange={(e) => setText(e.target.value)} required minLength={3} maxLength={1000} placeholder="Жишээ нь: ийм боломж нэмбэл сайн байна." className="block h-[138px] w-full resize-none rounded-[10px] bg-paper px-4 py-3.5 text-[16px] placeholder:text-[#77706e] sm:text-[13px]" />
      </label>
      <button disabled={busy || text.trim().length < 3} className="mt-3 min-h-11 w-full cursor-pointer rounded-[9px] bg-[#666] text-[14px] font-medium text-white shadow-[0_2px_5px_rgb(0_0_0/0.06)] hover:bg-[#555] disabled:cursor-default disabled:bg-[#9e9898]">{busy ? "Илгээж байна" : "Саналаа илгээх"}</button>
      <p role="status" className="mt-5 text-[12px] text-soft">{note || "Хариу авах бол утасны дугаараа хамт бичээрэй."}</p>
    </form>
  );
}
