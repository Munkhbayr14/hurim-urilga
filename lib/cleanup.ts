import { CLOSE_DAYS, DRAFT_DAYS, isClosed, lastDay } from "./date";
import { getEnv } from "./env";
import { settleUnpaid, type Order } from "./orders";
import { sanitizeInvitation } from "./validate";

/** Нэг удаад устгах урилгын тоо. Үлдсэнийг нь дараагийн цагт үргэлжлүүлнэ. */
const BATCH = 25;
const DAY_MS = 86400_000;

type Row = { id: string; data: string; published: number; order_id: string; updated_at: number };

/**
 * Баяраас хойш CLOSE_DAYS хоносон урилгын зураг, дуу, үг, зочдын хариу, ерөөл, захиалагчийн утсыг бүрмөсөн устгана.
 * Нээгдсэн урилгаас линк, загвар, өдөр, төлбөрийн бүртгэл л үлдэнэ: хуучин линк, хэвлэсэн QR дээр талархлын үг гарна.
 * Төлөөгүй ноорог бүтнээрээ устна, огноогүй бол сүүлийн засвараас DRAFT_DAYS хоногийн дараа. Төлсөн ч нээгээгүй урилгыг хөндөхгүй: захиалагч огноогоо засаад нээж болно.
 */
export async function cleanUp(now = Date.now()): Promise<{ deleted: number; failed: number }> {
  const { DB } = await getEnv();
  const { results } = await DB.prepare(
    `SELECT i.id, i.data, i.published, i.order_id, i.updated_at FROM invitations i JOIN orders o ON o.id = i.order_id
     WHERE json_extract(i.data, '$.groom') IS NOT NULL
       AND (i.published = 1 OR (o.status = 'pending' AND i.updated_at < ?1))
       AND max(coalesce(json_extract(i.data, '$.date'), ''), CASE WHEN json_extract(i.data, '$.show.reception') THEN coalesce(json_extract(i.data, '$.reception.date'), '') ELSE '' END) <= ?2
       AND (coalesce(json_extract(i.data, '$.date'), '') <> '' OR (i.published = 0 AND i.updated_at < ?3))
     LIMIT ${BATCH}`,
  )
    .bind(now - CLOSE_DAYS * DAY_MS, new Date(now + 8 * 3600_000 - CLOSE_DAYS * DAY_MS).toISOString().slice(0, 10), now - DRAFT_DAYS * DAY_MS)
    .all<Row>();
  let deleted = 0;
  let failed = 0;
  for (const row of results) {
    try {
      if (await erase(row, now)) deleted++;
    } catch (e) {
      // Нэг нь бүтэлгүйтсэн ч бусад нь устна. Дараагийн цагт дахин оролдоно.
      failed++;
      console.error("Устгаж чадсангүй:", row.id, e instanceof Error ? e.message : e);
    }
  }
  return { deleted, failed };
}

async function erase(row: Row, now: number): Promise<boolean> {
  const data = sanitizeInvitation(JSON.parse(row.data), row.id);
  const abandoned = !data.date && !row.published && row.updated_at < now - DRAFT_DAYS * DAY_MS;
  if (!abandoned && !isClosed(data, now)) return false;
  const { DB, PHOTOS } = await getEnv();
  if (!row.published) {
    const order = await DB.prepare("SELECT * FROM orders WHERE id = ?").bind(row.order_id).first<Order>();
    if (!order || !(await settleUnpaid(order))) return false;
  }
  // Файлыг эхэлж устгана: дундаа тасарвал сан дахь мөр нь үлдэж, дараа дахин оролдоно.
  const { objects } = await PHOTOS.list({ prefix: `${row.id}/` });
  if (objects.length) await PHOTOS.delete(objects.map((x) => x.key));
  const inv = (sql: string) => DB.prepare(sql).bind(row.id);
  const order = (sql: string) => DB.prepare(sql).bind(row.order_id);
  await DB.batch([
    inv("DELETE FROM photos WHERE invitation_id = ?"),
    inv("DELETE FROM rsvps WHERE invitation_id = ?"),
    inv("DELETE FROM wishes WHERE invitation_id = ?"),
    ...(row.published
      ? [
          DB.prepare("UPDATE invitations SET data = ? WHERE id = ?").bind(JSON.stringify({ date: lastDay(data) }), row.id),
          order("UPDATE orders SET phone = '', details = '{}', qr_text = '', bank_links = '[]' WHERE id = ?"),
        ]
      : [inv("DELETE FROM invitations WHERE id = ?"), order("DELETE FROM orders WHERE id = ?")]),
  ]);
  return true;
}
