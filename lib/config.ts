/** Сайтын нэр, үнэ, холбоо барих мэдээллийг зөвхөн эндээс өөрчилнө. */
export const SITE_NAME = "Онлайн Урилга";

/** Сайтын хуудсуудыг чатаар илгээхэд гарах зургийн хаяг. wrangler.jsonc-ийн SITE_URL-тэй ижил байна. */
export const SITE_ORIGIN = "https://online-urilga.cople.app";

/** Нэг урилгын үнэ, төгрөгөөр. */
export const PRICE_MNT = 39_000;
/** Онцгой загвартай урилгын үнэ. Аль загвар онцгой болохыг lib/templates.ts-д special гэж тэмдэглэнэ. */
export const SPECIAL_PRICE_MNT = 49_000;

/** Хоосон бол сайт дээр харагдахгүй. */
export const SUPPORT = {
  phone: "",
  email: "",
  instagram: "",
};

export const MAX_GALLERY = 30;

export const formatMnt = (amount: number) =>
  `${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}₮`;
