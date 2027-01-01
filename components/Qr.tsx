"use client";

import QRCode from "qrcode";

export type QrShape = "heart" | "square";
export const QR_SHAPES: Record<QrShape, string> = { heart: "Зүрхэн QR", square: "Энгийн QR" };

type Drawing = { d: string; viewBox: string; box: [number, number, number, number]; turn: number };

function draw(text: string, shape: QrShape): Drawing {
  const heart = shape === "heart";
  const { modules } = QRCode.create(text, { errorCorrectionLevel: heart ? "Q" : "M" });
  const n = modules.size;
  let d = "";
  const dot = (x: number, y: number) => { d += `M${x} ${y}h1v1h-1z`; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (modules.get(y, x)) dot(x, y);
  if (!heart) return { d, turn: 0, box: [-4, -4, n + 8, n + 8], viewBox: `-4 -4 ${n + 8} ${n + 8}` };

  // Код өөрөө 45° эргэсэн дөрвөлжин. Дээд хоёр талд нь чимэглэлийн цэгтэй хагас дугуй залгана.
  // Нэг эгнээг хоосон үлдээснээр камер кодын ирмэгийг таньна.
  const r = n / 2;
  let seed = n;
  const coin = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648 < 0.5;
  for (let a = -Math.ceil(r); a < -1; a++)
    for (let b = 0; b < n; b++) {
      if (Math.hypot(b + 0.5 - r, a + 0.5) > r) continue;
      if (coin()) dot(b, a);
      if (coin()) dot(a, b);
    }
  const pad = 3;
  const w = n * (Math.SQRT1_2 + 1) + pad * 2;
  const top = r * (Math.SQRT1_2 - 1) - (w - n * (Math.SQRT2 + 0.5 - Math.SQRT1_2 / 2)) / 2;
  const box: Drawing["box"] = [-w / 2, top, w, w];
  return { d, turn: 45, box, viewBox: box.map((v) => v.toFixed(3)).join(" ") };
}

export const qrSvg = (text: string, shape: QrShape = "square") => {
  const { d, viewBox, box: [x, y, w, h], turn } = draw(text, shape);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="${viewBox}"${turn ? "" : ' shape-rendering="crispEdges"'}><path fill="#fff" d="M${x} ${y}h${w}v${h}h${-w}z"/><path transform="rotate(${turn})" d="${d}"/></svg>`;
};

export function Qr({ text, label, className, shape = "square", clear = false }: { text: string; label: string; className?: string; shape?: QrShape; /** Цагаан дэвсгэргүй */ clear?: boolean }) {
  const { d, viewBox, box: [x, y, w, h], turn } = draw(text, shape);
  return (
    <svg viewBox={viewBox} shapeRendering={turn ? undefined : "crispEdges"} role="img" aria-label={label} className={className}>
      {!clear && <path fill="#fff" d={`M${x} ${y}h${w}v${h}h${-w}z`} />}
      <path d={d} transform={`rotate(${turn})`} />
    </svg>
  );
}
