import { fail } from "@/lib/http";
import { orderByToken } from "@/lib/orders";

/** Төлбөрийн хуудас үүнийг асууна. Зөвхөн өөрийн сангаас уншина, QPay руу хандахгүй. */
export async function GET(_req: Request, ctx: RouteContext<"/api/orders/[token]">) {
  const order = await orderByToken((await ctx.params).token);
  if (!order) return fail(404, "Захиалга олдсонгүй.");
  return Response.json({ paid: order.status === "paid" }, { headers: { "Cache-Control": "no-store" } });
}
