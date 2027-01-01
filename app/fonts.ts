import { Advent_Pro, Bad_Script, Caveat, Comfortaa, Cormorant, Forum, Kurale, Nunito, Pacifico, Pangolin, Playfair, Raleway, Shantell_Sans } from "next/font/google";

// Ө, Ү үсэг cyrillic-ext-д байдаг. Шинэ фонт нэмэхдээ эдгээр үсэг байгаа эсэх, “ү” нь “у”-гаас ялгарч байгааг
// заавал шалгана: Great Vibes, Marck Script, Comforter-т байхгүй, Playpen Sans-д ялгарахгүй.
// Нээлтийн гар бичмэл тусдаа: scripts/handwriting.py.
// Үндсэн бичвэр: дугуй, нимгэн. Нарийн жингээр (globals.css) хэрэглэнэ.
const text = Nunito({ subsets: ["latin", "cyrillic", "cyrillic-ext"], variable: "--font-text" });
// Гарчиг, нэр, том тоо: гараар бичсэн мэт жижигхэн, зөөлөн.
const cute = Shantell_Sans({ subsets: ["latin", "cyrillic", "cyrillic-ext"], variable: "--font-shantell-sans" });

// Хэрэгтэй үедээ л татагдана: нүүрний гар бичмэл, захидал.
const script = Bad_Script({ weight: "400", preload: false, adjustFontFallback: false, variable: "--font-script" });
const caveat = Caveat({ preload: false, variable: "--font-caveat" });

// Захиалагч өөрөө сонгох фонтууд (lib/fonts.ts). Сонгосон үед л татагдана.
const comfortaa = Comfortaa({ preload: false, adjustFontFallback: false, variable: "--font-comfortaa" });
const pangolin = Pangolin({ weight: "400", preload: false, adjustFontFallback: false, variable: "--font-pangolin" });
const pacifico = Pacifico({ weight: "400", preload: false, adjustFontFallback: false, variable: "--font-pacifico" });
const kurale = Kurale({ weight: "400", preload: false, adjustFontFallback: false, variable: "--font-kurale" });
const cormorant = Cormorant({ preload: false, adjustFontFallback: false, variable: "--font-cormorant" });
const playfair = Playfair({ preload: false, adjustFontFallback: false, variable: "--font-playfair" });
const forum = Forum({ weight: "400", preload: false, adjustFontFallback: false, variable: "--font-forum" });
const raleway = Raleway({ preload: false, adjustFontFallback: false, variable: "--font-raleway" });
const advent = Advent_Pro({ preload: false, adjustFontFallback: false, variable: "--font-advent" });

export const fontVariables = [text, cute, script, caveat, comfortaa, pangolin, pacifico, kurale, cormorant, playfair, forum, raleway, advent].map((f) => f.variable).join(" ");
