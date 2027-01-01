export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/** Хөтчөөс API дуудах. Алдааг хэрэглэгчид харуулах монгол мессежтэйгээр шиднэ. */
export async function api<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: body === undefined || body instanceof Blob ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : body instanceof Blob ? body : JSON.stringify(body),
    });
  } catch {
    throw new Error("Интернэт холболтоо шалгаад дахин оролдоно уу.");
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(json.error ?? "Алдаа гарлаа. Дахин оролдоно уу.", res.status);
  return json as T;
}

export const errorText = (e: unknown) => (e instanceof Error ? e.message : "Алдаа гарлаа.");

/** Файлыг төхөөрөмж рүү нь татна. */
export function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
