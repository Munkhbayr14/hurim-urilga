import type { Metadata } from "next";
import { HelpBubble } from "@/components/site/Chrome";
import { TextPicker } from "@/components/site/TextPicker";

export const metadata: Metadata = { title: "Урилгын үг", description: "Хурим, төрсөн өдөр, шинэ жил, даахь үргээх ёслолын урилгад бичих бэлэн үгс." };

export default function TextsPage() {
  return (
    <div className="bg-milk">
      <div className="wide pt-[34px] pb-20">
        <h1 className="text-[22px]">Урилгын бэлэн үгс</h1>
        <p className="mt-3.5 mb-5 text-[14.5px] text-soft">Таалагдсан үгээ сонгоод, урилга дээр хэрхэн харагдахыг үзээрэй.</p>
        <TextPicker />
      </div>
      <HelpBubble />
    </div>
  );
}
