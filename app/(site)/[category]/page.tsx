import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Catalog } from "@/components/site/Catalog";
import { CATEGORY_LIST, categoryByPath } from "@/lib/categories";
import { templatesOf } from "@/lib/templates";

export const dynamicParams = false;
export const generateStaticParams = () => CATEGORY_LIST.map((c) => ({ category: c.path }));

export async function generateMetadata({ params }: PageProps<"/[category]">): Promise<Metadata> {
  const c = categoryByPath((await params).category);
  return c ? { title: c.title, description: c.lead } : {};
}

export default async function CategoryPage({ params }: PageProps<"/[category]">) {
  const c = categoryByPath((await params).category);
  if (!c) notFound();
  return <Catalog title={c.title} lead={c.lead} parts={[{ items: templatesOf(c.id) }]} />;
}
