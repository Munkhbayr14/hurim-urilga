import { fail, readJson } from "@/lib/http";
import { deleteEntry, invitationByToken, listRsvps, listWishes } from "@/lib/invitations";

type Ctx = RouteContext<"/api/invitations/[token]/entries">;

export async function GET(_req: Request, ctx: Ctx) {
  const inv = await invitationByToken((await ctx.params).token);
  if (!inv) return fail(404, "Урилга олдсонгүй.");
  const [rsvps, wishes] = await Promise.all([listRsvps(inv.id), listWishes(inv.id, 2000)]);
  return Response.json({ rsvps, wishes }, { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE(req: Request, ctx: Ctx) {
  const inv = await invitationByToken((await ctx.params).token);
  if (!inv) return fail(404, "Урилга олдсонгүй.");
  const { type, id } = await readJson(req);
  if ((type !== "wishes" && type !== "rsvps") || typeof id !== "string") return fail(400, "Буруу хүсэлт.");
  await deleteEntry(type, id, inv.id);
  return Response.json({ ok: true });
}
