import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { cancelInvoice, checkInvoice, createInvoice, QPayError, type QPayConfig } from "../lib/qpay.ts";

type Call = { url: string; auth: string; body: unknown };
let calls: Call[] = [];
let n = 0;
let cfg: QPayConfig;

/** QPay-ийн баримтад заасан хариуг дуурайна. */
function serve(handler: (path: string, call: Call) => Response) {
  calls = [];
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    const call = {
      url: String(url),
      auth: new Headers(init.headers).get("authorization") ?? "",
      body: init.body ? JSON.parse(String(init.body)) : null,
    };
    calls.push(call);
    return handler(new URL(url).pathname, call);
  }) as typeof fetch;
}
const token = (value = "t1", ttl = 86400) =>
  Response.json({ access_token: value, expires_in: Math.floor(Date.now() / 1000) + ttl });
const rows = (...r: object[]) => Response.json({ count: r.length, rows: r });

beforeEach(() => {
  cfg = { baseUrl: "https://qpay.test", clientId: `c${n++}`, clientSecret: "s", invoiceCode: "TEST_INVOICE" };
});

test("нэхэмжлэхийн талбарууд, token дахин ашиглалт", async () => {
  serve((path) =>
    path === "/v2/auth/token" ? token() : Response.json({ invoice_id: "inv", qr_text: "qr", urls: [{ name: "Khan", link: "khanbank://q" }] }),
  );
  const input = { orderId: "HUABCDEFGH", number: "HUABCDEFGH-1", phone: "99112233", amount: 39000, callbackUrl: "https://x.test/cb" };
  const invoice = await createInvoice(cfg, input);
  await createInvoice(cfg, input);
  assert.equal(invoice.invoiceId, "inv");
  assert.equal(invoice.bankLinks[0].link, "khanbank://q");
  assert.equal(calls.filter((c) => c.url.endsWith("/auth/token")).length, 1);
  assert.equal(calls[0].auth, `Basic ${btoa(`${cfg.clientId}:s`)}`);
  assert.equal(calls[1].auth, "Bearer t1");
  assert.deepEqual(calls[1].body, {
    invoice_code: "TEST_INVOICE",
    sender_invoice_no: "HUABCDEFGH-1",
    invoice_receiver_code: "99112233",
    invoice_description: "Hurimiin urilga HUABCDEFGH",
    amount: 39000,
    callback_url: "https://x.test/cb",
  });
});

test("бүтэн төлсөн үед л төлөгдсөн гэж үзнэ", async () => {
  let answer = () => rows();
  serve((path) => (path === "/v2/auth/token" ? token() : answer()));
  const check = () => checkInvoice(cfg, "inv", 39000);
  assert.equal((await check()).paid, false);
  answer = () => rows({ payment_id: "1", payment_status: "NEW", payment_amount: "39000.00" });
  assert.equal((await check()).paid, false);
  answer = () => rows({ payment_id: "1", payment_status: "REFUNDED", payment_amount: "39000.00" });
  assert.equal((await check()).paid, false);
  answer = () => rows({ payment_id: "1", payment_status: "PAID", payment_amount: "100.00" });
  assert.equal((await check()).paid, false);
  answer = () => rows({ payment_id: "77", payment_status: "PAID", payment_amount: "39000.00" });
  assert.deepEqual(await check(), { paid: true, paymentId: "77" });
  answer = () => Response.json({ message: "PAYMENT_NOTFOUND" }, { status: 422 });
  assert.equal((await check()).paid, false);
});

test("401 үед token-ыг нэг л удаа шинэчилнэ", async () => {
  let issued = 0;
  serve((path, c) =>
    path === "/v2/auth/token" ? token(`t${++issued}`) : c.auth === "Bearer t2" ? rows() : new Response("", { status: 401 }),
  );
  assert.equal((await checkInvoice(cfg, "inv", 1)).paid, false);
  assert.equal(issued, 2);

  cfg.clientId += "x";
  issued = 0;
  serve((path) => (path === "/v2/auth/token" ? token(`z${++issued}`) : new Response("", { status: 403 })));
  await assert.rejects(checkInvoice(cfg, "inv", 1), QPayError);
  assert.equal(issued, 2);
});

test("хугацаа нь дуусах дөхсөн token-ыг ашиглахгүй", async () => {
  serve((path) => (path === "/v2/auth/token" ? token("t", 30) : rows()));
  await checkInvoice(cfg, "inv", 1);
  await checkInvoice(cfg, "inv", 1);
  assert.equal(calls.filter((c) => c.url.endsWith("/auth/token")).length, 2);
});

test("загвар солиход хуучин нэхэмжлэхийг цуцална", async () => {
  let status = 200;
  let method = "";
  serve((path) => (path === "/v2/auth/token" ? token() : Response.json({}, { status })));
  const inner = globalThis.fetch;
  globalThis.fetch = ((url: string, init: RequestInit) => { method = init.method!; return inner(url, init); }) as typeof fetch;
  await cancelInvoice(cfg, "inv-1");
  assert.equal(method, "DELETE");
  assert.equal(calls.at(-1)!.url, "https://qpay.test/v2/invoice/inv-1");
  status = 400; // аль хэдийн төлөгдсөн байж болно: шинэ нэхэмжлэх гаргахгүй зогсоно
  await assert.rejects(cancelInvoice(cfg, "inv-1"), QPayError);
  // Өмнөх оролдлого дундаа тасарсан бол хэрэглэгч гацахгүй.
  serve((path) => (path === "/v2/auth/token" ? token() : Response.json({ error: "INVOICE_ALREADY_CANCELED" }, { status: 400 })));
  await cancelInvoice(cfg, "inv-1");
});
