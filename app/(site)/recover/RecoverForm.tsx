"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, errorText } from "@/lib/client";

export function RecoverForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const { token } = await api<{ token: string }>("/api/recover", "POST", { code: f.get("code"), phone: f.get("phone") });
      router.push(`/pay/${token}`);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-8 grid gap-5">
      <label className="font-medium">Захиалгын код
        <input name="code" required placeholder="HU2345ABCD" autoCapitalize="characters" autoComplete="off" spellCheck={false} className="field font-normal uppercase placeholder:text-[#7d6c68]" />
      </label>
      <label className="font-medium">Утасны дугаар
        <input name="phone" type="tel" inputMode="tel" autoComplete="tel-national" required className="field font-normal" />
      </label>
      <button className="btn" disabled={busy}>{busy ? "Хайж байна" : "Урилгаа нээх"}</button>
      <p role="alert" className="text-danger empty:hidden">{error}</p>
    </form>
  );
}
