const pick = (alphabet: string, length: number) => {
  // 32 тэмдэгттэй цагаан толгойд 256 үлдэгдэлгүй хуваагдах тул хазайлтгүй.
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
};

const UPPER = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // 32, андуурагдах 0/O/1/I байхгүй
const LOWER = "abcdefghijkmnpqrstuvwxyz23456789"; // 32

/** Хэрэглэгч уншиж хэлж болох захиалгын код. */
export const orderCode = () => `HU${pick(UPPER, 8)}`;
/** 160 бит нууц түлхүүр. */
export const secretToken = () => pick(LOWER, 32);
export const shortId = () => pick(LOWER, 12);
