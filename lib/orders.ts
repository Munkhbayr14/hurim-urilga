import { CATEGORIES } from "./categories";
import { getEnv, isLocal } from "./env";
import { orderCode, secretToken, shortId } from "./ids";
import { cancelInvoice, checkInvoice, createInvoice, type BankLink, type QPayConfig } from "./qpay";
import { starterData } from "./sample";
import { priceOf, TEMPLATES, type TemplateId } from "./templates";
import type { OrderDetails } from "./types";
import { setSlug } from "./slugs";
import { missingForPublish, sanitizeInvitation } from "./validate";

export type Order = {
  id: string;
  token: string;
  callback_key: string;
  /** Төлөх хүртэл хоосон */
  phone: string;
  template_id: TemplateId;
  amount: number;
  status: "pending" | "paid";
  /** Төлөх хүртэл хоосон */
  invoice_id: string;
  qr_text: string;
  bank_links: string;
  /** JSON, OrderDetails */
  details: string;
  last_check_at: number;
  created_at: number;
};

export class PaymentUnavailable extends Error {}

const CHECK_INTERVAL_MS = 15_000;

/** null = туршилтын горим. Тохиргоо дутуу бол алдаа шиднэ, хэзээ ч чимээгүй турших руу шилжихгүй. */
function paymentConfig(env: CloudflareEnv): QPayConfig | null {
  if (env.QPAY_MODE === "mock") {
    if (isLocal(env.SITE_URL)) return null;
    throw new PaymentUnavailable("QPAY_MODE=mock зөвхөн localhost дээр ажиллана");
  }
  const { QPAY_CLIENT_ID, QPAY_CLIENT_SECRET, QPAY_INVOICE_CODE } = env;
  if (!QPAY_CLIENT_ID || !QPAY_CLIENT_SECRET || !QPAY_INVOICE_CODE)
    throw new PaymentUnavailable("QPAY_CLIENT_ID, QPAY_CLIENT_SECRET, QPAY_INVOICE_CODE дутуу");
  return {
    baseUrl: env.QPAY_BASE_URL,
    clientId: QPAY_CLIENT_ID,
    clientSecret: QPAY_CLIENT_SECRET,
    invoiceCode: QPAY_INVOICE_CODE,
  };
}

export const isMockPayment = (env: CloudflareEnv) =>
  env.QPAY_MODE === "mock" && isLocal(env.SITE_URL);

/** Захиалга, ноорог урилгыг хамт үүсгэнэ. Утас, нэхэмжлэх нь төлөх үед (prepareInvoice) нэмэгдэнэ. */
export async function createOrder(templateId: TemplateId, details: OrderDetails): Promise<string> {
  const { DB } = await getEnv();
  const id = orderCode();
  const token = secretToken();
  const invId = shortId();
  const now = Date.now();
  await DB.batch([
    DB.prepare(
      `INSERT INTO orders (id, token, callback_key, phone, template_id, amount, invoice_id, qr_text, bank_links, details, created_at)
       VALUES (?, ?, ?, '', ?, ?, '', '', '[]', ?, ?)`,
    ).bind(id, token, secretToken(), templateId, priceOf(templateId), JSON.stringify(details), now),
    DB.prepare(
      `INSERT INTO invitations (id, order_id, slug, template_id, data, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).bind(invId, id, `urilga-${shortId().slice(0, 8)}`, templateId, JSON.stringify(starterData(templateId, details)), now, now),
  ]);
  // Хаягийг өөр хүн түрүүлж авсан бол түр хаяг нь үлдэнэ, засварын хуудаснаас дахин сонгоно.
  if (details.slug) await setSlug(invId, details.slug);
  return token;
}

/**
 * Утсыг хадгалж, нэхэмжлэхийг ганц удаа үүсгэнэ. Дахин дуудвал өмнөх нэхэмжлэх хүчинтэй үлдэнэ.
 * Дундуур нь өөр үнэтэй загвар сонгосон бол хуучныг хүчингүй болгож, шинээр гаргана.
 */
export async function prepareInvoice(order: Order, phone: string, price: number): Promise<void> {
  const env = await getEnv();
  await env.DB.prepare("UPDATE orders SET phone = ? WHERE id = ?").bind(phone, order.id).run();
  if (order.invoice_id && order.amount === price) return;
  const cfg = paymentConfig(env);
  if (order.invoice_id) {
    // Хуучин QR-аар аль хэдийн төлсөн байж болно. Тийм бол дахин төлүүлэхгүй.
    if (await verifyPayment(order)) return;
    if (cfg) await cancelInvoice(cfg, order.invoice_id);
    // Шинэ нь үүсээгүй ч цуцлагдсан QR хэрэглэгчид дахин харагдахгүй.
    await env.DB.prepare("UPDATE orders SET invoice_id = '', qr_text = '', bank_links = '[]' WHERE id = ? AND invoice_id = ? AND status = 'pending'").bind(order.id, order.invoice_id).run();
  }
  const number = `${order.id}-${Date.now().toString(36)}`;
  let invoice: { invoiceId: string; qrText: string; bankLinks: BankLink[] };
  if (cfg) {
    const callback = new URL("/api/qpay/callback", env.SITE_URL);
    callback.searchParams.set("order", order.id);
    callback.searchParams.set("key", order.callback_key);
    invoice = await createInvoice(cfg, { orderId: order.id, number, phone, amount: price, callbackUrl: callback.toString() });
  } else {
    invoice = { invoiceId: `mock-${number}`, qrText: `TURSHILT ${order.id}`, bankLinks: [] };
  }
  // Зэрэг ирсэн хоёр хүсэлтийн эхнийх нь л үлдэнэ: хэрэглэгчид харагдах QR, шалгах нэхэмжлэх үргэлж нэг.
  await env.DB.prepare("UPDATE orders SET invoice_id = ?, qr_text = ?, bank_links = ?, amount = ? WHERE id = ? AND invoice_id = '' AND status = 'pending'")
    .bind(invoice.invoiceId, invoice.qrText, JSON.stringify(invoice.bankLinks), price, order.id)
    .run();
}

export async function orderByToken(token: string): Promise<Order | null> {
  if (!/^[a-z0-9]{32}$/.test(token)) return null;
  const { DB } = await getEnv();
  return DB.prepare("SELECT * FROM orders WHERE token = ?").bind(token).first<Order>();
}

/** Захиалгын код болон утас хоёулаа таарвал засварын түлхүүрийг буцаана. */
export async function recoverToken(code: string, phone: string): Promise<string | null> {
  const { DB } = await getEnv();
  const row = await DB.prepare("SELECT token FROM orders WHERE id = ? AND phone = ?")
    .bind(code, phone)
    .first<{ token: string }>();
  return row?.token ?? null;
}

/** Төлөгдсөн болгож, урилгыг зочдод нээнэ. Мэдээлэл нь дутуу, эсвэл төлсөн нь загварынх нь үнэд хүрэхгүй бол нээхгүй, засах боломжтой хэвээр үлдээнэ. Олон удаа дуудахад аюулгүй. */
async function markPaid(order: Order, paymentId: string | null) {
  const { DB } = await getEnv();
  const inv = await DB.prepare("SELECT id, template_id, data FROM invitations WHERE order_id = ?")
    .bind(order.id)
    .first<{ id: string; template_id: TemplateId; data: string }>();
  const ready = inv && order.amount >= priceOf(inv.template_id) && !missingForPublish(sanitizeInvitation(JSON.parse(inv.data), inv.id), CATEGORIES[TEMPLATES[inv.template_id].category]).length;
  await DB.batch([
    ...(ready ? [DB.prepare("UPDATE invitations SET published = 1 WHERE order_id = ? AND template_id = ? AND EXISTS (SELECT 1 FROM orders WHERE id = order_id AND status = 'pending')").bind(order.id, inv.template_id)] : []),
    DB.prepare("UPDATE orders SET status = 'paid', paid_at = ?, payment_id = ? WHERE id = ? AND status = 'pending'").bind(Date.now(), paymentId, order.id),
  ]);
}

/** QPay-ээс асууж төлбөрийг баталгаажуулна. true = төлөгдсөн. */
async function verifyPayment(order: Order): Promise<boolean> {
  if (order.status === "paid") return true;
  if (!order.invoice_id) return false;
  const env = await getEnv();
  const cfg = paymentConfig(env);
  if (!cfg) return false; // турших горимд зөвхөн payMock төлнө
  const result = await checkInvoice(cfg, order.invoice_id, order.amount);
  if (result.paid) await markPaid(order, result.paymentId);
  return result.paid;
}

/** Энэ хугацаанд төлбөрийн хуудсаа нээсэн захиалгыг цаг тутам лавлана. Түүнээс хойш устгахын өмнө л дахин шалгана. */
const WAITING_MS = 2 * 86400_000;

/** QPay-ийн мэдэгдэл ирээгүй, захиалагч ч хуудсаа хаачихсан байж болно. Төлсөн бол урилгыг нь нээнэ. */
export async function settleWaiting(now = Date.now()): Promise<number> {
  const { DB } = await getEnv();
  const { results } = await DB.prepare("SELECT * FROM orders WHERE status = 'pending' AND invoice_id <> '' AND last_check_at > ? ORDER BY last_check_at DESC LIMIT 20")
    .bind(now - WAITING_MS)
    .all<Order>();
  let paid = 0;
  for (const order of results) {
    try {
      if (await verifyPayment(order)) paid++;
    } catch (e) {
      console.error("Төлбөр лавлаж чадсангүй:", order.id, e instanceof Error ? e.message : e);
    }
  }
  return paid;
}

/** Устгахын өмнө: төлөөгүйг нь QPay-ээс дахин лавлаж, QR-ыг нь хүчингүй болгоно. false = төлчихсөн байсан. */
export async function settleUnpaid(order: Order): Promise<boolean> {
  if (order.status === "paid") return false;
  if (!order.invoice_id) return true;
  if (await verifyPayment(order)) return false;
  const cfg = paymentConfig(await getEnv());
  if (cfg) await cancelInvoice(cfg, order.invoice_id);
  return true;
}

/** null = ийм захиалга байхгүй. */
export async function handleCallback(orderId: string, key: string): Promise<boolean | null> {
  const { DB } = await getEnv();
  const order = await DB.prepare("SELECT * FROM orders WHERE id = ? AND callback_key = ?")
    .bind(orderId, key)
    .first<Order>();
  return order ? verifyPayment(order) : null;
}

/** Хэрэглэгчийн товчоор шалгах. Захиалга бүрт 15 секундэд нэгээс олон хүсэлт QPay руу явахгүй. */
export async function checkByCustomer(order: Order): Promise<boolean> {
  if (order.status === "paid") return true;
  const { DB } = await getEnv();
  const now = Date.now();
  const claimed = await DB.prepare(
    "UPDATE orders SET last_check_at = ? WHERE id = ? AND last_check_at < ?",
  )
    .bind(now, order.id, now - CHECK_INTERVAL_MS)
    .run();
  return claimed.meta.changes === 1 ? verifyPayment(order) : false;
}

export async function payMock(order: Order): Promise<boolean> {
  if (!order.invoice_id || !isMockPayment(await getEnv())) return false;
  await markPaid(order, "mock");
  return true;
}
