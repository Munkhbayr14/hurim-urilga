import { getEnv } from "@/lib/env";
import { fail, limited, readJson, TOO_MANY } from "@/lib/http";
import { shortId } from "@/lib/ids";
import { text } from "@/lib/validate";

/** Зочны санал, асуултыг хадгална. Унших команд нь README-д бий. */
export async function POST(req: Request) {
  if (await limited(req, "message")) return fail(429, TOO_MANY);
  const body = text((await readJson(req, 8_000)).text, 1000, true).trim();
  if (body.length < 3) return fail(400, "Саналаа бичнэ үү.");
  const { DB } = await getEnv();
  await DB.prepare("INSERT INTO messages (id, body, created_at) VALUES (?, ?, ?)").bind(shortId(), body, Date.now()).run();
  return Response.json({ ok: true });
}
