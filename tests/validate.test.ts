import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { closingDate, daysLeft, isClosed, monthGrid, startsAt } from "../lib/date.ts";
import { guestsCsv } from "../lib/csv.ts";
import { icsEvent } from "../lib/ics.ts";
import { FONT_IDS, fontVars } from "../lib/fonts.ts";
import { insideOf } from "../lib/inside.ts";
import { CATEGORIES, CATEGORY_LIST, categoryByPath, invitationTitle } from "../lib/categories.ts";
import { TONE_IDS, TONES } from "../lib/tones.ts";
import { starterData } from "../lib/sample.ts";
import { blankSections } from "../lib/sections.ts";
import { linkIn, mapEmbed, mapLink, placeOf } from "../lib/map.ts";
import { byteRange, isMp3, musicSrc } from "../lib/music.ts";
import { jpegSize, smallPhoto, withoutDetails } from "../lib/photo.ts";
import { shareCard } from "../lib/share.ts";
import { PRICE_MNT, SPECIAL_PRICE_MNT } from "../lib/config.ts";
import { toLatin } from "../lib/latin.ts";
import { orderCode, secretToken } from "../lib/ids.ts";
import {
  isDate, isTime, missingForPublish, normalizePhone, normalizeSlug, orderDetails, photoPath, safeLink, safeMapUrl, sanitizeInvitation,
} from "../lib/validate.ts";
import { isTemplateId, priceOf, TEMPLATE_LIST, TEMPLATES, templatesOf } from "../lib/templates.ts";

test("утасны дугаар", () => {
  assert.equal(normalizePhone("9911 2233"), "99112233");
  assert.equal(normalizePhone("+976 8811-2233"), "88112233");
  assert.equal(normalizePhone("97612345"), "97612345"); // 976-аар эхэлсэн жирийн дугаар
  for (const bad of ["1234567", "12345678", "991122334", "", null, 99112233]) assert.equal(normalizePhone(bad), null);
});

test("урилгын хаяг", () => {
  assert.equal(normalizeSlug(" Bat-Nomin "), "bat-nomin");
  for (const bad of ["ab", "-abc", "abc-", "a--b", "бат", "a/b", "admin", "x".repeat(41)]) assert.equal(normalizeSlug(bad), null);
});

test("огноо, цаг", () => {
  assert.ok(isDate("2028-02-29"));
  for (const bad of ["2027-02-29", "2027-13-01", "2027-1-1", ""]) assert.ok(!isDate(bad));
  assert.ok(isTime("23:59") && !isTime("24:00") && !isTime("9:00"));
  assert.equal(new Date(startsAt("2027-06-19", "15:00")).toISOString(), "2027-06-19T07:00:00.000Z");
  const grid = monthGrid("2027-06-19"); // 2027.06.01 мягмар
  assert.deepEqual(grid.slice(0, 2), [null, 1]);
  assert.equal(grid.at(-1), 30);
});

test("зөвхөн өөрийн болон жишээ зураг", () => {
  assert.equal(photoPath("/photos/abc123/x1.jpg", "abc123"), "/photos/abc123/x1.jpg");
  assert.equal(photoPath("/samples/kiss-bw.webp", "abc123"), "/samples/kiss-bw.webp");
  for (const bad of ["/photos/other/x1.jpg", "https://evil.test/a.jpg", "/samples/../secret.webp", "/photos/abc123/../x.jpg", 5])
    assert.equal(photoPath(bad, "abc123"), "");
});

test("газрын зургийн линк", () => {
  assert.equal(safeMapUrl("https://maps.app.goo.gl/abc"), "https://maps.app.goo.gl/abc");
  assert.equal(safeMapUrl("www.google.mn/maps/place/x"), "https://www.google.mn/maps/place/x");
  for (const bad of ["javascript:alert(1)", "http://maps.google.com/x", "https://google.com.evil.test/", "abc"]) assert.equal(safeMapUrl(bad), "");
});

test("гажиг өгөгдлийг тогтсон хэлбэрт оруулна", () => {
  const empty = sanitizeInvitation({ groom: 5, gallery: "x", program: [null, { time: "99:99", title: "a".repeat(200) }], show: { rsvp: "yes" }, extra: 1 }, "id");
  assert.equal(empty.groom.name, "");
  assert.deepEqual(empty.gallery, []);
  assert.equal(empty.program[1].time, "");
  assert.equal(empty.program[1].title.length, 80);
  assert.equal(empty.show.rsvp, false);
  assert.ok(!("extra" in empty));
  assert.equal(missingForPublish(empty).length, 5);
  assert.equal(sanitizeInvitation({ greeting: "а\r\nб\u0007" }, "id").greeting, "а\nб");
});

test("түлхүүрүүд", () => {
  assert.match(orderCode(), /^HU[A-Z2-9]{8}$/);
  assert.match(secretToken(), /^[a-z0-9]{32}$/);
  assert.equal(new Set(Array.from({ length: 1000 }, secretToken)).size, 1000);
});

test("латин нэр", () => {
  assert.equal(toLatin("Мөнхжин"), "Munkhjin");
  assert.equal(toLatin(" марал-эрдэнэ "), "Maral-Erdene");
  assert.equal(toLatin("Есүхэй"), "Yesukhei");
});

test("шинэ талбарууд: танихгүй утгыг авахгүй", () => {
  const d = sanitizeInvitation({
    tone: "red; background:url(x)", effect: "constructor", music: "../secret",
    timeline: [{ title: "Анх", photo: "https://evil.test/a.jpg" }], bride: { photo: "/photos/id/a1.jpg" }, endingPhoto: "/photos/other/a1.jpg",
  }, "id");
  assert.deepEqual([d.tone, d.effect, d.music], ["", "none", ""]);
  assert.deepEqual(d.timeline, [{ date: "", title: "Анх", text: "", photo: "" }]);
  assert.equal(d.bride.photo, "/photos/id/a1.jpg");
  assert.equal(d.endingPhoto, "");
  const ok = sanitizeInvitation({ tone: "pink", effect: "snow", music: "nocturne" }, "id");
  assert.deepEqual([ok.tone, ok.effect, ok.music], ["pink", "snow", "nocturne"]);
});

test("захиалгын нэр, огноо", () => {
  assert.deepEqual(orderDetails({ groom: " Бат ", bride: "Номин", date: "2027-06-19", tone: "pink", slug: " Bat-Nomin ", x: 1 }), { groom: "Бат", bride: "Номин", date: "2027-06-19", tone: "pink", font: "", slug: "bat-nomin", greeting: "" });
  for (const bad of [undefined, "x", {}, { groom: 5, date: "2027-02-30", tone: "red", slug: "../x" }])
    assert.deepEqual(orderDetails(bad), { groom: "", bride: "", date: "", tone: "", font: "", slug: "", greeting: "" });
  assert.equal(orderDetails({ greeting: "  Мөр\nхоёр " }).greeting, "Мөр\nхоёр");
  assert.equal(orderDetails({ greeting: "а".repeat(2000) }).greeting.length, 1200);
});

test("хүлээн авалт, нэмэлт линк", () => {
  assert.equal(safeLink(" https://youtu.be/abc?t=1 "), "https://youtu.be/abc?t=1");
  assert.equal(safeLink("www.youtube.com/watch?v=1"), "https://www.youtube.com/watch?v=1");
  for (const bad of ["javascript:alert(1)", "http://a.mn", "data:text/html,x", "https://bank.mn@evil.test/", "abc", "", 5]) assert.equal(safeLink(bad), "");
  const old = sanitizeInvitation({ greeting: "Хуучин урилга" }, "id"); // шинэ талбаргүй хадгалсан
  assert.deepEqual(old.reception, { date: "", time: "", venue: "", address: "", text: "", photo: "" });
  assert.deepEqual(old.links, []);
  assert.equal(sanitizeInvitation({ links: Array(9).fill({ title: "x", url: "https://a.mn" }) }, "id").links.length, 4);
});

test("арга хэмжээний төрөл бүр", () => {
  assert.equal(new Set(CATEGORY_LIST.map((c) => c.path)).size, 4);
  assert.equal(categoryByPath("daahi")?.id, "hair");
  assert.equal(categoryByPath("constructor"), undefined);
  for (const c of CATEGORY_LIST) assert.ok(templatesOf(c.id).length >= 4, c.id);
  assert.equal(TEMPLATE_LIST.length, CATEGORY_LIST.reduce((n, c) => n + templatesOf(c.id).length, 0));
  assert.ok(isTemplateId("zuleg") && !isTemplateId("toString") && !isTemplateId(5));
  const d = sanitizeInvitation({ groom: { name: "Мишээл" } }, "id");
  assert.equal(invitationTitle(CATEGORIES.birthday, d), "Мишээл: төрсөн өдрийн урилга");
  assert.equal(invitationTitle(CATEGORIES.wedding, d), "Мишээл, Сүйт бүсгүй нарын хуримын урилга");
  // Ганц эзэнтэй урилгад хоёр дахь нэр шаардахгүй.
  assert.equal(missingForPublish(d, CATEGORIES.wedding).length, 4);
  assert.equal(missingForPublish(d, CATEGORIES.hair).length, 3);
});

test("дотор талын хэлбэр: загварынх эсвэл захиалагчийн сонголт", () => {
  const d = sanitizeInvitation({ inside: { mark: "rings", family: "constructor", gallery: 5 }, reception: { photo: "/photos/other/a1.jpg" } }, "id");
  assert.deepEqual(d.inside, { mark: "rings", family: "", gallery: "" });
  assert.equal(d.reception.photo, "");
  assert.deepEqual(insideOf(TEMPLATES.zuleg.inside, d.inside), { mark: "rings", family: "center", gallery: "grid" });
  // Хуучин урилгад сонголтгүй тул загварынхаараа гарна.
  assert.deepEqual(insideOf(TEMPLATES.tal.inside, sanitizeInvitation({}, "id").inside), TEMPLATES.tal.inside);
  // Хуримын загвар бүрийн дотор тал өөр.
  const looks = templatesOf("wedding").map((t) => [t.tone, t.inside.mark, t.inside.family, t.inside.gallery].join());
  assert.equal(new Set(looks).size, looks.length);
});

test("үлдсэн хоног Улаанбаатарын өдрөөр", () => {
  assert.equal(daysLeft("2027-06-19", Date.parse("2027-06-18T15:59:00Z")), 1);
  assert.equal(daysLeft("2027-06-19", Date.parse("2027-06-18T16:01:00Z")), 0);
  assert.equal(daysLeft("2027-06-19", Date.parse("2027-06-20T01:00:00Z")), -1);
});

test("хуанлийн файл", () => {
  const e = { id: "a1", title: "Бат, Номин нарын хуримын урилга; " + "урт ".repeat(20), date: "2027-06-19", time: "15:00", place: "Ордон, 2 давхар", url: "https://x.mn/i/bat" };
  const ics = icsEvent(e);
  assert.match(ics, /DTSTART:20270619T070000Z\r\nDTEND:20270619T100000Z/);
  assert.match(ics, /LOCATION:Ордон\\, 2 давхар/);
  for (const line of ics.split("\r\n")) assert.ok(new TextEncoder().encode(line).length <= 75);
  assert.match(icsEvent({ ...e, date: "2027-12-31", time: "" }), /DTSTART;VALUE=DATE:20271231\r\nDTEND;VALUE=DATE:20280101/);
});

test("үсгийн фонт", () => {
  assert.equal(sanitizeInvitation({ font: "kurale" }, "id").font, "kurale");
  for (const bad of ["Arial", "toString", 1, undefined]) assert.equal(sanitizeInvitation({ font: bad }, "id").font, "");
  assert.equal(orderDetails({ font: "caveat" }).font, "caveat");
  assert.deepEqual(fontVars(""), {});
  assert.equal(fontVars("kurale")["--slant"], "normal");
  assert.equal(fontVars("soft")["--body"], "var(--font-text)");
  for (const id of FONT_IDS) assert.ok(fontVars(id)["--head"]);
  assert.ok(!("--body" in fontVars("caveat")) && "--body" in fontVars("kurale"));
});

test("урилгын өнгө зөөлөн, бичиг нь уншигдана", () => {
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const light = (h: string) => {
    const [r, g, b] = rgb(h).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const contrast = (a: string, b: string) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
  for (const id of TONE_IDS) {
    const t = TONES[id];
    // Хурц өнгө: суваг хоорондын зөрүү их. Хамгийн тод нь ч 0.34-өөс доош.
    for (const c of [t.wash, t.button, t.deep, t.main, t.end]) assert.ok(Math.max(...rgb(c)) - Math.min(...rgb(c)) < 0.34, `${id} ${c}`);
    assert.ok(contrast(t.deep, t.t57) >= 4.5 && contrast(t.end, "#ffffff") >= 4.5 && contrast(t.button, "#ffffff") >= 3.8, id);
  }
  assert.equal(new Set(TONE_IDS.map((id) => TONES[id].name)).size, TONE_IDS.length);
});

test("өмнөх урилгад нуух тохиргоо байхгүй ч урилгын үг, мэдээлэл харагдсан хэвээр", () => {
  const old = sanitizeInvitation({ show: { calendar: true } }, "x").show;
  assert.ok(old.greeting && old.note && old.calendar);
  assert.ok(!old.gallery && !old.gifts);
  const off = sanitizeInvitation({ show: { greeting: false, note: false } }, "x").show;
  assert.ok(!off.greeting && !off.note);
});

test("товч загвар хэсгүүдийг нууж эхэлнэ, зочдын хариу үлдэнэ", () => {
  const show = starterData("yargui", orderDetails({})).show;
  assert.ok(!show.timeline && !show.letter && !show.reception);
  assert.ok(show.rsvp && show.about && show.gallery && show.map);
  assert.ok(starterData("terelj", orderDetails({})).show.timeline);
});

test("онцгой загвар л өөр үнэтэй", () => {
  assert.equal(priceOf("yargui"), SPECIAL_PRICE_MNT);
  for (const x of TEMPLATE_LIST) if (!x.special) assert.equal(priceOf(x.id), PRICE_MNT, x.id);
});

test("бөглөөгүй хэсэг", () => {
  const d = starterData("terelj", orderDetails({}));
  const blank = blankSections(d, true);
  for (const id of ["calendar", "map", "gallery"] as const) assert.ok(blank.has(id), id);
  for (const id of ["greeting", "rsvp", "wishes"] as const) assert.ok(!blank.has(id), id);
  const full = blankSections({ ...d, date: "2027-08-14", venue: { ...d.venue, name: "Ордон" } }, true);
  assert.ok(!full.has("calendar") && !full.has("map"));
});

test("линк илгээхэд гарах карт", () => {
  const d = starterData("terelj", { groom: "Бат", bride: "Сараа", date: "2027-08-14", tone: "", font: "", slug: "", greeting: "" });
  d.time = "14:00";
  d.venue.name = "Туул ордон";
  const card = () => shareCard(CATEGORIES.wedding, d);
  assert.equal(card().title, "Бат ♥ Сараа");
  assert.equal(card().text, "2027.08.14 Бямба, 14:00 · Туул ордон");
  // Жишээ зураг дээрх хүн зочдод очихгүй.
  assert.equal(card().photo, "/share/wedding.jpg");
  d.gallery = ["/photos/abc/2.jpg"];
  assert.equal(card().photo, "/photos/abc/2-c.jpg");
  d.show.gallery = false;
  assert.equal(card().own, false);
  d.coverPhoto = "/photos/abc/1.jpg";
  assert.equal(card().photo, "/photos/abc/1-c.jpg");
  d.sharePhoto = "/photos/abc/3.jpg";
  assert.equal(card().photo, "/photos/abc/3-c.jpg");
  for (const c of CATEGORY_LIST) assert.deepEqual(jpegSize(readFileSync(new URL(`../public/share/${c.id}.jpg`, import.meta.url))), { width: 1200, height: 630 });
  assert.equal(jpegSize(new Uint8Array([0xff, 0xd8, 0xff])), null);
});

test("баяраас 7 хоногийн дараа урилга хаагдана", () => {
  const d = starterData("terelj", { groom: "Бат", bride: "Сараа", date: "2027-08-14", tone: "", font: "", slug: "", greeting: "" });
  assert.equal(closingDate(d), "2027-08-21");
  assert.equal(isClosed(d, Date.parse("2027-08-20T23:59:00+08:00")), false);
  assert.equal(isClosed(d, Date.parse("2027-08-21T00:00:00+08:00")), true);
  assert.equal(closingDate({ ...d, date: "2027-01-31" }), "2027-02-07");
  assert.equal(closingDate({ ...d, date: "2027-12-31" }), "2028-01-07");
  // Дараа нь хүлээн авалттай бол тэр өдрөөс тоолно. Нуусан бол тоохгүй.
  const later = { ...d, reception: { ...d.reception, date: "2027-10-01" } };
  assert.equal(closingDate({ ...later, show: { ...d.show, reception: true } }), "2027-10-08");
  assert.equal(closingDate({ ...later, show: { ...d.show, reception: false } }), "2027-08-21");
  assert.equal(isClosed({ ...d, date: "" }), false);
  // Устгасны дараа зөвхөн өдөр нь үлддэг. Тэр урилга хаалттай хэвээр байх ёстой.
  assert.ok(isClosed(sanitizeInvitation({ date: "2026-08-14" }, "id"), Date.parse("2027-01-01")));
  // Аль хэдийн хаагдах ёстой огноотой урилгыг төлүүлэхгүй.
  assert.ok(missingForPublish({ ...d, date: "2020-01-01" }).includes("Хуримын өдөр: өнгөрсөн огноо"));
});

test("өөрийн дуу", () => {
  const own = sanitizeInvitation({ music: "own", song: "/songs/abc/v1.mp3", songName: "Миний дуу" }, "abc");
  assert.equal(musicSrc(own), "/songs/abc/v1.mp3");
  assert.equal(own.songName, "Миний дуу");
  const other = sanitizeInvitation({ music: "own", song: "/songs/zzz/v1.mp3", songName: "x" }, "abc");
  assert.deepEqual([other.music, other.song, other.songName, musicSrc(other)], ["", "", "", ""]);
  assert.equal(musicSrc(sanitizeInvitation({ music: "nocturne" }, "abc")), "/music/nocturne.m4a");
  const b = (...x: number[]) => isMp3(new Uint8Array(x));
  assert.ok(b(0x49, 0x44, 0x33) && b(0xff, 0xfb, 0x90) && b(0xff, 0xf3, 0x40));
  assert.ok(!b(0xff, 0xd8, 0xff) && !b(0xff, 0xf1, 0x50) && !b(0x3c, 0x68, 0x74));
  assert.deepEqual(byteRange("bytes=0-1", 100), { offset: 0, length: 2 });
  assert.deepEqual(byteRange("bytes=90-", 100), { offset: 90, length: 10 });
  assert.deepEqual(byteRange("bytes=-10", 100), { offset: 90, length: 10 });
  assert.deepEqual(byteRange("bytes=50-999", 100), { offset: 50, length: 50 });
  assert.equal(byteRange("bytes=100-", 100), "bad");
  assert.equal(byteRange(null, 100), null);
});

test("Google Maps линкнээс яг байршлыг гаргана", () => {
  const at = (link: string) => placeOf(link).pin;
  const maps = "https://www.google.com/maps";
  // Хадаас нь дэлгэцийн төвөөс (@) өөр газар байж болно.
  const full = `${maps}/place/%D0%A2%D1%83%D1%83%D0%BB+%D0%BE%D1%80%D0%B4%D0%BE%D0%BD/@47.90,106.96,5822m/data=!3m1!1e3!4m6!3m5!1s0x5d96918338964481:0x4bf90ca682aa469b!8m2!3d47.8991896!4d107.021508!16s`;
  assert.deepEqual(placeOf(full), { pin: "47.8991896,107.021508", name: "Туул ордон" });
  // Утасны аппаас хуваалцсан линкэд координат байдаггүй.
  assert.deepEqual(placeOf(`${maps}/place/Tuul,+Ulaanbaatar/data=!4m2!3m1!1s0x5d96918338964481:0x4bf90ca682aa469b?utm_source=mstt_1`), { pin: "cid:5474420731341850267", name: "Tuul" });
  assert.equal(at(`${maps}?q=47.9189,106.9176`), "47.9189,106.9176");
  assert.equal(at(`${maps}/search/47.9189,+106.9176?entry=tts`), "47.9189,106.9176");
  assert.equal(at(`${maps}/@47.9189,106.9176,17z`), "47.9189,106.9176");
  assert.equal(at(`${maps}/dir//47.9189,106.9176/@47.9,106.9,15z`), "47.9189,106.9176");
  assert.equal(at(`${maps}/embed?pb=!1m3!2m1!1s!3d47.5!4d106.5`), "47.5,106.5");
  // Хадаасгүй, тасарсан линк дээр дэлгэцийн төвийг хадаас гэж андуурахгүй.
  assert.equal(at(`${maps}/place/Tuul/@47.90,106.96,5822m`), "");
  for (const bad of ["", "x", "https://maps.app.goo.gl/abc", `${maps}?q=147.9,106.9`, `${maps}/place/%E0%A4%A`]) assert.equal(at(bad), "");
});

test("газрын зураг: байршил, нэрээр хайх, хуурамч утга", () => {
  const venue = (v: object) => sanitizeInvitation({ venue: { name: "Туул", address: "УБ", ...v } }, "id").venue;
  // Өмнө нь хадгалсан бүтэн линк ч байршилтай болно.
  assert.equal(venue({ mapUrl: "https://www.google.com/maps?q=47.9,106.9" }).pin, "47.9,106.9");
  assert.equal(venue({ mapUrl: "https://maps.app.goo.gl/abc", pin: "cid:12345" }).pin, "cid:12345");
  assert.equal(venue({ mapUrl: "https://maps.app.goo.gl/abc", pin: "1,2&x=<script>" }).pin, "");
  assert.equal(venue({ mapUrl: "https://evil.test/maps?q=1,2", pin: "1,2" }).pin, "");
  assert.match(mapEmbed(venue({})), /q=%D0%A2.*output=embed$/);
  assert.match(mapEmbed(venue({ mapUrl: "https://maps.app.goo.gl/abc", pin: "cid:12345" })), /\?cid=12345&/);
  assert.equal(mapLink(venue({ mapUrl: "https://maps.app.goo.gl/abc" })), "https://maps.app.goo.gl/abc");
  assert.equal(linkIn("Туул ордон\nhttps://maps.app.goo.gl/abc"), "https://maps.app.goo.gl/abc");
  assert.equal(linkIn('<iframe src="https://www.google.com/maps/embed?pb=1" width="600">'), "https://www.google.com/maps/embed?pb=1");
});

test("зочдын жагсаалтыг Excel-д нээгдэх файл болгоно", () => {
  const at = Date.parse("2027-08-01T10:00:00+08:00");
  const rsvp = { id: "1", name: 'Бат "Ах"', side: "bride" as const, attending: true, guests: 3, note: "=1+1", createdAt: at };
  const wish = { id: "2", name: "Сараа", message: "Аз жаргал,\nэрүүл энх", createdAt: at };
  const lines = guestsCsv([rsvp], [wish], true).split("\r\n");
  assert.ok(lines[0].startsWith('\uFEFF"Төрөл","Нэр","Тал"'));
  assert.equal(lines[1], `"Хариу","Бат ""Ах""","Сүйт бүсгүй","Ирнэ","3","'=1+1","2027.08.01 10:00"`);
  assert.equal(lines[2], '"Ерөөл","Сараа","","","","Аз жаргал,\nэрүүл энх","2027.08.01 10:00"');
  assert.ok(!guestsCsv([rsvp], [], false).includes("Сүйт"));
});

test("зураг: жижиг хувийн хаяг, хавсаргасан мэдээллийг хасах", () => {
  assert.equal(smallPhoto("/photos/abc/1.jpg"), "/photos/abc/1-s.jpg");
  assert.equal(smallPhoto("abc/1.jpg"), "abc/1-s.jpg");
  assert.equal(smallPhoto("/samples/kiss-bw.webp"), "/samples/kiss-bw.webp");
  assert.equal(smallPhoto(""), "");
  const part = (marker: number, body: number[]) => [0xff, marker, 0, body.length + 2, ...body];
  const exif = (turn: number) => part(0xe1, [0x45, 0x78, 0x69, 0x66, 0, 0, 0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, turn, 0, 0, 0, 0, 0, 0]);
  const icc = part(0xe2, [1, 2, 3]), table = part(0xdb, [4, 5]), scan = [0xff, 0xda, 0, 2, 9, 9, 0xff, 0xd9];
  const join = (x: Uint8Array[] | null) => x && x.flatMap((p) => [...p]);
  assert.deepEqual(join(withoutDetails(new Uint8Array([0xff, 0xd8, ...exif(1), ...icc, ...part(0xfe, [7]), ...table, ...scan]))), [0xff, 0xd8, ...icc, ...table, ...scan]);
  assert.equal(withoutDetails(new Uint8Array([0xff, 0xd8, ...exif(6), ...table, ...scan])), null);
  assert.equal(withoutDetails(new Uint8Array([0x89, 0x50, 0x4e, 0x47])), null);
  assert.equal(withoutDetails(new Uint8Array([0xff, 0xd8, 0xff, 0xe1, 0x50])), null);
});
