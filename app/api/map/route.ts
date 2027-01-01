import type { NextRequest } from "next/server";
import { fail, limited, TOO_MANY } from "@/lib/http";
import { placeOf } from "@/lib/map";
import { safeMapUrl } from "@/lib/validate";

const MAX_STEPS = 5;

/** Утаснаас хуваалцсан богино линкийг (maps.app.goo.gl) дагаж, яг байршлыг нь олно. Зөвхөн Google Maps-ийн хаяг руу хандана. */
export async function GET(req: NextRequest) {
  if (await limited(req, "map")) return fail(429, TOO_MANY);
  let link = safeMapUrl(req.nextUrl.searchParams.get("url"));
  if (!link) return fail(400, "Google Maps-ийн линк биш байна.");
  let place = placeOf(link);
  try {
    for (let step = 0; !place.pin && step < MAX_STEPS; step++) {
      const res = await fetch(link, { redirect: "manual", signal: AbortSignal.timeout(6000) });
      await res.body?.cancel();
      const to = res.headers.get("location");
      if (!to) break;
      const next = new URL(to, link);
      // Европын серверээс ороход зөвшөөрлийн хуудас завсар нь гардаг.
      link = safeMapUrl(next.hostname === "consent.google.com" ? next.searchParams.get("continue") : next.href);
      if (!link) break;
      place = placeOf(link);
    }
  } catch {
    return fail(502, "Google Maps хариу өгсөнгүй.");
  }
  return Response.json(place, { headers: { "Cache-Control": "public, max-age=86400" } });
}
