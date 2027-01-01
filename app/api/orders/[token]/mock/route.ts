import { fail } from "@/lib/http";
import { orderByToken, payMock } from "@/lib/orders";

/** Туршилтын төлбөр. QPAY_MODE=mock бөгөөд SITE_URL нь localhost биш бол 404. */
export async function POST(_req: Request, ctx: RouteContext<"/api/orders/[token]/mock">) {
  const order = await orderByToken((await ctx.params).token);
  if (!order || !(await payMock(order))) return fail(404, "Олдсонгүй.");
  return Response.json({ paid: true });
}
