const MAP: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "i", к: "k", л: "l",
  м: "m", н: "n", о: "o", ө: "u", п: "p", р: "r", с: "s", т: "t", у: "u", ү: "u", ф: "f", х: "kh", ц: "ts",
  ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "y", ь: "i", э: "e", ю: "yu", я: "ya",
};

/** Нэрийг латинаар: "Мөнхжин" → "Munkhjin". Латин бичсэн бол хэвээр үлдэнэ. */
export function toLatin(name: string): string {
  const s = Array.from(name.trim().toLowerCase(), (c, i) => (i === 0 && c === "е" ? "ye" : (MAP[c] ?? c))).join("");
  return s.replace(/(^|[\s-])(\p{L})/gu, (_, gap, c) => gap + c.toUpperCase());
}
