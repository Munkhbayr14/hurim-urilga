import { hostNames, invitationTitle, type Category } from "./categories.ts";
import { dotDate, parts, WEEKDAYS } from "./date.ts";
import { smallPhoto } from "./photo.ts";
import type { InvitationData } from "./types.ts";

/** Линкийг чатаар илгээхэд гарах карт: зураг, гарчиг, доорх мөр. Засварын хуудсанд ч яг үүнийг харуулна. */
export function shareCard(c: Category, d: InvitationData) {
  const day = d.date && `${dotDate(d.date)} ${WEEKDAYS[parts(d.date).weekday]}`;
  // Жишээ зураг дээрх танихгүй хүн зочдод очихгүй: өөрийнх нь зураг байхгүй бол хүнгүй зураг гарна.
  const own = [d.sharePhoto, d.coverPhoto, d.show.greeting ? d.greetingPhoto : "", ...(d.show.gallery ? d.gallery : [])].find((p) => p.startsWith("/photos/"));
  return {
    title: c.couple ? `${hostNames(c, d).join(" ♥ ")}` : invitationTitle(c, d),
    text: [[day, d.time].filter(Boolean).join(", "), d.venue.name.trim()].filter(Boolean).join(" · "),
    photo: own ? smallPhoto(own) : `/share/${c.id}.jpg`,
    own: !!own,
  };
}
