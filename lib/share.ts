import { hostNames, invitationTitle, type Category } from "./categories.ts";
import { dotDate, parts, WEEKDAYS } from "./date.ts";
import type { InvitationData } from "./types.ts";

/** Линкийг чатаар илгээхэд гарах карт: зураг, гарчиг, доорх мөр. Засварын хуудсанд ч яг үүнийг харуулна. */
export function shareCard(c: Category, d: InvitationData) {
  const day = d.date && `${dotDate(d.date)} ${WEEKDAYS[parts(d.date).weekday]}`;
  // Жишээ зураг дээрх танихгүй хүн зочдод очихгүй: өөрийнх нь зураг байхгүй бол хүнгүй зураг гарна.
  const own = [d.sharePhoto, d.coverPhoto, d.show.greeting ? d.greetingPhoto : "", ...(d.show.gallery ? d.gallery : [])].find((p) => p.startsWith("/photos/"));
  return {
    title: c.couple ? `${hostNames(c, d).join(" ♥ ")}` : invitationTitle(c, d),
    text: [[day, d.time].filter(Boolean).join(", "), d.venue.name.trim()].filter(Boolean).join(" · "),
    photo: own ?? `/share/${c.id}.jpg`,
    own: !!own,
  };
}

/** JPEG файлын эхнээс өргөн, өндрийг уншина. Хэмжээг нь хэлж өгвөл Facebook, Instagram анхны илгээлтээс л зургийг гаргана. */
export function jpegSize(b: Uint8Array): { width: number; height: number } | null {
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  for (let i = 2; i + 9 <= b.length && b[i] === 0xff;) {
    const marker = b[i + 1];
    const frame = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (frame) return { height: (b[i + 5] << 8) | b[i + 6], width: (b[i + 7] << 8) | b[i + 8] };
    i += 2 + ((b[i + 2] << 8) | b[i + 3]);
  }
  return null;
}
