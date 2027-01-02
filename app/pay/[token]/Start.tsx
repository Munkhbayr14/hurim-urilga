"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { api, errorText } from "@/lib/client";

/** Төлөхийн өмнөх алхам: утсаа бичээд QPay нэхэмжлэх авна. */
export function Start({ token, amount, templateName, missing, url, phone }: { token: string; amount: string; templateName: string; missing: string[]; /** Зочдод очих линк */ url: string; /** Өмнө бичсэн бол */ phone: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [loading, load] = useTransition();
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const phone = new FormData(e.currentTarget).get("phone");
    setBusy(true);
    setError("");
    try {
      await api(`/api/orders/${token}/invoice`, "POST", { phone });
      load(() => router.refresh());
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  }

  return (
    <>
      <h1 className="text-[22px]">Урилгын төлбөр төлөх</h1>
      <dl className="mt-6 rounded-xl bg-milk px-5">
        <div className="flex justify-between gap-6 py-4"><dt>{templateName} загвартай урилга</dt><dd className="font-semibold">{amount}</dd></div>
      </dl>
      <p className="mt-5 max-w-[55ch] text-soft">Нэг удаа төлнө. Төлмөгц зочдод илгээх линк, QR код тань гарна.</p>
      <p className="mt-3">Урилгын хаяг: <span className="break-all">{url}</span></p>
      {missing.length > 0 ? (
        <div className="mt-6 rounded-xl bg-blush p-5">
          <p className="font-medium">Төлөхөөс өмнө дараах мэдээллийг бөглөнө үү:</p>
          <ul className="mt-1 list-disc pl-5">{missing.map((m) => <li key={m}>{m}</li>)}</ul>
          <Link href={`/edit/${token}`} className="btn mt-4">Бөглөх</Link>
        </div>
      ) : (
      <form onSubmit={submit} className="mt-8 grid max-w-[460px] gap-5">
        <div>
          <label htmlFor="phone" className="font-medium">Утасны дугаар</label>
          <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel-national" required defaultValue={phone} className="field" aria-describedby="phone-help" aria-invalid={!!error} />
          <p id="phone-help" className="mt-2 text-[15px] text-soft">Зочдын хариу харах хуудсаа алдвал энэ дугаараар сэргээнэ. Зөв бичсэн эсэхээ шалгаарай.</p>
        </div>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-blush p-4">
          <input type="checkbox" required className="mt-1 size-5 shrink-0 accent-dark" />
          <span>Урилгаа эхнээс нь дуустал шалгасан. Төлсний дараа нэр, зураг, үгээ засах боломжгүйг ойлголоо.</span>
        </label>
        <button className="btn min-h-[54px]" disabled={busy || loading}>{busy || loading ? "Нэхэмжлэх үүсгэж байна" : `${amount} төлөх`}</button>
        <p role="alert" className="text-danger empty:hidden">{error}</p>
        <p className="text-[15px] text-soft">Төлснөөр та <Link href="/terms" className="underline">үйлчилгээний нөхцөлийг</Link> зөвшөөрнө.</p>
      </form>
      )}
    </>
  );
}
