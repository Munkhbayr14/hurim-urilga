import { cleanUp } from "@/lib/cleanup";
import { settleWaiting } from "@/lib/orders";

/** Мэдэгдэл нь ирээгүй төлбөрийг нөхөж бүртгээд, хугацаа нь дууссан урилгын мэдээллийг устгана. Цаг тутам worker.ts дуудна, гаднаас хандах боломжгүй. */
export async function POST() {
  const paid = await settleWaiting();
  return Response.json({ paid, ...(await cleanUp()) });
}
