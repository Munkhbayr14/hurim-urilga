/** Энэ хөтөч дээр хийсэн урилгууд, ноорог ч орно. Засварын линкээ алдсан хүн кодгүйгээр буцаж орно. */
export type Recent = { token: string; code: string };
const KEY = "hurim-orders";

export function readRecent(): Recent[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v)
      ? v.filter((x) => /^[a-z0-9]{32}$/.test(x?.token) && /^HU[A-Z0-9]{8}$/.test(x?.code)).slice(0, 5)
      : [];
  } catch {
    return [];
  }
}

function save(items: Recent[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* хувийн горимд хадгалахгүй байж болно */
  }
}

export const addRecent = (item: Recent) =>
  save([item, ...readRecent().filter((x) => x.token !== item.token)].slice(0, 5));

export function removeRecent(token: string): Recent[] {
  const left = readRecent().filter((x) => x.token !== token);
  save(left);
  return left;
}

const SLUG_KEY = "urilga-slug";

/** Нүүр хуудсанд бичсэн хаягийг захиалгын маягт хүртэл авч явна. */
export function rememberSlug(slug: string) {
  try {
    sessionStorage.setItem(SLUG_KEY, slug);
  } catch {
    /* хадгалахгүй бол маягт дээр дахин бичнэ */
  }
}

export function recallSlug(): string {
  try {
    return sessionStorage.getItem(SLUG_KEY) ?? "";
  } catch {
    return "";
  }
}

export type Chosen = { category: string; text: string };
const TEXT_KEY = "urilga-text";

/** Урилгын үг хуудаснаас сонгосон үгийг ижил төрлийн захиалга хүртэл авч явна. */
export function rememberText(chosen: Chosen | null) {
  try {
    if (chosen) sessionStorage.setItem(TEXT_KEY, JSON.stringify(chosen));
    else sessionStorage.removeItem(TEXT_KEY);
  } catch {
    /* хадгалахгүй бол засварын хуудсан дээр дахин сонгоно */
  }
}

export function recallText(category: string): string {
  try {
    const v = JSON.parse(sessionStorage.getItem(TEXT_KEY) ?? "null") as Partial<Chosen> | null;
    return v?.category === category && typeof v.text === "string" ? v.text : "";
  } catch {
    return "";
  }
}
