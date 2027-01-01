import type { Metadata } from "next";
import { EndBar, HelpBubble } from "@/components/site/Chrome";
import { HelpCenter } from "@/components/site/HelpCenter";

export const metadata: Metadata = { title: "Заавар", description: "Урилга хийх, төлөх, илгээх заавар, түгээмэл асуултын хариулт." };

export default function GuidePage() {
  return (
    <div className="bg-milk">
      <div className="wide pt-[34px] pb-20">
        <h1 className="text-[22px]">Заавар</h1>
        <p className="mt-3.5 mb-4 text-[14.5px] text-soft">Асуултаа хайж үзэх эсвэл доорх жагсаалтаас сонгоорой.</p>
        <HelpCenter />
        <EndBar title="Хариултаа олсонгүй юу?" text="Асуултаа бидэнд бичээрэй. Хариу авах бол утасны дугаараа хамт үлдээнэ үү." href="/news#sanal" label="Асуулт үлдээх" />
      </div>
      <HelpBubble />
    </div>
  );
}
