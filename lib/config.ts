/** Сайтын нэр, үнэ, холбоо барих мэдээллийг зөвхөн эндээс өөрчилнө. */
export const SITE_NAME = "Онлайн Урилга";

/** Сайтын хуудсуудыг чатаар илгээхэд гарах зургийн хаяг. wrangler.jsonc-ийн SITE_URL-тэй ижил байна. */
export const SITE_ORIGIN = "https://hurim.cople.app";

/** Нэг урилгын үнэ, төгрөгөөр. ТҮР 100₮: жинхэнэ төлбөр шалгаж байна. Дараа нь 39_000 болгоно. */
export const PRICE_MNT = 100;
/** Онцгой загвартай урилгын үнэ. Аль загвар онцгой болохыг lib/templates.ts-д special гэж тэмдэглэнэ. ТҮР 100₮: дараа нь 49_000 болгоно. */
export const SPECIAL_PRICE_MNT = 100;

/** Хоосон бол сайт дээр харагдахгүй. */
export const SUPPORT = {
  phone: "",
  email: "",
  instagram: "",
};

export const MAX_GALLERY = 30;

export const formatMnt = (amount: number) =>
  `${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}₮`;
