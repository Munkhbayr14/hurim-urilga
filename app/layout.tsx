import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/config";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${SITE_NAME}: хурим, төрсөн өдөр, шинэ жил, даахь үргээх ёслолын цахим урилга`, template: `%s | ${SITE_NAME}` },
  description:
    "Загвараа сонгоод зураг, огноо, байршлаа оруулна. Таалагдвал QPay-ээр төлөөд зочдодоо линкээр илгээнэ.",
  // iPhone-ийн Safari утас, дансны дугаарыг өөрөө холбоос болгож хуудсыг эвддэг.
  formatDetection: { telephone: false, date: false, address: false, email: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
