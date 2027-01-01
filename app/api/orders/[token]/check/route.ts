import { fail } from "@/lib/http";
import { checkByCustomer, orderByToken, PaymentUnavailable } from "@/lib/orders";
import { QPayError } from "@/lib/qpay";

export async function POST(_req: Request, ctx: RouteContext<"/api/orders/[token]/check">) {
  const order = await orderByToken((await ctx.params).token);
  if (!order) return fail(404, "Захиалга олдсонгүй.");
  try {
    return Response.json({ paid: await checkByCustomer(order) });
  } catch (e) {
    if (e instanceof QPayError || e instanceof PaymentUnavailable) {
      console.error("Төлбөр шалгаж чадсангүй:", e.message);
      return fail(503, "QPay хариу өгсөнгүй. Түр хүлээгээд дахин шалгана уу.");
    }
    throw e;
  }
}
