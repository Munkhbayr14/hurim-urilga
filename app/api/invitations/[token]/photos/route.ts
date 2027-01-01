import { getEnv } from "@/lib/env";
import { fail, limited, LOCKED, readJson, TOO_MANY } from "@/lib/http";
import { shortId } from "@/lib/ids";
import { invitationByToken } from "@/lib/invitations";

type Ctx = RouteContext<"/api/invitations/[token]/photos">;

const MAX_BYTES = 4_000_000;
const MAX_PHOTOS = 60;

/** Хөтөч зургийг багасгаж JPEG болгоод илгээнэ (components/editor/upload.ts). */
export async function POST(req: Request, ctx: Ctx) {
  if (await limited(req, "photo", "PHOTO_LIMIT")) return fail(429, TOO_MANY);
  const inv = await invitationByToken((await ctx.params).token);
  if (!inv) return fail(404, "Урилга олдсонгүй.");
  if (inv.published) return fail(423, LOCKED);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES) return fail(413, "Зураг хэт том байна.");
  const bytes = new Uint8Array(await req.arrayBuffer());
  if (bytes.length > MAX_BYTES) return fail(413, "Зураг хэт том байна.");
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return fail(415, "Зөвхөн JPEG зураг оруулна уу.");

  const { DB, PHOTOS } = await getEnv();
  const key = `${inv.id}/${shortId()}.jpg`;
  const added = await DB.prepare(
    `INSERT INTO photos (key, invitation_id, created_at)
     SELECT ?, ?, ? WHERE (SELECT COUNT(*) FROM photos WHERE invitation_id = ?) < ?`,
  )
    .bind(key, inv.id, Date.now(), inv.id, MAX_PHOTOS)
    .run();
  if (added.meta.changes !== 1) return fail(409, `Нэг урилгад ${MAX_PHOTOS} хүртэл зураг оруулна. Хэрэггүй зургаа устгана уу.`);
  await PHOTOS.put(key, bytes, { httpMetadata: { contentType: "image/jpeg" } });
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
  await PHOTOS.delete(key);
  await DB.prepare("DELETE FROM photos WHERE key = ? AND invitation_id = ?").bind(key, inv.id).run();
  return Response.json({ ok: true });
}
