import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Editor } from "@/components/editor/Editor";
import { getEnv } from "@/lib/env";
import { invitationByToken } from "@/lib/invitations";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Урилга засах", robots: { index: false, follow: false } };

export default async function EditPage({ params }: PageProps<"/edit/[token]">) {
  const { token } = await params;
  const inv = await invitationByToken(token);
  if (!inv) notFound();
  // Төлсөн урилга түгжигдсэн: линк, QR, зочдын хариу тусдаа хуудсандаа.
  if (inv.published) redirect(`/my/${token}`);
  const { SITE_URL } = await getEnv();
  return (
    <Editor
      token={token}
      code={inv.order.id}
      siteUrl={SITE_URL.replace(/\/$/, "")}
      initial={{ templateId: inv.templateId, data: inv.data, slug: inv.slug, published: inv.published, paid: inv.paid, paidAmount: inv.paidAmount, version: inv.version }}
    />
  );
}
