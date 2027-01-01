import type { InvitationData } from "./types.ts";

type Venue = InvitationData["venue"];

/** "47.8991,107.0215" эсвэл Google дээрх газрын дугаар "cid:5474…". Өөр юуг ч iframe-ийн хаягт оруулахгүй. */
export const isPin = (v: unknown): v is string => typeof v === "string" && /^(-?\d{1,2}(\.\d+)?,-?\d{1,3}(\.\d+)?|cid:\d{4,20})$/.test(v);

const NUMBER = "(-?\\d{1,3}(?:\\.\\d+)?)";
const PAIR = new RegExp(`^\\s*${NUMBER}\\s*,\\s*${NUMBER}\\s*$`);
const pin = (lat: string, lng: string) => (Math.abs(Number(lat)) <= 90 && Math.abs(Number(lng)) <= 180 ? `${Number(lat)},${Number(lng)}` : "");

/** Хуулсан бичвэрээс линкийг нь ялгана: утасны апп нэртэй нь хамт, “Embed” нь iframe кодтой хуулдаг. */
export const linkIn = (text: string) => /https?:\/\/[^\s"'<>]+/.exec(text)?.[0] ?? text;

/** Google Maps-ийн бүтэн линк дэх газрын нэр, яг байршил. Богино линкийг эхлээд app/api/map задална. */
export function placeOf(link: string): { pin: string; name: string } {
  let url: URL;
  let path: string;
  try {
    url = new URL(link);
    path = decodeURIComponent(url.pathname.replace(/\+/g, " "));
  } catch {
    return { pin: "", name: "" };
  }
  const data = `${path} ${url.searchParams.get("pb") ?? ""}`;
  const title = /\/maps\/(?:place|search)\/([^/@]+)/.exec(path)?.[1].trim() ?? "";
  const asked = ["q", "query", "destination", "daddr", "ll"].map((k) => url.searchParams.get(k) ?? "");
  const found = (re: RegExp) => [...data.matchAll(re)].at(-1);

  // Зураг дээрх хадаас. "@47.9,106.9" нь зөвхөн дэлгэцийн төв тул газрын линк дээр түүнд итгэхгүй.
  const exact = found(new RegExp(`!3d${NUMBER}!4d${NUMBER}`, "g"));
  const typed = [title, path.split("/").filter((x) => PAIR.test(x)).at(-1) ?? "", ...asked].map((x) => PAIR.exec(x)).find(Boolean);
  const route = found(new RegExp(`!1d${NUMBER}!2d${NUMBER}`, "g"));
  const id = found(/!1s0x[0-9a-f]+:0x([0-9a-f]{1,16})/g);
  const dropped = /!1s0x0:/.test(data);
  const centre = title ? null : new RegExp(`/@${NUMBER},${NUMBER}`).exec(path);
  return {
    pin:
      (exact && pin(exact[1], exact[2])) ||
      (typed && pin(typed[1], typed[2])) ||
      (path.includes("/dir/") && route && pin(route[2], route[1])) ||
      (id && !dropped && `cid:${BigInt(`0x${id[1]}`)}`) ||
      (centre && pin(centre[1], centre[2])) ||
      "",
    // Координат, “VXX2+2M7” мэт код нэр биш.
    name: PAIR.test(title) || /[°"]|^\w{4,}\+\w{2,}/.test(title) ? "" : title.split(",")[0].trim(),
  };
}

/** Урилга дээр шууд харагдах газрын зураг. Яг байршил нь мэдэгдэхгүй бол нэр, хаягаар хайна. */
export function mapEmbed(v: Venue): string {
  const where: Record<string, string> = v.pin.startsWith("cid:") ? { cid: v.pin.slice(4) } : { q: v.pin || placeText(v) };
  return `https://www.google.com/maps?${new URLSearchParams({ ...where, z: "16", hl: "mn", output: "embed" })}`;
}

/** “Зам заалгах” товчны линк. */
export const mapLink = (v: Pick<Venue, "name" | "address" | "mapUrl">) => v.mapUrl || `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: placeText(v) })}`;

const placeText = (v: Pick<Venue, "name" | "address">) => [v.name, v.address].filter((x) => x.trim()).join(", ");
