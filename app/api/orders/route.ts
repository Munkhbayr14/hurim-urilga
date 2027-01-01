import { fail, limited, readJson, TOO_MANY } from "@/lib/http";
import { createOrder } from "@/lib/orders";
import { isTemplateId } from "@/lib/templates";
import { orderDetails } from "@/lib/validate";

/** Шинэ урилга эхлүүлнэ. Төлбөр нь засаж дууссаны дараа (./[token]/invoice). */
export async function POST(req: Request) {
  if (await limited(req, "order")) return fail(429, TOO_MANY);
  const body = await readJson(req);
  if (!isTemplateId(body.template)) return fail(400, "Загвар олдсонгүй. Дахин сонгоно уу.");
  return Response.json({ token: await createOrder(body.template, orderDetails(body.details)) });
}
