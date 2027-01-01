"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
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

/** Дарснаас хойш хуудас ийм удаан нээлттэй хэвээр байвал апп нь нээгдээгүй гэж үзнэ. */
const APP_OPENS_MS = 2500;

/** QPay-ээр төлж болох банкны апп-ууд. Дүрс дээр нь дарахад апп нь төлбөрийн мэдээлэлтэйгээ нээгдэнэ. */
function Banks({ links }: { links: BankLink[] }) {
  const [stuck, setStuck] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    const left = () => { if (document.hidden) clearTimeout(timer.current); };
    document.addEventListener("visibilitychange", left);
    return () => {
      clearTimeout(timer.current);
      document.removeEventListener("visibilitychange", left);
    };
  }, []);
  const opening = () => {
    setStuck(false);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStuck(!document.hidden), APP_OPENS_MS);
  };
  return (
    <div>
      <ul className="grid grid-cols-4 gap-x-2 gap-y-4">
        {links.map((b) => (
          <li key={b.link}>
            <a href={b.link} onClick={opening} className="flex flex-col items-center gap-1.5 rounded-lg text-center text-[12px] leading-tight max-[340px]:text-[11px] transition-transform duration-300 active:scale-95">
              <span className="size-13 overflow-hidden rounded-[14px] border border-line bg-milk shadow-[0_2px_6px_rgb(90_50_60/0.08)]">
                {b.logo.startsWith("https://") && <img src={b.logo} alt="" width={52} height={52} onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} className="size-full object-cover" />}
              </span>
              <span className="w-full wrap-break-word">{b.description || b.name}</span>
            </a>
          </li>
        ))}
      </ul>
      <p role="status" className="sticky bottom-4 mt-4 rounded-xl bg-blush px-4 py-3 text-[15px] shadow-[0_4px_16px_rgb(90_50_60/0.14)] empty:hidden">{stuck ? "Апп нээгдээгүй бол энэ төхөөрөмж дээр суулгаагүй байж магадгүй. Өөр апп сонгох эсвэл QR кодыг утсаараа уншуулна уу." : ""}</p>
    </div>
  );
}

export function Pay({ token, code, phone, amount, templateName, qrText, bankLinks, mock }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  // Маягтын доод талын товчийг дараад ирдэг тул апп-ууд нь дэлгэцийн гадна үлдэж болно.
  // Шинэ Chrome дээр scrollTo нь Promise буцаадаг тул effect-ээс буцааж болохгүй.
  useEffect(() => { window.scrollTo(0, 0); }, []);

  // QPay-ийн мэдэгдэл ирмэгц манай санд харагдана. Мэдэгдэл нь ирээгүй байж болох тул тав дахь удаа бүрдээ QPay-ээс өөрөөс нь асууна.
  useEffect(() => {
    const since = Date.now();
    let timer: ReturnType<typeof setTimeout>;
    let turn = 0;
    const ask = async () => {
      if (!document.hidden) {
        // Алдаа гарвал дараагийн удаад дахин асууна.
        const order = `/api/orders/${token}`;
        const paid = await (++turn % 5 ? api<{ paid: boolean }>(order) : api<{ paid: boolean }>(`${order}/check`, "POST")).then((x) => x.paid, () => false);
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
      <h1 className="text-[22px]">{templateName} · {amount}</h1>
      <p className="mt-2 text-soft">{bankLinks.length > 0 ? "Банкныхаа аппыг сонгоод төлнө үү." : "Банкныхаа аппаар QR кодыг уншуулж төлнө үү."} Төлмөгц урилга тань шууд нээгдэнэ.</p>
      {mock && (
        <div className="mt-6 rounded-xl bg-blush p-5">
          <p className="font-medium">Туршилтын горим. Жинхэнэ мөнгө хасагдахгүй.</p>
          <button type="button" className="btn mt-3" disabled={busy} onClick={() => run("mock")}>Туршилтаар төлөх</button>
        </div>
      )}

      <div className={`mt-7 grid items-start gap-8 ${bankLinks.length > 0 ? "md:grid-cols-[minmax(0,1fr)_280px]" : ""}`}>
        {bankLinks.length > 0 && <Banks links={bankLinks} />}
        <section className="flex flex-col items-center rounded-2xl bg-milk p-5 text-center">
          <Qr text={qrText} label="QPay төлбөрийн QR код" className="w-full max-w-[220px] rounded-xl" />
          <p className="mt-3 text-[15px] text-soft">Өөр утаснаас QR уншуулж болно</p>
          <p className="mt-5 flex items-center gap-2 text-[15px] text-soft"><span aria-hidden="true" className="size-2 rounded-full bg-petal motion-safe:animate-pulse" />Төлбөр хүлээж байна</p>
          <button type="button" className="btn btn-quiet mt-3 w-full" disabled={busy} onClick={() => run("check")}>
            {busy ? "Шалгаж байна" : "Төлчихсөн, шалгах"}
          </button>
          <p role="status" className="mt-3 text-[15px] empty:hidden">{note}</p>
        </section>
      </div>

      <div className="mt-8 border-t border-line pt-5">
        <p className="text-soft">Захиалгын код: <span className="font-medium text-ink">{code}</span></p>
        <Phone token={token} phone={phone} />
        <p className="mt-3 text-soft">Төлсний дараа урилгаа засах боломжгүй.</p>
      </div>
    </>
  );
}
