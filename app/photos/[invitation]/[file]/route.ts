import { readPhoto } from "@/lib/invitations";

export async function GET(_req: Request, ctx: RouteContext<"/photos/[invitation]/[file]">) {
  const { invitation, file } = await ctx.params;
  const photo = await readPhoto(`${invitation}/${file}`);
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(photo.body as unknown as ReadableStream, {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(photo.size),
      // Нэг хоног: урилга устсаны дараа хуулбар нь удаан үлдэхгүй.
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
}
