import { cleanUp } from "@/lib/cleanup";

/** Хугацаа нь дууссан урилгын мэдээллийг устгана. Цаг тутам worker.ts дуудна, гаднаас хандах боломжгүй. */
export async function POST() {
  return Response.json(await cleanUp());
}
