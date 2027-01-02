import { CATEGORIES } from "@/lib/categories";
import { isClosed } from "@/lib/date";
import { fail, limited, readJson, TOO_MANY } from "@/lib/http";
import { invitationByToken, saveMove } from "@/lib/invitations";
import { moveEvent } from "@/lib/move";
import { TEMPLATES } from "@/lib/templates";

/** Баяр хойшлоход төлсөн урилгын өдөр, цаг, газрыг өөрчилнө. Бусад нь түгжээтэй хэвээр (lib/move.ts). */
export async function POST(req: Request, ctx: RouteContext<"/api/invitations/[token]/move">) {
  if (await limited(req, "move")) return fail(429, TOO_MANY);
  const inv = await invitationByToken((await ctx.params).token);
  if (!inv) return fail(404, "Урилга олдсонгүй.");
  if (!inv.published) return fail(409, "Урилга хараахан нээгдээгүй байна. Засвар хэсгээс өөрчилнө үү.");
  if (isClosed(inv.data)) return fail(410, "Урилгын хугацаа дуусаж, мэдээлэл нь устсан тул өөрчлөх боломжгүй.");
  const body = await readJson(req);
  const moved = moveEvent(inv.data, body, inv.id, Date.now(), CATEGORIES[TEMPLATES[inv.templateId].category]);
  if ("error" in moved) return fail(400, moved.error);
  if (body.from !== inv.version || !(await saveMove(inv.id, moved.data, inv.version))) return fail(409, "Өөр газраас өөрчилсөн байна. Хуудсаа шинэчилнэ үү.");
  return Response.json({ ok: true });
}
