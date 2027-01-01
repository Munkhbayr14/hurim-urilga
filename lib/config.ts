/** Сайтын нэр, үнэ, холбоо барих мэдээллийг зөвхөн эндээс өөрчилнө. */
export const SITE_NAME = "Онлайн Урилга";

/** Нэг урилгын үнэ, төгрөгөөр. */
export const PRICE_MNT = 49_000;

/** Хоосон бол сайт дээр харагдахгүй. */
export const SUPPORT = {
  phone: "",
  email: "",
  instagram: "",
};

export const MAX_GALLERY = 30;

export const formatMnt = (amount: number) =>
  `${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}₮`;
