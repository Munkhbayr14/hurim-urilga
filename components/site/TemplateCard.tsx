import Link from "next/link";
import { Cover } from "@/components/invitation/covers";
import { sampleData } from "@/lib/sample";
import { formatMnt } from "@/lib/config";
import { priceOf, type Template } from "@/lib/templates";

export function TemplateCard({ template: t }: { template: Template }) {
  return (
    <Link href={`/templates/${t.id}`} className="block h-full rounded-[10px] bg-paper p-1.5 pb-5 shadow-[0_2px_5px_rgb(0_0_0/0.07)] transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_8px_20px_rgb(0_0_0/0.12)] sm:p-2 sm:pb-5 motion-reduce:transition-none">
      <div className="rounded-lg px-[13%] py-[4.3%] sm:px-[18.2%]" style={{ background: t.mat }}>
        <div className="aspect-[320/694] overflow-hidden rounded-[14px] lg:rounded-[20px]" aria-hidden="true">
          <Cover templateId={t.id} data={sampleData(t.id)} />
        </div>
      </div>
      <h3 className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 px-2 text-[15.5px]">{t.name}{t.special && <span className="text-[12.5px] text-blossom">Онцгой · {formatMnt(priceOf(t.id))}</span>}</h3>
      <p className="px-2 text-[12.5px] leading-snug text-soft">{t.description}</p>
    </Link>
  );
}
