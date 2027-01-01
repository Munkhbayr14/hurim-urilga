import { api } from "@/lib/client";
import { isMp3, MAX_SONG_BYTES, SONG_MINUTES } from "@/lib/music";
import { CARD, withoutDetails } from "@/lib/photo";
import type { SongJob, SongReply } from "./song.worker";

/** Утасны 12 мегапикселийн зураг (4032×3024) нягтаршлаа огт алдахгүй. iPhone үүнээс том зургийг боловсруулж чаддаггүй. */
const FULL_SIDE = 4096;
const FULL_BYTES = 2_500_000;
/** Хуудасны дундах зураг 480px-ээс өргөн харагддаггүй: богино тал нь 1600px бол хамгийн нарийн дэлгэц дээр ч бүдгэрэхгүй. */
const SMALL_SIDE = 1600;
const SMALL_BYTES = 600_000;
/** WhatsApp 600 KB-аас том зургийг линкийн карт дээр гаргадаггүй. */
const CARD_BYTES = 300_000;

function blank(width: number, height: number): CanvasRenderingContext2D {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, width, height);
  return ctx;
}

/** Хэмжээнд нь багтах хамгийн өндөр чанараар JPEG болгоно. Сүүлчийнхээс доош буулгахгүй: нүдэнд мэдэгдэж эхэлнэ. */
async function jpeg({ canvas }: CanvasRenderingContext2D, maxBytes: number, qualities: number[]): Promise<Blob> {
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

function draw(img: HTMLImageElement, scale: number, maxBytes: number, qualities: number[]): Promise<Blob> {
  const ctx = blank(Math.round(img.naturalWidth * scale), Math.round(img.naturalHeight * scale));
  ctx.drawImage(img, 0, 0, ctx.canvas.width, ctx.canvas.height);
  return jpeg(ctx, maxBytes, qualities);
}

/** Чатын карт: зураг толгой, хөлгүй бүтнээрээ багтаж, үлдсэн зайд захынх нь өнгө зөөлөн үргэлжилнэ. */
function drawCard(img: HTMLImageElement): Promise<Blob> {
  const { width: W, height: H } = CARD;
  const [iw, ih] = [img.naturalWidth, img.naturalHeight];
  const scale = Math.min(W / iw, H / ih);
  const [w, h] = [Math.round(iw * scale), Math.round(ih * scale)];
  const [x, y] = [Math.round((W - w) / 2), Math.round((H - h) / 2)];
  const upright = x > 0;
  const ctx = blank(W, H);
  for (const end of [0, 1]) {
    // Захын нарийн зурвасыг хэдхэн цэг болтол жижигрүүлээд сунгана: өнгө нь үлдэж, дүрс нь арилна.
    const [sw, sh] = upright ? [iw * 0.03, ih] : [iw, ih * 0.03];
    const few = blank(upright ? 1 : 12, upright ? 8 : 1);
    few.drawImage(img, end * (iw - sw), end * (ih - sh), sw, sh, 0, 0, few.canvas.width, few.canvas.height);
    const soft = blank(upright ? 1 : 120, upright ? 80 : 1);
    soft.drawImage(few.canvas, 0, 0, soft.canvas.width, soft.canvas.height);
    if (upright) ctx.drawImage(soft.canvas, end * (W / 2), 0, W / 2, H);
    else ctx.drawImage(soft.canvas, 0, end * (H / 2), W, H / 2);
  }
  // Зургийн зах хурц зураасаар тасрахгүй, дэвсгэртээ уусна.
  const photo = document.createElement("canvas").getContext("2d")!;
  [photo.canvas.width, photo.canvas.height] = [w, h];
  photo.imageSmoothingQuality = "high";
  photo.drawImage(img, 0, 0, w, h);
  if (x > 0 || y > 0) {
    const edge = photo.createLinearGradient(0, 0, upright ? w : 0, upright ? 0 : h);
    const fade = 40 / (upright ? w : h);
    for (const [at, alpha] of [[0, 0], [fade, 1], [1 - fade, 1], [1, 0]] as const) edge.addColorStop(at, `rgb(0 0 0 / ${alpha})`);
    photo.globalCompositeOperation = "destination-in";
    photo.fillStyle = edge;
    photo.fillRect(0, 0, w, h);
  }
  ctx.drawImage(photo.canvas, x, y);
  photo.canvas.width = photo.canvas.height = 0;
  return jpeg(ctx, CARD_BYTES, [0.88, 0.82, 0.76]);
}

/** Зургийн нягтаршлыг хэвээр үлдээж, зөвхөн файлын хэмжээг багасгаад жижиг, чатын хувьтай нь хамт илгээнэ. */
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
    const card = await drawCard(img);
    return (await api<{ path: string }>(`/api/invitations/${token}/photos?small=${small.size}&card=${card.size}`, "POST", new Blob([small, card, full]))).path;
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
