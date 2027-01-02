// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore: `npm run build` үүсгэдэг файл
import app from "./.open-next/worker.js";
import type { Cache, ExecutionContext } from "@cloudflare/workers-types";

/**
 * Cloudflare-ийн оролт. Зочдын үздэг хуудас, зураг, дууг хамгийн ойрын цэгт нь түр хадгална:
 * линкийг олон хүн зэрэг нээхэд сервер, сан руу нэг л удаа хандана. Захиалагчийн нууц хуудас хэзээ ч хадгалагдахгүй.
 */
const PAGE = /^\/i\/[a-z0-9-]+$/;
const FILE = /^\/(photos|songs)\/[a-z0-9]+\/[a-z0-9]+(-[sc])?\.(jpg|mp3)$/;
const WISH = /^\/api\/guests\/([a-z0-9-]+)\/wishes$/;
const CLEANUP = "/api/cleanup";
/** Өмнөх хаяг. Хуудсыг нь шинэ хаяг руу чиглүүлнэ. */
const OLD_HOST = "hurim.cople.app";
/**
 * Хуучин хаяг дээр хэвээр ажиллах зүйлс: QPay-ийн мэдэгдэл, нээлттэй байсан хуудасны хүсэлт, зураг, дуу.
 * /recover: хөтөч дээр хадгалсан ноорогийн жагсаалт (lib/recent.ts) хаяг бүрд тусдаа тул хуучнаа эндээс л олно.
 */
const STAYS = /^\/(recover$|(api|_next|photos|songs)\/)/;
/** Зочны шинэ ерөөл бусдад хамгийн ихдээ ийм хугацааны дараа харагдана, секунд. */
const PAGE_SECONDS = 60;

const serve = (req: Request, env: CloudflareEnv, ctx: ExecutionContext): Promise<Response> => app.fetch(req, env, ctx);

const worker = {
  async fetch(req: Request, env: CloudflareEnv, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(req.url);
    const cache = (caches as unknown as { default: Cache }).default;
    const pageKey = (path: string) => `${url.origin}${path}?v=${env.VERSION?.id ?? ""}`;

    if (url.pathname === CLEANUP) return new Response("Not found", { status: 404 });
    if (url.hostname === OLD_HOST && (req.method === "GET" || req.method === "HEAD") && !req.headers.has("rsc") && !STAYS.test(url.pathname))
      return new Response(null, { status: 301, headers: { location: new URL(url.pathname + url.search, env.SITE_URL).toString(), "cache-control": "public, max-age=3600" } });

    const wish = req.method === "POST" && WISH.exec(url.pathname);
    if (wish) {
      const res = await serve(req, env, ctx);
      // Ерөөл бичсэн зочин хуудсаа шинэчлэхэд үг нь алга болсон мэт харагдахгүй.
      if (res.ok) await cache.delete(pageKey(`/i/${wish[1]}`));
      return res;
    }

    const page = PAGE.test(url.pathname) && !req.headers.has("rsc");
    if (req.method !== "GET" || (!page && !FILE.test(url.pathname))) return serve(req, env, ctx);

    // Facebook линк бүрд ?fbclid=… нэмдэг. Тэр болгонд тусдаа хуулбар үүсгэхгүй.
    const plain = url.origin + url.pathname;
    const key = page ? pageKey(url.pathname) : plain;
    // iPhone дууг хэсэгчлэн авдаг: бүтэн хуулбараас хүссэн хэсгийг нь Cloudflare өөрөө таслаж өгнө.
    const range = !page && req.headers.get("range");
    const ask = new Request(key, range ? { headers: { range } } : undefined);
    const hit = (await cache.match(ask as never)) as unknown as Response | undefined;
    if (hit) return page ? forGuest(hit) : hit;

    const res = await serve(new Request(plain, req), env, ctx);
    if (res.status === 206) ctx.waitUntil(serve(new Request(plain), env, ctx).then((whole) => keep(cache, key, whole)));
    if (res.status !== 200) return res;
    const copy = res.clone();
    ctx.waitUntil(keep(cache, key, copy, page ? PAGE_SECONDS : undefined));
    return res;
  },

  /** Цаг тутам (wrangler.jsonc: triggers) хугацаа нь дууссан урилгын мэдээллийг устгана. */
  async scheduled(_event: unknown, env: CloudflareEnv, ctx: ExecutionContext) {
    const res = await serve(new Request(new URL(CLEANUP, env.SITE_URL), { method: "POST" }), env, ctx);
    const said = await res.text();
    if (!res.ok) throw new Error(`cleanup ${res.status}: ${said.slice(0, 200)}`);
    console.log("cleanup", said);
  },
};
export default worker;

async function keep(cache: Cache, key: string, res: Response, seconds?: number) {
  if (res.status !== 200) return;
  const headers = new Headers(res.headers);
  headers.delete("vary");
  if (seconds) headers.set("cache-control", `public, max-age=${seconds}`);
  await cache.put(key, new Response(res.body, { headers }) as never);
}

/** Зочны хөтөч өөрөө хадгалахгүй, үргэлж шинийг нь асууна. */
function forGuest(hit: Response) {
  const headers = new Headers(hit.headers);
  headers.set("cache-control", "private, no-cache, no-store, max-age=0, must-revalidate");
  return new Response(hit.body, { headers });
}
