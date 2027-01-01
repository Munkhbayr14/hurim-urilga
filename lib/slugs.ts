import { getEnv } from "./env";

/** Төлөөгүй ноорог хаягаа сүүлийн засвараас хойш энэ хугацаанд л эзэмшинэ. Дараа нь өөр хүн авч болно. */
const HOLD_MS = 3 * 24 * 60 * 60 * 1000;
const HELD = "(published = 1 OR updated_at > ?3 OR EXISTS (SELECT 1 FROM orders WHERE orders.id = order_id AND status = 'paid'))";

/** Өөр урилга эзэмшээгүй хаяг мөн үү. */
export async function slugFree(slug: string, own = ""): Promise<boolean> {
  const { DB } = await getEnv();
  return !(await DB.prepare(`SELECT 1 FROM invitations WHERE slug = ?1 AND id <> ?2 AND ${HELD}`).bind(slug, own, Date.now() - HOLD_MS).first());
}

/** Нээгдээгүй урилгад хаяг олгоно. false = өөр урилга эзэлсэн. */
export async function setSlug(id: string, slug: string): Promise<boolean> {
  const { DB } = await getEnv();
  const [, res] = await DB.batch([
    // Орхигдсон ноорогоос хаягийг чөлөөлнө.
    DB.prepare(`UPDATE invitations SET slug = 'urilga-' || id WHERE slug = ?1 AND id <> ?2 AND NOT ${HELD}`).bind(slug, id, Date.now() - HOLD_MS),
    DB.prepare("UPDATE OR IGNORE invitations SET slug = ?1 WHERE id = ?2 AND published = 0").bind(slug, id),
  ]);
  return res.meta.changes === 1;
}
