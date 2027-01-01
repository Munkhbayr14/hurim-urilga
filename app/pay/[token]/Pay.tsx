"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Qr } from "@/components/Qr";
import { api, errorText } from "@/lib/client";
import type { BankLink } from "@/lib/qpay";
import { Phone } from "@/app/my/[token]/Phone";

type Props = {
  token: string;
  code: string;
  phone: string;
  amount: string;
  templateName: string;
  qrText: string;
  bankLinks: BankLink[];
  mock: boolean;
};

const TILE = "min-h-14 items-center gap-2 rounded-md border border-line bg-paper p-2 text-[14px] leading-snug max-[340px]:text-[13px] sm:gap-3 sm:text-[15px]";

/** QPay-ээр төлж болох банк, апп. Утсан дээр дарахад апп нь нээгдэнэ. Компьютерт тийм апп байхгүй тул зөвхөн аль аппаар уншуулж болохыг харуулна. */
function Banks({ links }: { links: BankLink[] }) {
  return (
    <section className="mt-10 pointer-fine:order-last">
      <h2 className="text-lg font-medium pointer-fine:hidden">Банкны аппаа сонгоно уу</h2>
      <h2 className="hidden text-lg font-medium pointer-fine:block">Эдгээрийн аль ч аппаар уншуулж болно</h2>
      <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {links.map((b) => {
          const inside = (
            <>
              {b.logo.startsWith("https://") && <img src={b.logo} alt="" width={36} height={36} loading="lazy" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} className="size-9 shrink-0 rounded-md object-cover" />}
              <span className="min-w-0 wrap-anywhere">{b.description || b.name}</span>
            </>
          );
          return (
            <li key={b.link} className="grid grid-cols-[minmax(0,1fr)]">
              <a href={b.link} className={`${TILE} flex pointer-fine:hidden`}>{inside}</a>
              <span className={`${TILE} hidden pointer-fine:flex`}>{inside}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Pay({ token, code, phone, amount, templateName, qrText, bankLinks, mock }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  // Манай серверээс л асууна. QPay-ийн callback ирмэгц энд харагдана.
  useEffect(() => {
    const since = Date.now();
    let timer: ReturnType<typeof setTimeout>;
    const ask = async () => {
      if (!document.hidden) {
        // Алдаа гарвал дараагийн удаад дахин асууна.
        const paid = await api<{ paid: boolean }>(`/api/orders/${token}`).then((x) => x.paid, () => false);
        if (paid) router.refresh();
      }
      if (!stopped) wait();
    };
    // Хуудсаа онгорхой орхисон хүн серверийг дэмий ачаалахгүй: 3 минутын дараа сийрэгжүүлнэ.
    const wait = () => { timer = setTimeout(ask, Date.now() - since < 180_000 ? 4000 : 20_000); };
    let stopped = false;
    wait();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [token, router]);

  // Мэдэгдэл нь ирээгүй бол банкны аппаас буцаж ирэхэд QPay-ээс өөрөө асууна (сервер 15 секундэд нэгээс олон асуухгүй).
  useEffect(() => {
    const ask = () => {
      if (document.hidden) return;
      api<{ paid: boolean }>(`/api/orders/${token}/check`, "POST").then(({ paid }) => { if (paid) router.refresh(); }, () => {});
    };
    ask();
    document.addEventListener("visibilitychange", ask);
    return () => document.removeEventListener("visibilitychange", ask);
  }, [token, router]);

  async function run(path: "check" | "mock") {
    setBusy(true);
    setNote("");
    try {
      const { paid } = await api<{ paid: boolean }>(`/api/orders/${token}/${path}`, "POST");
      if (paid) router.refresh();
      else setNote("Төлбөр хараахан ирээгүй байна. Төлсөн бол 15 секунд хүлээгээд дахин шалгаарай.");
    } catch (e) {
      setNote(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1 className="text-[22px]">{amount} төлөх</h1>
      <p className="mt-3 text-lg text-soft">{templateName} загвартай урилга. Захиалгын код: <span className="font-medium text-ink">{code}</span></p>
      <p className="mt-3 rounded-xl bg-blush px-5 py-4">Төлсний дараа урилгаа засах боломжгүй. Сайтар шалгасан бол төлөөрэй.</p>
      <Phone token={token} phone={phone} />

      {mock && (
        <div className="mt-8 rounded-xl bg-blush p-5">
          <p className="font-medium">Туршилтын горим. Жинхэнэ мөнгө хасагдахгүй.</p>
          <button type="button" className="btn mt-3" disabled={busy} onClick={() => run("mock")}>Туршилтаар төлөх</button>
        </div>
      )}

      <div className="flex flex-col">
        {bankLinks.length > 0 && <Banks links={bankLinks} />}
        <section className="mt-10 grid items-center gap-8 md:grid-cols-[280px_1fr]">
          <Qr text={qrText} label="QPay төлбөрийн QR код" className="w-full max-w-[280px] rounded-md border border-line" />
          <div>
            <h2 className="text-lg font-medium">QR уншуулж төлөх</h2>
            <p className="mt-2 text-soft">Банкныхаа аппаар энэ кодыг уншуулна уу. Төлмөгц хуудас өөрөө шинэчлэгдэнэ.</p>
            <button type="button" className="btn btn-quiet mt-5" disabled={busy} onClick={() => run("check")}>
              {busy ? "Шалгаж байна" : "Төлбөр шалгах"}
            </button>
            <p role="status" className="mt-3 min-h-[1.65em]">{note}</p>
          </div>
        </section>
      </div>
    </>
  );
}
