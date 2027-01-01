import { api } from "@/lib/client";

const MAX_SIDE = 1800;

/** Утасны том зургийг 1800px хүртэл багасгаж JPEG болгоод илгээнэ. */
export async function uploadPhoto(token: string, file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => {
      throw new Error(`“${file.name}” файлыг нээж чадсангүй. JPG эсвэл PNG зураг сонгоно уу.`);
    });
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.85));
    if (!blob) throw new Error("Зургийг боловсруулж чадсангүй. Өөр зураг сонгоно уу.");
    return (await api<{ path: string }>(`/api/invitations/${token}/photos`, "POST", blob)).path;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Жишээ зураг бол устгах зүйлгүй. */
export const removePhoto = (token: string, path: string) =>
  path.startsWith("/photos/")
    ? api(`/api/invitations/${token}/photos`, "DELETE", { path }).catch(() => {})
    : Promise.resolve();
