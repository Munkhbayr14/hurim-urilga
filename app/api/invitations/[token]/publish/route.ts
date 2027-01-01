import { CATEGORIES } from "@/lib/categories";
import { fail } from "@/lib/http";
import { invitationByToken, publish } from "@/lib/invitations";
import { priceOf, TEMPLATES } from "@/lib/templates";
import { missingForPublish } from "@/lib/validate";

/** Төлмөгц урилга өөрөө нээгддэг (lib/orders.ts). Төлөх үед мэдээлэл нь дутуу байсан ховор тохиолдолд л бөглөөд эндээс нээнэ. */
export async function POST(_req: Request, ctx: RouteContext<"/api/invitations/[token]/publish">) {
  const inv = await invitationByToken((await ctx.params).token);
  if (!inv) return fail(404, "Урилга олдсонгүй.");
  if (!inv.paid) return fail(402, "Төлбөрөө төлсний дараа урилга зочдод нээгдэнэ.");
  const missing = missingForPublish(inv.data, CATEGORIES[TEMPLATES[inv.templateId].category]);
  if (missing.length) return fail(400, `Дутуу байна: ${missing.join(", ")}.`);
  if (inv.paidAmount < priceOf(inv.templateId)) return fail(402, "Сонгосон загвар нь төлсөн үнээс өндөр үнэтэй байна. Өөр загвар сонгоно уу.");
  await publish(inv.id);
  return Response.json({ ok: true });
}
