import { getEnv } from "./env";
import { orderByToken } from "./orders";
import { shortId } from "./ids";
import type { TemplateId } from "./templates";
import type { InvitationData, Rsvp, Wish } from "./types";
import { sanitizeInvitation } from "./validate";

export type Invitation = {
  id: string;
  slug: string;
  templateId: TemplateId;
  data: InvitationData;
  /** Зочдод нээлттэй. Нээгдсэн урилга засагдахгүй. */
  published: boolean;
  paid: boolean;
  /** Хадгалах бүрд өөрчлөгдөнө. Хуучин хувилбар шинийг дарахаас сэргийлнэ. */
  version: number;
};

type Row = { id: string; slug: string; template_id: TemplateId; data: string; published: number; updated_at: number };

const fromRow = (r: Row, paid: boolean): Invitation => ({
  paid,
  id: r.id,
  slug: r.slug,
  templateId: r.template_id,
  // Шинэ талбар нэмэгдэхээс өмнө хадгалсан урилгыг ч бүрэн хэлбэрт оруулна.
  data: sanitizeInvitation(JSON.parse(r.data), r.id),
  published: r.published === 1,
  version: r.updated_at,
});

const COLUMNS = "id, slug, template_id, data, published, updated_at";

/** Захиалагчийн нууц түлхүүрээр. */
export async function invitationByToken(token: string): Promise<Invitation | null> {
  const order = await orderByToken(token);
  if (!order) return null;
  const { DB } = await getEnv();
  const row = await DB.prepare(`SELECT ${COLUMNS} FROM invitations WHERE order_id = ?`)
    .bind(order.id)
    .first<Row>();
  return row && fromRow(row, order.status === "paid");
}

export async function publishedBySlug(slug: string): Promise<Invitation | null> {
  const { DB } = await getEnv();
  const row = await DB.prepare(`SELECT ${COLUMNS} FROM invitations WHERE slug = ? AND published = 1`).bind(slug).first<Row>();
  return row && fromRow(row, true);
}

/**
 * false = from хувилбараас хойш өөр газраас засагдсан, эсвэл урилга нээгдэж түгжигдсэн.
 * to нь аль хэдийн хадгалагдсан бол (хариу нь замдаа алдагдсан) дахин бичнэ.
 */
export async function saveInvitation(id: string, templateId: TemplateId, data: InvitationData, from: number, to: number): Promise<boolean> {
  const { DB } = await getEnv();
  const res = await DB.prepare("UPDATE invitations SET template_id = ?1, data = ?2, updated_at = ?4 WHERE id = ?3 AND published = 0 AND updated_at IN (?5, ?4)")
    .bind(templateId, JSON.stringify(data), id, to, from)
    .run();
  return res.meta.changes === 1;
}

/** Зочдод нээнэ. Үүнээс хойш урилга түгжигдэж, засагдахгүй. */
export async function publish(id: string) {
  const { DB } = await getEnv();
  await DB.prepare("UPDATE invitations SET published = 1 WHERE id = ?").bind(id).run();
}

export async function listWishes(invitationId: string, limit: number): Promise<Wish[]> {
  const { DB } = await getEnv();
  const { results } = await DB.prepare(
    `SELECT id, name, message, created_at AS createdAt FROM wishes
     WHERE invitation_id = ? ORDER BY created_at DESC LIMIT ?`,
  )
    .bind(invitationId, limit)
    .all<Wish>();
  return results;
}

export async function listRsvps(invitationId: string): Promise<Rsvp[]> {
  const { DB } = await getEnv();
  const { results } = await DB.prepare(
    `SELECT id, name, side, attending, guests, note, created_at AS createdAt FROM rsvps
     WHERE invitation_id = ? ORDER BY created_at DESC LIMIT 1000`,
  )
    .bind(invitationId)
    .all<Omit<Rsvp, "attending"> & { attending: number }>();
  return results.map((r) => ({ ...r, attending: r.attending === 1 }));
}

export async function addWish(invitationId: string, name: string, message: string): Promise<Wish> {
  const { DB } = await getEnv();
  const wish = { id: shortId(), name, message, createdAt: Date.now() };
  await DB.prepare(
    "INSERT INTO wishes (id, invitation_id, name, message, created_at) VALUES (?, ?, ?, ?, ?)",
  )
    .bind(wish.id, invitationId, name, message, wish.createdAt)
    .run();
  return wish;
}

export async function addRsvp(invitationId: string, r: Omit<Rsvp, "id" | "createdAt">) {
  const { DB } = await getEnv();
  await DB.prepare(
    `INSERT INTO rsvps (id, invitation_id, name, side, attending, guests, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      shortId(),
      invitationId,
      r.name,
      r.side,
      r.attending ? 1 : 0,
      r.guests,
      r.note,
      Date.now(),
    )
    .run();
}

export async function deleteEntry(table: "wishes" | "rsvps", id: string, invitationId: string) {
  const { DB } = await getEnv();
  await DB.prepare(`DELETE FROM ${table} WHERE id = ? AND invitation_id = ?`)
    .bind(id, invitationId)
    .run();
}
