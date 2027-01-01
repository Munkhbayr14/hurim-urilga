import { getEnv } from "./env";

export const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function readJson(req: Request, maxBytes = 64_000): Promise<Record<string, unknown>> {
  if (Number(req.headers.get("content-length") ?? 0) > maxBytes * 4) return {};
  const raw = await req.text();
  if (raw.length > maxBytes) return {};
  try {
    const v = JSON.parse(raw);
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}

/** Нэг IP-ээс минутад зөвшөөрөх хүсэлтийг хязгаарлана. true = хэтэрсэн. */
export async function limited(req: Request, bucket: string, by: "WRITE_LIMIT" | "BULK_LIMIT" = "WRITE_LIMIT"): Promise<boolean> {
  const limiter = (await getEnv())[by];
  if (!limiter) return false;
  const ip = req.headers.get("cf-connecting-ip") ?? "local";
  const { success } = await limiter.limit({ key: `${bucket}:${ip}` });
  return !success;
}

export const TOO_MANY = "Хэт олон хүсэлт илгээлээ. Нэг минутын дараа дахин оролдоно уу.";

/** Төлж, зочдод нээсэн урилга (423). */
export const LOCKED = "Төлсөн урилгыг засах боломжгүй.";
