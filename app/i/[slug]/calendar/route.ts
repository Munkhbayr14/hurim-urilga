import { CATEGORIES, invitationTitle } from "@/lib/categories";
import { isClosed } from "@/lib/date";
import { getEnv } from "@/lib/env";
import { icsEvent } from "@/lib/ics";
import { publishedBySlug } from "@/lib/invitations";
import { TEMPLATES } from "@/lib/templates";

/** Зочны утасны хуанлид нэмэх файл. */
export async function GET(_req: Request, ctx: RouteContext<"/i/[slug]/calendar">) {
  const inv = await publishedBySlug((await ctx.params).slug);
  if (!inv?.data.date || isClosed(inv.data)) return new Response("Урилга олдсонгүй.", { status: 404 });
  const { SITE_URL } = await getEnv();
  const d = inv.data;
  const body = icsEvent({
    id: inv.id,
    title: invitationTitle(CATEGORIES[TEMPLATES[inv.templateId].category], d),
    date: d.date,
    time: d.time,
    place: [d.venue.name, d.venue.hall, d.venue.address].filter(Boolean).join(", "),
    url: `${SITE_URL}/i/${inv.slug}`,
  });
  return new Response(body, {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'inline; filename="urilga.ics"', "Cache-Control": "no-store" },
  });
}
