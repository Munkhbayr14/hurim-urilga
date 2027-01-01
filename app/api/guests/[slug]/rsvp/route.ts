import { fail, limited, readJson, TOO_MANY } from "@/lib/http";
import { addRsvp, publishedBySlug } from "@/lib/invitations";
import { isClosed } from "@/lib/date";
import { text } from "@/lib/validate";

export async function POST(req: Request, ctx: RouteContext<"/api/guests/[slug]/rsvp">) {
  if (await limited(req, "guest", "BULK_LIMIT")) return fail(429, TOO_MANY);
  const inv = await publishedBySlug((await ctx.params).slug);
  if (!inv || !inv.data.show.rsvp || isClosed(inv.data)) return fail(404, "Урилга олдсонгүй.");
  const b = await readJson(req, 8_000);
  const name = text(b.name, 60).trim();
  if (!name) return fail(400, "Нэрээ бичнэ үү.");
  const attending = b.attending === true;
  await addRsvp(inv.id, {
    name,
    side: b.side === "bride" ? "bride" : "groom",
    attending,
    guests: attending ? Math.min(20, Math.max(1, Math.trunc(Number(b.guests)) || 1)) : 0,
    note: text(b.note, 200).trim(),
  });
  return Response.json({ ok: true });
}
