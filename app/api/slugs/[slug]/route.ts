import { fail, limited, TOO_MANY } from "@/lib/http";
import { slugFree } from "@/lib/slugs";
import { normalizeSlug } from "@/lib/validate";

/** Урилгын хаяг сул эсэх. */
export async function GET(req: Request, ctx: RouteContext<"/api/slugs/[slug]">) {
  if (await limited(req, "slug")) return fail(429, TOO_MANY);
  const slug = normalizeSlug((await ctx.params).slug);
  if (!slug) return fail(400, "Хаягаа латин жижиг үсэг, тоо, дундуур зураас ашиглан 3–40 тэмдэгтээр бичнэ үү.");
  return Response.json({ slug, free: await slugFree(slug) });
}
