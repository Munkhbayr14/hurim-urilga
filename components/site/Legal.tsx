import Link from "next/link";
import { Icon } from "@/components/invitation/ornaments";

export type Article = { title: string; items: string[]; bullets?: string[]; after?: string[] };

const MARK = "①②③④⑤⑥⑦⑧⑨⑩";

/** Нөхцөл, нууцлалын цулгуй хуудас: толгой, хөлгүй. */
export function Legal({ title, articles }: { title: string; articles: Article[] }) {
  return (
    <main className="mx-auto w-full max-w-[904px] px-5 pt-6 pb-24 text-[15px] leading-6 text-[#5f5b5a]">
      <Link href="/" className="-ml-1 inline-flex min-h-11 items-center gap-1 text-[13.5px] hover:underline"><span className="rotate-90"><Icon name="down" size={14} /></span>Нүүр хуудас руу буцах</Link>
      <h1 className="mt-2 border-b border-[#cfcac7] pb-[31px] text-[22px] leading-[1.4]">{title}</h1>
      {articles.map((a, i) => (
        <section key={a.title} className="mt-8 mb-[60px]">
          <h2 className="text-[15px] font-semibold">{i + 1}-р зүйл — {a.title}</h2>
          <div className="mt-12 grid gap-3">
            {a.items.map((t, n) => <p key={t}>{a.items.length + (a.after?.length ?? 0) > 1 ? `${MARK[n]} ` : ""}{t}</p>)}
            {a.bullets && <ul className="grid gap-3">{a.bullets.map((t) => <li key={t}>· {t}</li>)}</ul>}
            {a.after?.map((t, n) => <p key={t}>{MARK[a.items.length + n]} {t}</p>)}
          </div>
        </section>
      ))}
    </main>
  );
}
