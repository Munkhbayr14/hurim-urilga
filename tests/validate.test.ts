import assert from "node:assert/strict";
import { test } from "node:test";
import { daysLeft, monthGrid, startsAt } from "../lib/date.ts";
import { icsEvent } from "../lib/ics.ts";
import { FONT_IDS, fontVars } from "../lib/fonts.ts";
import { insideOf } from "../lib/inside.ts";
import { CATEGORIES, CATEGORY_LIST, categoryByPath, invitationTitle } from "../lib/categories.ts";
import { TONE_IDS, TONES } from "../lib/tones.ts";
import { starterData } from "../lib/sample.ts";
import { blankSections } from "../lib/sections.ts";
import { toLatin } from "../lib/latin.ts";
import { orderCode, secretToken } from "../lib/ids.ts";
import {
  isDate, isTime, missingForPublish, normalizePhone, normalizeSlug, orderDetails, photoPath, safeLink, safeMapUrl, sanitizeInvitation,
} from "../lib/validate.ts";
import { isTemplateId, TEMPLATE_LIST, TEMPLATES, templatesOf } from "../lib/templates.ts";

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
  // Хуримын 16 загварын дотор тал бүгд өөр.
  const looks = templatesOf("wedding").map((t) => [t.tone, t.inside.mark, t.inside.family, t.inside.gallery].join());
  assert.equal(new Set(looks).size, 16);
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
  // Гар бичмэл фонт жижиг бичвэрт орохгүй.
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

test("бөглөөгүй хэсэг", () => {
  const d = starterData("terelj", orderDetails({}));
  const blank = blankSections(d, true);
  for (const id of ["calendar", "map", "gallery"] as const) assert.ok(blank.has(id), id);
  for (const id of ["greeting", "rsvp", "wishes"] as const) assert.ok(!blank.has(id), id);
  const full = blankSections({ ...d, date: "2027-08-14", venue: { ...d.venue, name: "Ордон" } }, true);
  assert.ok(!full.has("calendar") && !full.has("map"));
});
