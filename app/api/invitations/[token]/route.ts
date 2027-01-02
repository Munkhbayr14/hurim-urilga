import { fail, LOCKED, readJson } from "@/lib/http";
import { invitationByToken, saveInvitation } from "@/lib/invitations";
import { isTemplateId } from "@/lib/templates";
import { sanitizeInvitation } from "@/lib/validate";

/** Засварын хуудас нээгдэх бүрд хамгийн сүүлийн байдлыг авна. Буцах товчоор хуучин хуудас гарч ирж болно. */
export async function GET(_req: Request, ctx: RouteContext<"/api/invitations/[token]">) {
  const inv = await invitationByToken((await ctx.params).token);
  if (!inv) return fail(404, "Урилга олдсонгүй.");
  const { templateId, data, slug, published, paid, paidAmount, version } = inv;
  return Response.json({ templateId, data, slug, published, paid, paidAmount, version }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(req: Request, ctx: RouteContext<"/api/invitations/[token]">) {
  const inv = await invitationByToken((await ctx.params).token);
  if (!inv) return fail(404, "Урилга олдсонгүй.");
  if (inv.published) return fail(423, LOCKED);
  const body = await readJson(req);
  if (!body.data || !isTemplateId(body.templateId)) return fail(400, "Мэдээллийг хадгалж чадсангүй.");
  const { from, to } = body;
  if (!Number.isSafeInteger(from) || !Number.isSafeInteger(to) || Number(to) <= Number(from)) return fail(400, "Мэдээллийг хадгалж чадсангүй.");
  if (!(await saveInvitation(inv.id, body.templateId, sanitizeInvitation({ ...body.data, moved: undefined }, inv.id), Number(from), Number(to))))
    return fail(409, "Урилгыг өөр газраас зассан байна. Хуудсаа шинэчилнэ үү.");
  return Response.json({ ok: true });
}
