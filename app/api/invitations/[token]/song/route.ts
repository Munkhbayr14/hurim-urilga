import { getEnv } from "@/lib/env";
import { fail, limited, LOCKED, TOO_MANY } from "@/lib/http";
import { shortId } from "@/lib/ids";
import { dropSongs, invitationByToken } from "@/lib/invitations";
import { isMp3, MAX_SONG_BYTES } from "@/lib/music";

const TOO_BIG = "Дуу хэт том байна. Өөр дуу сонгоно уу.";

/** Хөтөч дууг багасгаж MP3 болгоод илгээнэ (components/editor/upload.ts). Засвар хадгалагдтал өмнөх дуу нь хэвээр байна. */
export async function POST(req: Request, ctx: RouteContext<"/api/invitations/[token]/song">) {
  if (await limited(req, "song")) return fail(429, TOO_MANY);
  const inv = await invitationByToken((await ctx.params).token);
  if (!inv) return fail(404, "Урилга олдсонгүй.");
  if (inv.published) return fail(423, LOCKED);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_SONG_BYTES) return fail(413, TOO_BIG);
  const bytes = new Uint8Array(await req.arrayBuffer());
  if (bytes.length > MAX_SONG_BYTES) return fail(413, TOO_BIG);
  if (!isMp3(bytes)) return fail(415, "Зөвхөн MP3 файл оруулна уу.");
  await dropSongs(inv.id, inv.data.song);
  const key = `${inv.id}/${shortId()}.mp3`;
  await (await getEnv()).PHOTOS.put(key, bytes, { httpMetadata: { contentType: "audio/mpeg" } });
  return Response.json({ path: `/songs/${key}` });
}
