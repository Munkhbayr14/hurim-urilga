import { getEnv } from "@/lib/env";
import { fail, limited, LOCKED, readJson, TOO_MANY } from "@/lib/http";
import { shortId } from "@/lib/ids";
import { invitationByToken } from "@/lib/invitations";
import { cardPhoto, smallPhoto } from "@/lib/photo";

type Ctx = RouteContext<"/api/invitations/[token]/photos">;

/** Гурван хувь нийлээд */
const MAX_BYTES = 8_000_000;
const MAX_PHOTOS = 60;

const isJpeg = (b: Uint8Array) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;

/** Хөтөч зургийг JPEG болгож, жижиг, чатын хувийг нь урд нь залгаад илгээнэ: ?small=байт&card=байт (components/editor/upload.ts). */
export async function POST(req: Request, ctx: Ctx) {
  if (await limited(req, "photo", "BULK_LIMIT")) return fail(429, TOO_MANY);
  const inv = await invitationByToken((await ctx.params).token);
  if (!inv) return fail(404, "Урилга олдсонгүй.");
  if (inv.published) return fail(423, LOCKED);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES) return fail(413, "Зураг хэт том байна.");
  const bytes = new Uint8Array(await req.arrayBuffer());
  if (bytes.length > MAX_BYTES) return fail(413, "Зураг хэт том байна.");
  const query = new URL(req.url).searchParams;
  const [a, b] = [Number(query.get("small")), Number(query.get("card"))];
  const small = bytes.subarray(0, a);
  const card = bytes.subarray(a, a + b);
  const full = bytes.subarray(a + b);
  if (![a, b].every((n) => Number.isInteger(n) && n > 0) || ![small, card, full].every(isJpeg)) return fail(415, "Зөвхөн JPEG зураг оруулна уу.");

  const { DB, PHOTOS } = await getEnv();
  const key = `${inv.id}/${shortId()}.jpg`;
  const added = await DB.prepare(
    `INSERT INTO photos (key, invitation_id, created_at)
     SELECT ?, ?, ? WHERE (SELECT COUNT(*) FROM photos WHERE invitation_id = ?) < ?`,
  )
    .bind(key, inv.id, Date.now(), inv.id, MAX_PHOTOS)
    .run();
  if (added.meta.changes !== 1) return fail(409, `Нэг урилгад ${MAX_PHOTOS} хүртэл зураг оруулна. Хэрэггүй зургаа устгана уу.`);
  const httpMetadata = { contentType: "image/jpeg" };
  await Promise.all([PHOTOS.put(key, full, { httpMetadata }), PHOTOS.put(smallPhoto(key), small, { httpMetadata }), PHOTOS.put(cardPhoto(key), card, { httpMetadata })]);
  return Response.json({ path: `/photos/${key}` });
}

export async function DELETE(req: Request, ctx: Ctx) {
  const inv = await invitationByToken((await ctx.params).token);
  if (!inv) return fail(404, "Урилга олдсонгүй.");
  if (inv.published) return fail(423, LOCKED);
  const { path } = await readJson(req);
  const key = typeof path === "string" ? path.replace(/^\/photos\//, "") : "";
  if (!key.startsWith(`${inv.id}/`)) return fail(400, "Энэ зураг тухайн урилгынх биш байна.");
  const { DB, PHOTOS } = await getEnv();
  await PHOTOS.delete([key, smallPhoto(key), cardPhoto(key)]);
  await DB.prepare("DELETE FROM photos WHERE key = ? AND invitation_id = ?").bind(key, inv.id).run();
  return Response.json({ ok: true });
}
