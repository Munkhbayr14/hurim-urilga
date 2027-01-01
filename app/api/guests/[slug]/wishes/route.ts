import { fail, limited, readJson, TOO_MANY } from "@/lib/http";
import { addWish, publishedBySlug } from "@/lib/invitations";
import { isClosed } from "@/lib/date";
import { text } from "@/lib/validate";

export async function POST(req: Request, ctx: RouteContext<"/api/guests/[slug]/wishes">) {
  if (await limited(req, "guest", "BULK_LIMIT")) return fail(429, TOO_MANY);
  const inv = await publishedBySlug((await ctx.params).slug);
  if (!inv || !inv.data.show.wishes || isClosed(inv.data)) return fail(404, "Урилга олдсонгүй.");
  const b = await readJson(req, 8_000);
  const name = text(b.name, 40).trim();
  const message = text(b.message, 400, true).trim();
  if (!name || !message) return fail(400, "Нэр, ерөөлөө бичнэ үү.");
  return Response.json({ wish: await addWish(inv.id, name, message) });
}
