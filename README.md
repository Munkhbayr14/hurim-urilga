# Онлайн Урилга

Хурим, төрсөн өдөр, шинэ жил, даахь үргээх ёслолын онлайн урилгын үйлчилгээ. Next.js 16, Cloudflare Workers (OpenNext), D1, R2, QPay.

Хэрэглэгчийн зам: загвар сонгох (хүсвэл нэр, огноо, урилгын хаяг бичих) → нууц линкээр засаж, хаягаа сонгох (`/edit/<түлхүүр>`) → QPay-ээр төлөх → урилга түгжигдэж, линк нээгдэнэ → зочдод илгээж, хариуг нь харах (`/my/<түлхүүр>`). Баяр хойшилбол тэр хуудаснаас өдөр, цаг, газраа 2 удаа өөрчилнө (`lib/move.ts`).
Төлсний дараа засвар байхгүй: сервер `published = 1` урилгын өөрчлөлтийг хүлээж авахгүй. Дутуу мэдээлэлтэй урилгаар төлбөр авахгүй. Төлөөгүй ноорог зочдод нээгдэхгүй, сонгосон хаягаа сүүлийн засвараас хойш 3 хоног эзэмшинэ (`lib/slugs.ts`).
Нэвтрэлт байхгүй.

## Компьютер дээрээ ажиллуулах

```bash
npm install
cp .dev.vars.example .dev.vars   # байхгүй бол
npm run dev                      # http://localhost:3000
```

`QPAY_MODE=mock` үед төлбөрийн хуудсанд "Туршилтаар төлөх" товч гарна. Энэ горим зөвхөн localhost дээр ажиллана.

| Команд | Үүрэг |
| --- | --- |
| `npm test` | Шалгалт, QPay логикийн тест |
| `npm run typecheck`, `npm run lint` | Кодын шалгалт |
| `npm run preview` | Workers орчинд локалаар ажиллуулах |
| `npm run deploy` | Cloudflare руу гаргах |

## Интернэтэд гаргах

1. `npx wrangler login`
2. `npx wrangler d1 create hurim-urilga`, гарсан `database_id`-г `wrangler.jsonc`-д бичнэ.
3. `npx wrangler r2 bucket create hurim-urilga-photos`
4. `wrangler.jsonc`-ийн `SITE_URL`-д өөрийн домэйнийг бичнэ. QPay энэ хаяг руу төлбөрийн мэдэгдэл илгээнэ.
5. QPay-ээс авсан мэдээллийг нууцаар оруулна:
   ```bash
   npx wrangler secret put QPAY_CLIENT_ID
   npx wrangler secret put QPAY_CLIENT_SECRET
   npx wrangler secret put QPAY_INVOICE_CODE
   ```
6. `npm run db:remote`, дараа нь `npm run deploy`

GitHub-аас автоматаар гаргах бол Cloudflare-ийн тохиргоонд Build command: `npm run build`, Deploy command: `npx wrangler deploy` гэж бичнэ. 1-5-р алхам, `npm run db:remote` хоёрыг түүнээс өмнө нэг удаа хийсэн байх ёстой.

QPay-ийн sandbox-оор турших бол `.dev.vars`-д `QPAY_MODE=live`, `QPAY_BASE_URL=https://merchant-sandbox.qpay.mn` болон sandbox-ын түлхүүрүүдээ бичнэ. Callback ирэхийн тулд `SITE_URL` интернэтээс хандаж болох хаяг байх ёстой.

## Юуг хаанаас өөрчлөх вэ

- Нэр, үнэ, холбоо барих: `lib/config.ts`
- Урилгын төрөл, төрөл бүрийн үг: `lib/categories.ts`
- Загварын жагсаалт: `lib/templates.ts`; өнгө: `lib/tones.ts`; нүүрний зохиомж: `components/invitation/covers.tsx`; их бие: `components/invitation/Invitation.tsx`
- Хөгжим: `public/music` (нийтийн эзэмшлийн бичлэгүүд, эх сурвалж нь `credits.json`-д)
- Жишээ мэдээлэл, бэлэн үг: `lib/sample.ts`
- Заавар, түгээмэл асуулт: `lib/faq.ts`; мэдээ: `lib/news.ts` (зургууд нь `public/news`)
- Google Maps линкнээс байршил олох: `lib/map.ts`, богино линкийг задлах нь `app/api/map`
- Мэдээллийн сангийн бүтэц: `migrations/`

## Ирсэн санал, асуултыг унших

Мэдээний хуудасны маягтаар ирсэн бичлэгүүд `messages` хүснэгтэд хадгалагдана:

```bash
npx wrangler d1 execute hurim-urilga --remote --command "SELECT datetime(created_at/1000, 'unixepoch', '+8 hours') AS ognoo, body FROM messages ORDER BY created_at DESC LIMIT 50"
```

## Анхаарах зүйл

- Баяраас 7 хоногийн дараа (`CLOSE_DAYS`, `lib/date.ts`) урилга хаагдаж, зураг, дуу, үг, зочдын хариу, утас бүрмөсөн устна. Цаг тутам ажиллана (`lib/cleanup.ts`, `wrangler.jsonc`-ийн `triggers`). Сэргээх боломжгүй.
- `worker.ts` нь зочдын урилгын хуудсыг 60 секунд, зураг, дууг нэг хоног Cloudflare дээр хадгална. Зочны шинэ ерөөл бусдад 1 минут хүртэл хоцорч харагдаж болно. `/edit`, `/pay`, `/my` хэзээ ч хадгалагдахгүй.
- Зураг гурван хувиар хадгалагдана (`lib/photo.ts`): эх нягтаршилтай нь (4096px хүртэл) нүүр, томруулж үзэхэд, жижиг нь (богино тал 1600px) хуудасны дунд, хэвтээ нь (1200×630, зураг бүтнээрээ багтсан) чатын картад.
- Төлбөрийг зөвхөн `payment/check`-ээр баталгаажуулна. QPay үүнийг тогтмол давтаж дуудахыг хориглодог тул callback ирэхэд, эсвэл хэрэглэгч товч дарахад л дуудна (`lib/orders.ts`).
- Хэвлэх QR нь урилгын линкийг (`/i/<хаяг>`) шууд агуулна. Домэйноо солих бол хуучин домэйнийг шинэ рүү нь чиглүүлсэн хэвээр үлдээнэ.
- `/edit`, `/my` линк бол нууц үгтэй адил. Захиалгын код, утсаар сэргээнэ.
- Шинэ фонт нэмэхдээ Ө, Ү үсэгтэй эсэхийг шалгана (`app/fonts.ts`). Захиалагчийн сонгох фонтыг `lib/fonts.ts`-д бас бүртгэнэ.
- Жишээ зургууд CC0, Unsplash License, Pexels License-тэй (арилжаанд үнэгүй). Зураг бүрийн эх сурвалж `public/samples/credits.json`-д бий. Тэнд “Зөвшөөрөл баталгаажаагүй” гэсэн зургуудыг нийтлэхээс өмнө эзнээс нь зөвшөөрөл авах эсвэл солих ёстой.
