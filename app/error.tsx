"use client";

export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  return (
    <main className="wrap grid min-h-svh max-w-[620px] content-center gap-5 py-16">
      <h1 className="text-3xl">Хуудас нээгдсэнгүй</h1>
      <p className="text-lg text-soft">Түр зуурын алдаа гарлаа. Таны мэдээлэл хадгалагдсан хэвээр байгаа.</p>
      <p><button type="button" className="btn" onClick={() => retry()}>Дахин оролдох</button></p>
    </main>
  );
}
