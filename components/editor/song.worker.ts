import { Mp3Encoder } from "@breezystack/lamejs";
import { SONG_KBPS } from "@/lib/music";

/** Задалсан дууг MP3 болгож шахна. Утасны дэлгэц гацахгүйн тулд тусдаа урсгалд ажиллана. */
export type SongJob = { left: Float32Array; right: Float32Array | null; rate: number; /** Төгсгөлийг нь намсгах эсэх */ fade: boolean };
export type SongReply = { progress: number } | { mp3: Blob };

const BLOCK = 1152;
const FADE_SECONDS = 4;
/** Шахахад дууны оргил бага зэрэг өсдөг. Зай үлдээхгүй бол чанга хэсэгтээ шажигнана. */
const PEAK = 0.92;

self.onmessage = ({ data: { left, right, rate, fade } }: MessageEvent<SongJob>) => {
  const encoder = new Mp3Encoder(right ? 2 : 1, rate, SONG_KBPS);
  const out: BlobPart[] = [];
  const total = left.length;
  const fadeFrom = fade ? total - FADE_SECONDS * rate : total;
  let loudest = PEAK;
  for (const side of right ? [left, right] : [left]) for (const x of side) if (Math.abs(x) > loudest) loudest = Math.abs(x);
  const volume = PEAK / loudest;
  const block = (from: Float32Array, at: number) => {
    const pcm = new Int16Array(Math.min(BLOCK, total - at));
    for (let i = 0; i < pcm.length; i++) {
      const n = at + i;
      const gain = n > fadeFrom ? (volume * (total - n)) / (total - fadeFrom) : volume;
      pcm[i] = Math.round(from[n] * gain * 32767);
    }
    return pcm;
  };
  for (let at = 0, n = 0; at < total; at += BLOCK, n++) {
    out.push(new Uint8Array(right ? encoder.encodeBuffer(block(left, at), block(right, at)) : encoder.encodeBuffer(block(left, at))));
    if (n % 200 === 0) self.postMessage({ progress: at / total } satisfies SongReply);
  }
  out.push(new Uint8Array(encoder.flush()));
  self.postMessage({ mp3: new Blob(out, { type: "audio/mpeg" }) } satisfies SongReply);
};
