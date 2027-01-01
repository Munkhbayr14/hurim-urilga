import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { Invitation } from "@/components/invitation/Invitation";
import { CATEGORIES, invitationTitle } from "@/lib/categories";
import { longDate } from "@/lib/date";
import { getEnv } from "@/lib/env";
import { handwrite } from "@/lib/handwriting";
import { introStyleOf } from "@/lib/intro";
import { listWishes, publishedBySlug } from "@/lib/invitations";
import { TEMPLATES } from "@/lib/templates";

export const dynamic = "force-dynamic";

const load = cache(publishedBySlug);

export async function generateMetadata({ params }: PageProps<"/i/[slug]">): Promise<Metadata> {
  const inv = await load((await params).slug);
  if (!inv) return { title: "Урилга олдсонгүй", robots: { index: false } };
  const { SITE_URL } = await getEnv();
  const d = inv.data;
  const title = invitationTitle(CATEGORIES[TEMPLATES[inv.templateId].category], d);
  const description = [d.date && longDate(d.date), d.time, d.venue.name].filter(Boolean).join(", ");
  const image = d.coverPhoto || d.greetingPhoto;
  return {
    metadataBase: new URL(SITE_URL),
    title: { absolute: title },
    description,
    robots: { index: false, follow: false },
    openGraph: { title, description, type: "website", url: `/i/${inv.slug}`, images: image ? [image] : [] },
  };
}

export default async function PublicInvitation({ params }: PageProps<"/i/[slug]">) {
  const { slug } = await params;
  const inv = await load(slug);
  if (!inv) notFound();
  if (inv.slug !== slug) redirect(`/i/${inv.slug}`);
  const [wishes, opening] = await Promise.all([
    inv.data.show.wishes ? listWishes(inv.id, 300) : [],
    handwrite(introStyleOf(inv.templateId, inv.data.introStyle), inv.data.intro),
  ]);
  return (
    <main style={{ background: "#f4f3f1" }}>
      <div className="mx-auto max-w-[480px]">
        <Invitation templateId={inv.templateId} data={inv.data} slug={inv.slug} wishes={wishes} opening={opening} />
      </div>
    </main>
  );
}
