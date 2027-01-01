"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Cover } from "@/components/invitation/covers";
import { CATEGORIES } from "@/lib/categories";
import { api, errorText } from "@/lib/client";
import { formatMnt } from "@/lib/config";
import { FONTS, isFontId } from "@/lib/fonts";
import { recallSlug, recallText, rememberText } from "@/lib/recent";
import { sampleData } from "@/lib/sample";
import { priceOf, TEMPLATES, type TemplateId } from "@/lib/templates";
import { isToneId, TONES } from "@/lib/tones";
import type { InvitationData } from "@/lib/types";

export function OrderForm({ template }: { template: TemplateId }) {
  const router = useRouter();
  const query = useSearchParams();
  const [pickedTone, pickedFont] = [query.get("tone"), query.get("font")];
  const tone = isToneId(pickedTone) ? pickedTone : "";
  const font = isFontId(pickedFont) ? pickedFont : "";
  const [groom, setGroom] = useState("");
  const [bride, setBride] = useState("");
  const [date, setDate] = useState("");
  const [slug, setSlug] = useState("");
  const [greeting, setGreeting] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const category = TEMPLATES[template].category;
  useEffect(() => {
    // Нүүрт бичсэн хаяг, сонгосон үг. sessionStorage серверт байхгүй тул ачаалсны дараа уншина.
    const frame = requestAnimationFrame(() => {
      setSlug((now) => now || recallSlug());
      setGreeting(recallText(category));
    });
    return () => cancelAnimationFrame(frame);
  }, [category]);

  const c = CATEGORIES[category];
  const sample: InvitationData = { ...sampleData(template), tone, font };
  const typed = groom.trim() || bride.trim() || date;
  // Юм бичмэгц жишээ хүмүүсийн мэдээлэл өөрийнхтэй нь холилдохгүй.
  const cover = typed
    ? {
        ...sample,
        groom: { ...sample.groom, name: groom },
        bride: { ...sample.bride, name: bride },
        date,
        time: "",
        venue: { ...sample.venue, name: "", hall: "" },
      }
    : sample;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (slug.trim()) {
        const r = await api<{ free: boolean }>(`/api/slugs/${encodeURIComponent(slug.trim())}`);
        if (!r.free) throw new Error("Энэ хаягийг өөр хүн авсан байна. Өөр хаяг бичих эсвэл хоосон үлдээнэ үү.");
      }
      const { token } = await api<{ token: string }>("/api/orders", "POST", { template, details: { groom, bride, date, tone, font, slug, greeting } });
      router.push(`/edit/${token}`);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  return (
    <div className="wrap grid max-w-[980px] gap-10 py-10 md:grid-cols-[300px_1fr] md:gap-16 lg:py-16">
      <div className="mx-auto w-48 md:sticky md:top-28 md:w-full md:self-start">
        <div className="aspect-[320/660] overflow-hidden rounded-[24px] shadow-[0_10px_30px_rgb(0_0_0/0.16)]" aria-hidden="true">
          <Cover templateId={template} data={cover} />
        </div>
      </div>
      <div>
        <h1 className="text-[22px]">{c.title}</h1>
        <dl className="mt-5 rounded-xl bg-milk px-5">
          <div className="flex justify-between gap-6 py-4">
            <dt>{TEMPLATES[template].name} загвартай урилга{tone && `, “${TONES[tone].name}” өнгө`}{font && `, “${FONTS[font].name}” фонт`}</dt>
            <dd className="font-semibold">{formatMnt(priceOf(template))}</dd>
          </div>
        </dl>
        <form onSubmit={submit} className="mt-8 grid max-w-[460px] gap-5">
          <fieldset className="grid gap-5 sm:grid-cols-2">
            <legend className="pb-4 text-soft">Нэр, огноогоо бичээрэй. Одоо алгасаад дараа нь бичиж ч болно.</legend>
            <label className={`font-medium ${c.couple ? "" : "sm:col-span-2"}`}>{c.couple ? c.hosts[0] : c.nameLabel}
              <input value={groom} onChange={(e) => setGroom(e.target.value)} maxLength={40} autoComplete="off" className="field font-normal" />
            </label>
            {c.couple && (
              <label className="font-medium">{c.hosts[1]}
                <input value={bride} onChange={(e) => setBride(e.target.value)} maxLength={40} autoComplete="off" className="field font-normal" />
              </label>
            )}
            <label className="font-medium">{c.day}
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="field font-normal" />
            </label>
            <label className="font-medium">Урилгын хаяг
              <input value={slug} onChange={(e) => setSlug(e.target.value)} maxLength={40} placeholder="bat-nomin" autoCapitalize="none" autoComplete="off" spellCheck={false} className="field font-normal placeholder:text-[#77706e]" />
            </label>
          </fieldset>
          {greeting && (
            <div className="rounded-xl bg-milk px-5 py-4">
              <p className="flex items-center justify-between gap-4 font-medium">Сонгосон үг
                <button type="button" className="min-h-11 cursor-pointer text-[14.5px] font-normal text-soft underline" onClick={() => { setGreeting(""); rememberText(null); }}>Болих</button>
              </p>
              <p className="text-[15px] whitespace-pre-line text-soft">{greeting}</p>
            </div>
          )}
          <button className="btn min-h-[54px]" disabled={busy}>{busy ? "Урилга бэлтгэж байна" : "Урилгаа засаж эхлэх"}</button>
          <p role="alert" className="text-danger empty:hidden">{error}</p>
          <p className="text-[15px] text-soft">Зураг, үгээ оруулаад урилгаа бүтнээр нь үзнэ. Таалагдвал {formatMnt(priceOf(template))} төлөөд зочдодоо илгээнэ.</p>
        </form>
      </div>
    </div>
  );
}
