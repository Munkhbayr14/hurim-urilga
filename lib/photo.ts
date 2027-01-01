/**
 * Оруулсан зураг бүр гурван хувьтай: эх нягтаршилтай нь (x.jpg) нүүр, томруулж үзэхэд,
 * жижиг нь (x-s.jpg) хуудасны дундах зурагт, хэвтээ нь (x-c.jpg) чатын картад. Урилгын мэдээлэлд зөвхөн эхнийх нь бичигдэнэ.
 */
export const smallPhoto = (path: string) => path.replace(/\.jpg$/, "-s.jpg");
export const cardPhoto = (path: string) => path.replace(/\.jpg$/, "-c.jpg");

/** Чатын картын зургийн хэмжээ. Messenger, Facebook өөр харьцаатай зургийг голоор нь тайрдаг. */
export const CARD = { width: 1200, height: 630 };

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

/** Exif доторх эргэлтийн тэмдэг. 1 = босоо, хэвтээгээрээ зөв байгаа. */
function turned(exif: Uint8Array): boolean {
  const v = new DataView(exif.buffer, exif.byteOffset, exif.byteLength);
  const little = v.getUint16(0) === 0x4949;
  const dir = v.getUint32(4, little);
  for (let n = v.getUint16(dir, little), i = dir + 2; n > 0; n--, i += 12)
    if (v.getUint16(i, little) === 0x0112) return v.getUint16(i + 8, little) !== 1;
  return false;
}

/**
 * Зургийн пикселийг огт хөндөлгүй, хавсаргасан мэдээллийг (хаана, хэзээ, ямар утсаар авсан) нь хасна.
 * null = JPEG биш, эсвэл зөвхөн Exif-ийн тэмдгээр эргэж харагддаг тул дахин зурах шаардлагатай.
 */
export function withoutDetails(b: Uint8Array): Uint8Array<ArrayBuffer>[] | null {
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  const keep = [b.slice(0, 2)];
  try {
    for (let i = 2; b[i] === 0xff;) {
      const marker = b[i + 1];
      if (marker === 0xda) return [...keep, b.slice(i)];
      const end = i + 2 + ((b[i + 2] << 8) | b[i + 3]);
      if (end > b.length) return null;
      const exif = marker === 0xe1 && b[i + 4] === 0x45 && b[i + 5] === 0x78;
      if (exif && turned(b.subarray(i + 10, end))) return null;
      // APP0 (JFIF), APP2 (өнгөний профайл), APP14 (өнгөний хувиргалт) зургийн өнгөнд хэрэгтэй.
      const app = marker >= 0xe0 && marker <= 0xef && ![0xe0, 0xe2, 0xee].includes(marker);
      if (!app && marker !== 0xfe) keep.push(b.slice(i, end));
      i = end;
    }
  } catch {
    // Эвдэрхий Exif: дахин зурахад цэвэрлэгдэнэ.
  }
  return null;
}
