import { CATEGORIES } from "@/lib/categories";
import { fail, limited, readJson, TOO_MANY } from "@/lib/http";
import { invitationByToken } from "@/lib/invitations";
import { orderByToken, PaymentUnavailable, prepareInvoice } from "@/lib/orders";
import { QPayError } from "@/lib/qpay";
import { TEMPLATES } from "@/lib/templates";
import { missingForPublish, normalizePhone } from "@/lib/validate";

/** Урилгаа болсон гэж үзээд төлөх үед: утсыг хадгалж, QPay нэхэмжлэх гаргана. Дараа нь утсаа засахад ч хэрэглэнэ. */
export async function POST(req: Request, ctx: RouteContext<"/api/orders/[token]/invoice">) {
  if (await limited(req, "invoice")) return fail(429, TOO_MANY);
  const { token } = await ctx.params;
  const [order, inv] = await Promise.all([orderByToken(token), invitationByToken(token)]);
  if (!order || !inv) return fail(404, "Захиалга олдсонгүй.");
  const phone = normalizePhone((await readJson(req)).phone);
  if (!phone) return fail(400, "Утасны 8 оронтой дугаараа зөв оруулна уу.");
  // Төлсний дараа засахгүй тул дутуу урилгаар төлбөр авахгүй.
  const missing = inv.paid ? [] : missingForPublish(inv.data, CATEGORIES[TEMPLATES[inv.templateId].category]);
  if (missing.length) return fail(400, `Дутуу байна: ${missing.join(", ")}.`);
  try {
    await prepareInvoice(order, phone);
    return Response.json({ ok: true });
  } catch (e) {
    if (e instanceof PaymentUnavailable || e instanceof QPayError) {
      console.error("Нэхэмжлэх үүсгэж чадсангүй:", e.message);
      return fail(503, "QPay-тэй холбогдож чадсангүй. Данснаас тань мөнгө хасагдаагүй, урилга тань хадгалагдсан байгаа. Түр хүлээгээд дахин оролдоно уу.");
    }
    throw e;
  }
}
