import type { InvitationData } from "./types.ts";

/**
 * Хадгалах дууны чанар, урт: 5 минут нь 7.2 МБ орчим. Багасгах ажил нь components/editor/upload.ts-д.
 * 192-оос бууруулж болохгүй: 96 дээр өндөр авиа нь тасарч, барчигнадаг байсан.
 */
export const SONG_KBPS = 192;
export const SONG_MINUTES = 5;
export const MAX_SONG_BYTES = 8_000_000;

/** Тоглох файлын хаяг. Хөгжимгүй бол хоосон. */
export const musicSrc = (d: Pick<InvitationData, "music" | "song">) => (d.music === "own" ? d.song : d.music && `/music/${d.music}.m4a`);

/** MP3 файл ID3 шошгоор эсвэл MPEG-ийн дууны хүрээгээр эхэлдэг. */
export const isMp3 = (b: Uint8Array) =>
  (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0 && (b[1] & 0x06) !== 0 && (b[1] & 0x18) !== 0x08);

/** "bytes=0-99", "bytes=100-", "bytes=-50". null = бүтнээр нь, "bad" = файлаас гадуур. iPhone дууг зөвхөн хэсэгчлэн авч чаддаг. */
export function byteRange(header: string | null, size: number): { offset: number; length: number } | "bad" | null {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header?.trim() ?? "");
  if (!m || (!m[1] && !m[2])) return null;
  const from = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
  const to = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  return from > to ? "bad" : { offset: from, length: to - from + 1 };
}
