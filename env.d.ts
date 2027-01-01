import type { D1Database, R2Bucket, RateLimit, WorkerVersionMetadata } from "@cloudflare/workers-types";

declare global {
  interface CloudflareEnv {
    DB: D1Database;
    PHOTOS: R2Bucket;
    WRITE_LIMIT?: RateLimit;
    BULK_LIMIT?: RateLimit;
    VERSION?: WorkerVersionMetadata;
    SITE_URL: string;
    QPAY_MODE: string;
    QPAY_BASE_URL: string;
    QPAY_CLIENT_ID?: string;
    QPAY_CLIENT_SECRET?: string;
    QPAY_INVOICE_CODE?: string;
  }
}
