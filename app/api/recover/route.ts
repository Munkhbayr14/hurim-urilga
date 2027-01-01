import { fail, limited, readJson, TOO_MANY } from "@/lib/http";
import { recoverToken } from "@/lib/orders";
import { normalizePhone } from "@/lib/validate";

export async function POST(req: Request) {
  if (await limited(req, "recover")) return fail(429, TOO_MANY);
  const body = await readJson(req);
  const phone = normalizePhone(body.phone);
  const code = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
  const token = phone && /^HU[A-Z0-9]{8}$/.test(code) ? await recoverToken(code, phone) : null;
  if (!token) return fail(404, "Энэ код, дугаартай захиалга олдсонгүй. Хоёуланг нь шалгаад дахин оруулна уу.");
  return Response.json({ token });
}
