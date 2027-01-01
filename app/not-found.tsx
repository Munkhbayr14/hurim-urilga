import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap grid min-h-svh max-w-[620px] content-center gap-5 py-16">
      <h1 className="text-3xl">Хуудас олдсонгүй</h1>
      <p className="text-lg text-soft">Линк буруу эсвэл урилга хараахан нээгдээгүй байна. Урилга илгээсэн хүнээс лавлана уу.</p>
      <p><Link href="/" className="btn">Нүүр хуудас руу очих</Link></p>
    </main>
  );
}
