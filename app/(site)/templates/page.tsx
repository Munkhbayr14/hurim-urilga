import type { Metadata } from "next";
import { Catalog } from "@/components/site/Catalog";
import { CATEGORY_LIST } from "@/lib/categories";
import { templatesOf } from "@/lib/templates";

export const metadata: Metadata = { title: "Бүх загвар", description: "Хурим, төрсөн өдөр, шинэ жил, даахь үргээх ёслолын цахим урилгын загварууд." };

export default function TemplatesPage() {
  return (
    <Catalog
      title="Бүх загвар"
      lead="Баярынхаа төрлөөр загвараа сонгоорой."
      parts={CATEGORY_LIST.map((c) => ({ title: c.name, href: `/${c.path}`, items: templatesOf(c.id) }))}
    />
  );
}
