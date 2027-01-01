import Link from "next/link";
import type { CSSProperties } from "react";
import { SITE_NAME } from "@/lib/config";
import type { Drawing } from "@/lib/handwriting";
import { TEMPLATES, type TemplateId } from "@/lib/templates";
import { Handwriting } from "./Handwriting";
import { invitationColors } from "./Invitation";
import s from "./invitation.module.css";
import { Mark } from "./marks";

export const THANKS = "Баярлалаа";

/** Хугацаа нь дууссан урилгын оронд гарах талархлын үг. Оруулсан мэдээлэл нь устсан тул нэргүй, загварынхаа өнгөөр (lib/cleanup.ts). */
export function Farewell({ templateId, drawing }: { templateId: TemplateId; drawing: Drawing | null }) {
  return (
    <article className={`${s.root} ${s.bye}`} style={{ ...invitationColors(templateId, { tone: "", font: "" }), "--end": `${drawing?.end ?? 0}s` } as CSSProperties}>
      <div className={s.byeText}>
        <Mark id={TEMPLATES[templateId].inside.mark} className={s.mark} />
        <h1 aria-label={THANKS}>{drawing ? <Handwriting drawing={drawing} id="pen-bye" /> : THANKS}</h1>
        <p>Баярт өдрийг маань хамт тэмдэглэсэн та бүхэндээ чин сэтгэлээсээ баярлалаа.</p>
      </div>
      <p className={s.maker}><Link href="/" prefetch={false}>{SITE_NAME}</Link></p>
    </article>
  );
}
