import type { Metadata } from "next";
import { EndBar, HelpBubble } from "@/components/site/Chrome";
import { IdeaForm } from "@/components/site/IdeaForm";
import { NewsList } from "@/components/site/NewsList";

export const metadata: Metadata = { title: "Шинэ мэдээ", description: "Онлайн Урилгад нэмэгдсэн шинэ боломжууд." };

export default function NewsPage() {
  return (
    <div className="bg-milk">
      <div className="wide pt-[34px] pb-20">
        <h1 className="text-[22px]">Шинэ мэдээ</h1>
        <p className="mt-3.5 text-[14.5px] text-soft">Сайтад нэмэгдсэн боломж, өөрчлөлтүүдийг эндээс үзээрэй.</p>
        <div className="mt-11 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_344px]">
          <NewsList />
          <aside id="sanal" className="card scroll-mt-28 bg-blush px-7 pt-[31px] pb-8 lg:sticky lg:top-[136px]">
            <h2 className="text-[17px] leading-[27px] font-medium">Юу нэмбэл зүгээр вэ?<br />Саналаа бичээрэй.</h2>
            <p className="mt-2.5 mb-6 text-[12.5px] leading-5 text-[#6f625e]">Урилгаа хийж байхдаа төрсөн санаа,<br />асуултаа чөлөөтэй бичээрэй.</p>
            <IdeaForm />
          </aside>
        </div>
        <EndBar title="Урилгаа хийж байна уу?" text="Асуух зүйлээ зааврын хуудаснаас хайгаарай." href="/guide" label="Заавар үзэх" />
      </div>
      <HelpBubble />
    </div>
  );
}
