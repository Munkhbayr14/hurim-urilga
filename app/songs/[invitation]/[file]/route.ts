import { getEnv } from "@/lib/env";
import { byteRange } from "@/lib/music";

/** Захиалагчийн дуу. */
export async function GET(req: Request, ctx: RouteContext<"/songs/[invitation]/[file]">) {
  const { invitation, file } = await ctx.params;
  const key = `${invitation}/${file}`;
  const { PHOTOS } = await getEnv();
  const head = await PHOTOS.head(key);
  if (!head) return new Response("Not found", { status: 404 });
  const range = byteRange(req.headers.get("range"), head.size);
  if (range === "bad") return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${head.size}` } });
  const song = await PHOTOS.get(key, range ? { range } : undefined);
  if (!song) return new Response("Not found", { status: 404 });
  return new Response(song.body as unknown as ReadableStream, {
    status: range ? 206 : 200,
    headers: {
      "Content-Type": "audio/mpeg",
      "Content-Length": String(range ? range.length : head.size),
      "Accept-Ranges": "bytes",
      ...(range && { "Content-Range": `bytes ${range.offset}-${range.offset + range.length - 1}/${head.size}` }),
      // Нэг хоног: урилга устсаны дараа хуулбар нь удаан үлдэхгүй.
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
}
