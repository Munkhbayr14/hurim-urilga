"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, errorText } from "@/lib/client";

/** Хуудсаа өөр төхөөрөмжөөс нээх код, дугаар. Дугаараа буруу бичсэн бол энд засна. */
export function Keys({ token, code, phone }: { token: string; code: string; phone: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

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

  const act = "min-h-11 shrink-0 cursor-pointer px-2 text-[15px] text-soft underline underline-offset-4";
  return (
    <dl className="mt-4 rounded-xl border border-line px-4">
      <div className="flex items-center justify-between gap-3 py-2">
        <div>
          <dt className="text-[13.5px] text-soft">Захиалгын код</dt>
          <dd className="text-[17px] tracking-wide select-all">{code}</dd>
        </div>
        <button type="button" className={act} aria-live="polite" onClick={() => void navigator.clipboard.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }, () => {})}>{copied ? "Хууллаа" : "Хуулах"}</button>
      </div>
      <div className="border-t border-line py-2">
        {open ? (
          <form onSubmit={submit} className="py-2">
            <label htmlFor="new-phone" className="text-[13.5px] text-soft">Утасны дугаар</label>
            <div className="flex items-end gap-3">
              <input id="new-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel-national" required autoFocus defaultValue={phone} className="field min-w-0 flex-1" aria-invalid={!!error} />
              <button className="btn px-4" disabled={busy}>Хадгалах</button>
            </div>
            <p role="alert" className="mt-2 text-danger empty:hidden">{error}</p>
          </form>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <div>
              <dt className="text-[13.5px] text-soft">Утасны дугаар</dt>
              <dd className="text-[17px] tracking-wide">{phone}</dd>
            </div>
            <button type="button" className={act} onClick={() => setOpen(true)}>Засах</button>
          </div>
        )}
      </div>
    </dl>
  );
}
