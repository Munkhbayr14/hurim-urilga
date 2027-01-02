import type { Metadata } from "next";
import { Screen } from "@/components/Screen";
import { SITE_NAME, SITE_ORIGIN } from "@/lib/config";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: { default: `${SITE_NAME}: хурим, төрсөн өдөр, шинэ жил, даахь үргээх ёслолын цахим урилга`, template: `%s | ${SITE_NAME}` },
  description:
    "Загвараа сонгоод зураг, огноо, байршлаа оруулна. Таалагдвал QPay-ээр төлөөд зочдодоо линкээр илгээнэ.",
  // Гарчиг, тайлбар нь хуудас бүрийнхээрээ өөрөө нөхөгдөнө.
  openGraph: { type: "website", siteName: SITE_NAME, locale: "mn_MN", images: [{ url: "/share/wedding.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image" },
  // iPhone-ийн Safari утас, дансны дугаарыг өөрөө холбоос болгож хуудсыг эвддэг.
  formatDetection: { telephone: false, date: false, address: false, email: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className={fontVariables}>
      <body>
        <Screen />
        {children}
      </body>
    </html>
  );
}
