import assert from "node:assert/strict";
import { test } from "node:test";
import { CATEGORIES } from "../lib/categories.ts";
import { closingDate } from "../lib/date.ts";
import { moveEvent, moveNotice, movePatch, movesLeft } from "../lib/move.ts";
import { sanitizeInvitation } from "../lib/validate.ts";

const now = Date.parse("2027-09-10T12:00:00+08:00");
const base = sanitizeInvitation(
  {
    groom: { name: "Бат" }, bride: { name: "Номин" }, date: "2027-09-18", time: "15:00", greeting: "Урьж байна",
    venue: { name: "Ордон", hall: "Их танхим", address: "СБД", mapUrl: "https://maps.app.goo.gl/abc" },
    program: [{ time: "15:00", title: "Ёслол" }], directions: [{ title: "Автобус", text: "5-р чиглэл" }],
    reception: { date: "2027-09-19", time: "18:00", venue: "Ресторан" }, show: { reception: true },
  },
  "id1",
);
const move = (d: typeof base, change: object, at = now) => moveEvent(d, { ...movePatch(d), ...change }, "id1", at);
const done = (r: ReturnType<typeof moveEvent>) => { assert.ok("data" in r, JSON.stringify(r)); return r.data; };
const error = (r: ReturnType<typeof moveEvent>) => { assert.ok("error" in r); return r.error; };

test("хойшлуулахад зөвхөн өдөр, цаг, газар солигдоно", () => {
  const d = done(move(base, { date: "2027-10-09", time: "16:00", program: ["16:00"], groom: { name: "Өөр хүн" }, greeting: "Өөр үг", gallery: ["/samples/kiss-bw.webp"], show: {} }));
  assert.equal(d.date, "2027-10-09");
  assert.equal(d.program[0].time, "16:00");
  assert.equal(d.program[0].title, "Ёслол");
  assert.equal(closingDate(d), "2027-10-16");
  assert.deepEqual(d.moved, { times: 1, at: now, day: true, hour: true, place: false, party: false });
  assert.deepEqual({ ...d, moved: 0, date: 0, time: 0, program: 0 }, { ...base, moved: 0, date: 0, time: 0, program: 0 });
  // Хадгалаад уншихад тэмдэглэл нь үлдэнэ.
  assert.deepEqual(sanitizeInvitation(JSON.parse(JSON.stringify(d)), "id1"), d);
});

test("хоёроос олон удаа, буруу утгаар өөрчлөхгүй", () => {
  const one = done(move(base, { date: "2027-10-09" }));
  const two = done(move(one, { venue: { ...one.venue, name: "Шинэ ордон" } }));
  assert.equal(movesLeft(two), 0);
  assert.ok(two.moved?.day && two.moved.place);
  assert.match(error(move(two, { date: "2027-11-01" })), /дахин өөрчлөх боломжгүй/);
  assert.match(error(move(base, {})), /хэвээрээ/);
  assert.match(error(move(base, { date: "2027-09-01" })), /Өнгөрсөн/);
  for (const bad of [{ date: "" }, { date: "2027-02-30" }, { time: "25:00" }, { venue: { name: " " } }, { venue: null }]) error(move(base, bad));
  for (const bad of [null, 5, "x", []]) error(moveEvent(base, bad, "id1", now));
  // Ёслол нь болсон ч хүлээн авалт нь хойшилж болно.
  done(move(base, { reception: { ...movePatch(base).reception, date: "2027-09-30" } }, Date.parse("2027-09-19T09:00:00+08:00")));
});

test("зочдод гарах мэдэгдэл", () => {
  const c = CATEGORIES.wedding;
  const day = done(move(base, { date: "2027-10-09" }));
  assert.deepEqual(moveNotice(day, day.moved!, c), { title: "Хуримын өдөр өөрчлөгдлөө", lines: ["2027.10.09, Бямба\u00a0гараг, 15:00"] });
  const place = done(move(base, { venue: { ...base.venue, name: "Шинэ ордон" } }));
  assert.deepEqual(moveNotice(place, place.moved!, c), { title: "Хурим болох газар өөрчлөгдлөө", lines: ["Шинэ ордон, Их танхим"] });
  const party = done(move(base, { reception: { ...movePatch(base).reception, time: "19:00" } }));
  assert.equal(moveNotice(party, party.moved!, c).title, "Хүлээн авалт өөрчлөгдлөө");
  assert.equal(moveNotice(day, day.moved!, CATEGORIES.birthday).title, "Тэмдэглэх өдөр өөрчлөгдлөө");
});
