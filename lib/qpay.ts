/**
 * QPay Merchant V2. Баримт: https://developer.qpay.mn/mn/docs/merchant?version=2.0.0
 * payment/check-ийг тогтмол давтаж дуудахыг QPay хориглодог. Зөвхөн callback ирэхэд,
 * эсвэл хэрэглэгч өөрөө "Төлбөр шалгах" дарахад дуудна (lib/orders.ts-д хязгаарлана).
 */
export type QPayConfig = {
  baseUrl: string;
  clientId: string;
  clientSecret: string;
  invoiceCode: string;
};

export type BankLink = { name: string; description: string; logo: string; link: string };
type Invoice = { invoiceId: string; qrText: string; bankLinks: BankLink[] };
type PaymentResult = { paid: boolean; paymentId: string | null };

export class QPayError extends Error {}

type Token = { value: string; expiresAt: number };
const tokens = new Map<string, Token>();

async function fetchToken(cfg: QPayConfig): Promise<string> {
  const res = await fetch(`${cfg.baseUrl}/v2/auth/token`, {
    method: "POST",
    headers: { Authorization: `Basic ${btoa(`${cfg.clientId}:${cfg.clientSecret}`)}` },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new QPayError(`auth ${res.status}`);
  const body = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!body.access_token) throw new QPayError("auth: access_token алга");
  // expires_in нь үлдсэн секунд биш, Unix timestamp.
  tokens.set(cfg.clientId, {
    value: body.access_token,
    expiresAt: Number(body.expires_in ?? 0) * 1000,
  });
  return body.access_token;
}

async function call(cfg: QPayConfig, path: string, body: unknown, method = "POST"): Promise<Response> {
  const send = (token: string) =>
    fetch(`${cfg.baseUrl}${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      ...(body !== undefined && { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(15_000),
    });

  const cached = tokens.get(cfg.clientId);
  const token =
    cached && cached.expiresAt > Date.now() + 60_000 ? cached.value : await fetchToken(cfg);
  const res = await send(token);
  if (res.status !== 401 && res.status !== 403) return res;
  // Token хугацаанаасаа өмнө хүчингүй болж болно: шинээр аваад нэг л удаа давтана.
  tokens.delete(cfg.clientId);
  return send(await fetchToken(cfg));
}

export async function createInvoice(
  cfg: QPayConfig,
  input: { orderId: string; /** QPay дээр давхцаж болохгүй */ number: string; phone: string; amount: number; callbackUrl: string },
): Promise<Invoice> {
  const res = await call(cfg, "/v2/invoice", {
    invoice_code: cfg.invoiceCode,
    sender_invoice_no: input.number,
    invoice_receiver_code: input.phone,
    invoice_description: `Hurimiin urilga ${input.orderId}`,
    amount: input.amount,
    callback_url: input.callbackUrl,
  });
  if (!res.ok) throw new QPayError(`invoice ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const body = (await res.json()) as {
    invoice_id?: string;
    qr_text?: string;
    urls?: Partial<BankLink>[];
  };
  if (!body.invoice_id || !body.qr_text) throw new QPayError("invoice: хариу дутуу");
  return {
    invoiceId: body.invoice_id,
    qrText: body.qr_text,
    bankLinks: (body.urls ?? []).map((u) => ({
      name: u.name ?? "",
      description: u.description ?? "",
      logo: u.logo ?? "",
      link: u.link ?? "",
    })),
  };
}

/** Төлөгдөөгүй нэхэмжлэхийг хүчингүй болгоно. Хуучин QR-аар буруу үнэ төлөхөөс сэргийлнэ. Аль хэдийн цуцлагдсан бол хийх зүйлгүй. */
export async function cancelInvoice(cfg: QPayConfig, invoiceId: string): Promise<void> {
  const res = await call(cfg, `/v2/invoice/${encodeURIComponent(invoiceId)}`, undefined, "DELETE");
  if (res.ok) return;
  const answer = await res.text();
  if (!/INVOICE_(ALREADY_)?CANCELL?ED|INVOICE_NOT_?FOUND/i.test(answer)) throw new QPayError(`cancel ${res.status}: ${answer.slice(0, 300)}`);
}

export async function checkInvoice(
  cfg: QPayConfig,
  invoiceId: string,
  amount: number,
): Promise<PaymentResult> {
  const res = await call(cfg, "/v2/payment/check", {
    object_type: "INVOICE",
    object_id: invoiceId,
    offset: { page_number: 1, page_limit: 100 },
  });
  if (res.status === 422) return { paid: false, paymentId: null }; // PAYMENT_NOTFOUND
  if (!res.ok) throw new QPayError(`check ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const body = (await res.json()) as {
    rows?: { payment_id?: string; payment_status?: string; payment_amount?: string | number }[];
  };
  const paidRows = (body.rows ?? []).filter((r) => r.payment_status === "PAID");
  const total = paidRows.reduce((sum, r) => sum + Number(r.payment_amount ?? 0), 0);
  return { paid: total >= amount, paymentId: paidRows[0]?.payment_id ?? null };
}
