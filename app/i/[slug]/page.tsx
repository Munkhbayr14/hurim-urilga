import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { Farewell, THANKS } from "@/components/invitation/Farewell";
import { Invitation } from "@/components/invitation/Invitation";
import { CATEGORIES, invitationTitle } from "@/lib/categories";
import { isClosed } from "@/lib/date";
import { getEnv } from "@/lib/env";
import { handwrite } from "@/lib/handwriting";
import { introStyleOf } from "@/lib/intro";
import { SITE_NAME } from "@/lib/config";
import { listWishes, publishedBySlug, readPhoto } from "@/lib/invitations";
import { jpegSize } from "@/lib/photo";
import { shareCard } from "@/lib/share";
import { TEMPLATES } from "@/lib/templates";

export const dynamic = "force-dynamic";

const load = cache(publishedBySlug);

/** Захиалагчийн оруулсан зургийн хэмжээ. Уншиж чадаагүй ч карт зурагтайгаа гарна. */
async function photoSize(path: string) {
  if (!path.startsWith("/photos/")) return { width: 1200, height: 630 };
  const head = await readPhoto(path.slice("/photos/".length), { range: { offset: 0, length: 16_384 } }).catch(() => null);
  return head && jpegSize(new Uint8Array(await head.arrayBuffer()));
}

export async function generateMetadata({ params }: PageProps<"/i/[slug]">): Promise<Metadata> {
  const inv = await load((await params).slug);
  if (!inv) return { title: "Урилга олдсонгүй", robots: { index: false } };
  const { SITE_URL } = await getEnv();
  const d = inv.data;
  const c = CATEGORIES[TEMPLATES[inv.templateId].category];
  const card = isClosed(d)
    ? { title: THANKS, text: "Баярт өдрийг маань хамт тэмдэглэсэн та бүхэндээ баярлалаа.", photo: `/share/${c.id}.jpg` }
    : shareCard(c, d);
  return {
    metadataBase: new URL(SITE_URL),
    title: { absolute: isClosed(d) ? card.title : invitationTitle(c, d) },
    description: card.text,
    robots: { index: false, follow: false },
    openGraph: {
      title: card.title,
      description: card.text,
      type: "website",
      siteName: SITE_NAME,
      locale: "mn_MN",
      url: `/i/${inv.slug}`,
      images: [{ url: card.photo, ...(await photoSize(card.photo)) }],
    },
  };
}

export default async function PublicInvitation({ params }: PageProps<"/i/[slug]">) {
  const { slug } = await params;
  const inv = await load(slug);
  if (!inv) notFound();
  if (inv.slug !== slug) redirect(`/i/${inv.slug}`);
  if (isClosed(inv.data))
    return (
      <main style={{ background: "#f4f3f1" }}>
        <div className="mx-auto max-w-[480px]">
          <Farewell templateId={inv.templateId} drawing={await handwrite(TEMPLATES[inv.templateId].intro, THANKS)} />
        </div>
      </main>
    );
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
