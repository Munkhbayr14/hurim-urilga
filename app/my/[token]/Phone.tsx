"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, errorText } from "@/lib/client";

/** Хуудсаа сэргээх дугаар. Буруу бичсэн бол энд засна. */
export function Phone({ token, phone }: { token: string; phone: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next = new FormData(e.currentTarget).get("phone");
    setBusy(true);
    setError("");
    try {
      await api(`/api/orders/${token}/invoice`, "POST", { phone: next });
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  }

  if (!open)
    return (
      <p className="mt-3 text-soft">
        Сэргээх дугаар: <span className="font-medium text-ink">{phone}</span>{" "}
        <button type="button" className="min-h-11 cursor-pointer px-2 underline underline-offset-4" onClick={() => setOpen(true)}>Засах</button>
      </p>
    );
  return (
    <form onSubmit={submit} className="mt-4 max-w-[460px]">
      <label htmlFor="new-phone" className="font-medium">Утасны дугаар</label>
      <div className="flex items-end gap-3">
        <input id="new-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel-national" required autoFocus defaultValue={phone} className="field" aria-invalid={!!error} />
        <button className="btn" disabled={busy}>Хадгалах</button>
      </div>
      <p role="alert" className="mt-2 text-danger empty:hidden">{error}</p>
    </form>
  );
}
