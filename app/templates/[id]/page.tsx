import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Preview } from "@/components/site/Preview";
import { handwrite } from "@/lib/handwriting";
import { introPhrase, introStyleOf } from "@/lib/intro";
import { isTemplateId, TEMPLATE_IDS, TEMPLATES, templatesOf } from "@/lib/templates";

export const dynamicParams = false;
export const generateStaticParams = () => TEMPLATE_IDS.map((id) => ({ id }));

export async function generateMetadata({ params }: PageProps<"/templates/[id]">): Promise<Metadata> {
  const { id } = await params;
  return isTemplateId(id) ? { title: `${TEMPLATES[id].name} загвар`, description: TEMPLATES[id].description } : {};
}

export default async function TemplatePage({ params }: PageProps<"/templates/[id]">) {
  const { id } = await params;
  if (!isTemplateId(id)) notFound();
  const all = templatesOf(TEMPLATES[id].category);
  const at = (step: number) => all[(all.findIndex((t) => t.id === id) + step + all.length) % all.length].id;
  const opening = await handwrite(introStyleOf(id, ""), introPhrase(id, ""));
  return <Preview key={id} id={id} prev={at(-1)} next={at(1)} opening={opening} />;
}
