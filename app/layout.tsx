import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/config";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${SITE_NAME}: хурим, төрсөн өдөр, шинэ жил, даахь үргээх ёслолын цахим урилга`, template: `%s | ${SITE_NAME}` },
  description:
    "Загвараа сонгоод зураг, огноо, байршлаа оруулна. Таалагдвал QPay-ээр төлөөд зочдодоо линкээр илгээнэ.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
