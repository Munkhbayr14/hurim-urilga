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

/** Картын төлбөрийн үйлчилгээ холбогдох хүртэлх байр. Картын мэдээлэл огт авахгүй. */
function CardSoon({ onBack }: { onBack: () => void }) {
  return (
    <section className="mt-8 grid items-center gap-8 md:grid-cols-[300px_1fr]">
      <div className="flex aspect-[1.6] max-w-[300px] flex-col justify-between rounded-2xl bg-petal p-6" aria-hidden="true">
        <span className="h-8 w-11 rounded-md bg-paper/70" />
        <span className="text-lg tracking-[0.18em] text-[#7a6264]">•••• •••• •••• ••••</span>
        <span className="flex justify-between text-[13px] text-[#7a6264]"><span>Карт эзэмшигч</span><span>сар / жил</span></span>
      </div>
      <div>
        <h2 className="text-lg font-medium">Картаар төлөх боломж удахгүй нэмэгдэнэ</h2>
        <p className="mt-2 text-soft">Одоогоор QPay-ээр төлнө үү. Банкныхаа аппаар QR уншуулахад л болно.</p>
        <button type="button" className="btn mt-5" onClick={onBack}>QPay-ээр төлөх</button>
      </div>
    </section>
  );
}

export function Pay({ token, code, phone, amount, templateName, qrText, bankLinks, mock }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [way, setWay] = useState<"qpay" | "card">("qpay");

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

      <div role="group" aria-label="Төлбөрийн хэлбэр" className="mt-8 grid grid-cols-2 gap-1.5 rounded-xl bg-milk p-1.5">
        {([["qpay", "QPay"], ["card", "Банкны карт"]] as const).map(([id, label]) => (
          <button key={id} type="button" aria-pressed={way === id} onClick={() => setWay(id)} className="min-h-12 cursor-pointer rounded-lg font-medium text-soft aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_2px_5px_rgb(0_0_0/0.09)]">{label}</button>
        ))}
      </div>

      {way === "card" && <CardSoon onBack={() => setWay("qpay")} />}
      <div hidden={way !== "qpay"}>
      {mock && (
        <div className="mt-8 rounded-xl bg-blush p-5">
          <p className="font-medium">Туршилтын горим. Жинхэнэ мөнгө хасагдахгүй.</p>
          <button type="button" className="btn mt-3" disabled={busy} onClick={() => run("mock")}>Туршилтаар төлөх</button>
        </div>
      )}

      {bankLinks.length > 0 && (
        <section className="mt-10 md:hidden">
          <h2 className="text-lg font-medium">Банкны аппаа сонгоно уу</h2>
          <ul className="mt-4 grid grid-cols-2 gap-2">
            {bankLinks.map((b) => (
              <li key={b.link}>
                <a href={b.link} className="flex min-h-14 items-center gap-3 rounded-md border border-line bg-paper p-2 text-[15px]">
                  {b.logo.startsWith("https://") && <img src={b.logo} alt="" width={36} height={36} className="rounded" />}
                  {b.description || b.name}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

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
