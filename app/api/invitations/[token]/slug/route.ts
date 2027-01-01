import { fail, limited, LOCKED, readJson, TOO_MANY } from "@/lib/http";
import { invitationByToken } from "@/lib/invitations";
import { setSlug } from "@/lib/slugs";
import { normalizeSlug } from "@/lib/validate";

/** Урилгын хаягийг нээгдэхээс нь өмнө сонгоно. */
export async function POST(req: Request, ctx: RouteContext<"/api/invitations/[token]/slug">) {
  if (await limited(req, "slug")) return fail(429, TOO_MANY);
  const inv = await invitationByToken((await ctx.params).token);
  if (!inv) return fail(404, "Урилга олдсонгүй.");
  if (inv.published) return fail(423, LOCKED);
  const slug = normalizeSlug((await readJson(req)).slug);
  if (!slug) return fail(400, "Хаягаа латин жижиг үсэг, тоо, дундуур зураас ашиглан 3–40 тэмдэгтээр бичнэ үү.");
  if (!(await setSlug(inv.id, slug))) return fail(409, "Энэ хаягийг өөр хүн авсан байна. Өөр хаяг бичнэ үү.");
  return Response.json({ slug });
}
