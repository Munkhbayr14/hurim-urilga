import { handleCallback } from "@/lib/orders";

/**
 * QPay төлбөрийн мэдэгдэл. Мэдэгдлийн агуулгад итгэхгүй:
 * зөвхөн payment/check-ээр баталгаажсан төлбөрийг бүртгэнэ.
 */
async function handle(req: Request) {
  const q = new URL(req.url).searchParams;
  const order = q.get("order");
  const key = q.get("key");
  if (!order || !key) return new Response("BAD REQUEST", { status: 400 });
  try {
    const paid = await handleCallback(order, key);
    if (paid === null) return new Response("NOT FOUND", { status: 404 });
    // Мэдэгдэл нь төлбөрийн бүртгэлээсээ түрүүлж ирж болно. Төлбөрийн хуудас өөрөө ч дахин шалгана (Pay.tsx).
    return paid ? new Response("SUCCESS") : new Response("RETRY", { status: 503 });
  } catch (e) {
    console.error("QPay callback:", order, e instanceof Error ? e.message : e);
    return new Response("RETRY", { status: 502 });
  }
}

// Одоогийн баримтаар POST ирдэг, хуучин тохиргоотой мерчантад GET ирж болно.
export { handle as POST, handle as GET };
