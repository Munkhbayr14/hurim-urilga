import { getEnv } from "@/lib/env";

export async function GET(_req: Request, ctx: RouteContext<"/photos/[invitation]/[file]">) {
  const { invitation, file } = await ctx.params;
  const { PHOTOS } = await getEnv();
  const photo = await PHOTOS.get(`${invitation}/${file}`);
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(photo.body as unknown as ReadableStream, {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(photo.size),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
