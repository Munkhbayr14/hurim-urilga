import type { D1Database, R2Bucket, RateLimit } from "@cloudflare/workers-types";

declare global {
  interface CloudflareEnv {
    DB: D1Database;
    PHOTOS: R2Bucket;
    WRITE_LIMIT?: RateLimit;
    PHOTO_LIMIT?: RateLimit;
    SITE_URL: string;
    QPAY_MODE: string;
    QPAY_BASE_URL: string;
    QPAY_CLIENT_ID?: string;
    QPAY_CLIENT_SECRET?: string;
    QPAY_INVOICE_CODE?: string;
  }
}
