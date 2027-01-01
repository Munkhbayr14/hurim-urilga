import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isTemplateId, TEMPLATE_IDS } from "@/lib/templates";
import { OrderForm } from "./OrderForm";

export const dynamicParams = false;
export const generateStaticParams = () => TEMPLATE_IDS.map((id) => ({ id }));
export const metadata: Metadata = { title: "Захиалга", robots: { index: false } };

export default async function OrderPage({ params }: PageProps<"/order/[id]">) {
  const { id } = await params;
  if (!isTemplateId(id)) notFound();
  return (
    <Suspense>
      <OrderForm template={id} />
    </Suspense>
  );
}
