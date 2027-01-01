import { api } from "@/lib/client";
import { isMp3, MAX_SONG_BYTES, SONG_MINUTES } from "@/lib/music";
import { withoutDetails } from "@/lib/photo";
import type { SongJob, SongReply } from "./song.worker";

/** Утасны 12 мегапикселийн зураг (4032×3024) нягтаршлаа огт алдахгүй. iPhone үүнээс том зургийг боловсруулж чаддаггүй. */
const FULL_SIDE = 4096;
const FULL_BYTES = 2_500_000;
/** Хуудасны дундах зураг 480px-ээс өргөн харагддаггүй: богино тал нь 1600px бол хамгийн нарийн дэлгэц дээр ч бүдгэрэхгүй. */
const SMALL_SIDE = 1600;
/** WhatsApp үүнээс том зургийг линкийн карт дээр гаргадаггүй. */
const SMALL_BYTES = 600_000;

/** Хэмжээнд нь багтах хамгийн өндөр чанараар JPEG болгоно. Сүүлчийнхээс доош буулгахгүй: нүдэнд мэдэгдэж эхэлнэ. */
async function draw(img: HTMLImageElement, scale: number, maxBytes: number, qualities: number[]): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  let blob: Blob | null = null;
  for (const quality of qualities) {
    blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
    if (!blob || blob.size <= maxBytes) break;
  }
  // iPhone том зургийн санах ойг өөрөө удаан суллдаг: олон зураг дараалан оруулахад дүүрнэ.
  canvas.width = canvas.height = 0;
  if (!blob) throw new Error("Зургийг боловсруулж чадсангүй. Өөр зураг сонгоно уу.");
  return blob;
}

/** Зургийн нягтаршлыг хэвээр үлдээж, зөвхөн файлын хэмжээг багасгаад жижиг хувьтай нь хамт илгээнэ. */
export async function uploadPhoto(token: string, file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => {
      throw new Error(`“${file.name}” файлыг нээж чадсангүй. JPG эсвэл PNG зураг сонгоно уу.`);
    });
    const long = Math.max(img.naturalWidth, img.naturalHeight);
    const short = Math.min(img.naturalWidth, img.naturalHeight);
    // Багтаж байгаа JPEG-ийг дахин шахахгүй: шахах бүрд чанар нь буурна.
    const same = long <= FULL_SIDE && file.size <= FULL_BYTES ? withoutDetails(new Uint8Array(await file.arrayBuffer())) : null;
    const full = same ? new Blob(same) : await draw(img, Math.min(1, FULL_SIDE / long), Math.min(FULL_BYTES, file.size), [0.9, 0.86, 0.82]);
    const small = await draw(img, Math.min(1, SMALL_SIDE / short, FULL_SIDE / long), SMALL_BYTES, [0.86, 0.82, 0.78, 0.74]);
    return (await api<{ path: string }>(`/api/invitations/${token}/photos?small=${small.size}`, "POST", new Blob([small, full]))).path;
  } finally {
    URL.revokeObjectURL(url);
  }
}

const RATE = 44_100;
/** Үүнээс том файлыг задлахад утасны санах ой хүрэхгүй байж болно. */
const MAX_SOURCE_BYTES = 40_000_000;
const MAX_SOURCE_MINUTES = 12;

/** Файлыг бүтнээр нь задлахаас өмнө уртыг нь мэднэ. Эвдэрсэн файл дээр хөтөч хариу өгөхгүй удаж болох тул хүлээлгэхгүй. null = мэдэгдэхгүй. */
function songSeconds(file: File): Promise<number | null> {
  const url = URL.createObjectURL(file);
  return new Promise<number | null>((done) => {
    const a = new Audio();
    a.preload = "metadata";
    a.onloadedmetadata = () => done(Number.isFinite(a.duration) ? a.duration : null);
    a.onerror = () => done(null);
    setTimeout(() => done(null), 6000);
    a.src = url;
  }).finally(() => URL.revokeObjectURL(url));
}

/** Том дууг утсан дээр нь 192 kbps MP3 болгож багасгана. 5 минутаас урт бол эхний 5 минутыг нь намсгаж төгсгөнө. */
async function shrinkSong(file: File, seconds: number | null, onProgress: (share: number) => void): Promise<Blob> {
  const unreadable = new Error(`“${file.name}” файлыг нээж чадсангүй. Өөр MP3 дуу сонгоно уу.`);
  if (file.size > MAX_SOURCE_BYTES || (seconds ?? 0) > MAX_SOURCE_MINUTES * 60) throw new Error(`Дуу хэт урт байна. ${MAX_SOURCE_MINUTES} минутаас богино дуу сонгоно уу.`);
  const limit = SONG_MINUTES * 60;
  const bytes = await file.arrayBuffer();
  const sound = await new OfflineAudioContext(2, 1, RATE).decodeAudioData(bytes).catch(() => { throw unreadable; });
  const channel = (n: number) => sound.getChannelData(n).slice(0, limit * RATE);
  const left = channel(0);
  const right = sound.numberOfChannels > 1 ? channel(1) : null;
  const worker = new Worker(new URL("./song.worker.ts", import.meta.url), { type: "module" });
  try {
    return await new Promise<Blob>((done, failed) => {
      worker.onmessage = ({ data }: MessageEvent<SongReply>) => ("mp3" in data ? done(data.mp3) : onProgress(data.progress));
      worker.onerror = () => failed(new Error("Дууг багасгаж чадсангүй. Дахин оролдоно уу."));
      worker.postMessage({ left, right, rate: RATE, fade: sound.duration > limit } satisfies SongJob, [left.buffer, ...(right ? [right.buffer] : [])]);
    });
  } finally {
    worker.terminate();
  }
}

export async function uploadSong(token: string, file: File, onProgress: (share: number) => void): Promise<string> {
  const seconds = await songSeconds(file);
  // Багтаж байгаа MP3-ыг огт хөндөхгүй: дахин шахах бүрд чанар нь буурна. Нэр нь .mp3 ч өөр төрлийн файл байж болно.
  const fits = seconds !== null && isMp3(new Uint8Array(await file.slice(0, 4).arrayBuffer())) && file.size <= MAX_SONG_BYTES && seconds <= SONG_MINUTES * 60;
  const song = fits ? file : await shrinkSong(file, seconds, onProgress);
  return (await api<{ path: string }>(`/api/invitations/${token}/song`, "POST", song)).path;
}

/** Жишээ зураг бол устгах зүйлгүй. */
export const removePhoto = (token: string, path: string) =>
  path.startsWith("/photos/")
    ? api(`/api/invitations/${token}/photos`, "DELETE", { path }).catch(() => {})
    : Promise.resolve();
