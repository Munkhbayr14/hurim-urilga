import type { NextRequest } from "next/server";
import { handwrite } from "@/lib/handwriting";
import { fail } from "@/lib/http";
import { INTROS, type IntroStyle } from "@/lib/intro";
import { text } from "@/lib/validate";

/** Засварын хуудсан дээр нээлтийг урьдчилж үзэхэд үзгийн замыг тооцож өгнө. */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const style = q.get("style") ?? "";
  if (!Object.hasOwn(INTROS, style)) return fail(400, "Ийм хэв маяг олдсонгүй.");
  return Response.json(await handwrite(style as IntroStyle, text(q.get("text"), 40, true)), { headers: { "Cache-Control": "public, max-age=86400" } });
}
