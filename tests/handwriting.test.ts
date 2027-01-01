import assert from "node:assert/strict";
import { test } from "node:test";
import { handwrite, introLines } from "../lib/handwriting.ts";
import { followIntro, introPhrase, INTROS, type IntroStyle } from "../lib/intro.ts";
import { TEMPLATE_IDS, TEMPLATES } from "../lib/templates.ts";
import { sanitizeInvitation } from "../lib/validate.ts";

const styles = Object.keys(INTROS) as IntroStyle[];

test("хэв маяг бүр Ө, Ү-тэй монгол үгийг бүтнээр нь бичнэ", async () => {
  for (const style of styles) {
    const word = "Өглөө үдэш Үүрд";
    const d = await handwrite(style, word);
    assert.equal(d!.letters.length, word.replaceAll(" ", "").length, style);
    assert.ok(d!.letters.every((l) => l.d && l.strokes.length), style);
  }
});

test("загвар бүрийн нээлт 3 секунд орчимд дуусаж, зурлага дараалалтай явна", async () => {
  for (const id of TEMPLATE_IDS) {
    const d = (await handwrite(TEMPLATES[id].intro, introPhrase(id, "")))!;
    const strokes = d.letters.flatMap((l) => l.strokes);
    assert.ok(d.end > 2.4 && d.end < 3.4, `${id}: ${d.end}`);
    assert.ok(strokes.every((s, i) => i === 0 || s.at >= strokes[i - 1].at), id);
    assert.ok(strokes.every((s) => s.at + s.for <= d.end + 0.05), id);
  }
});

test("хоосон үгэнд нээлт байхгүй", async () => {
  assert.equal(await handwrite("A", " \n "), null);
  assert.equal(await handwrite("A", "🙂"), null);
});

test("урт үгийг хоёр тэнцүү мөр болгоно", () => {
  assert.deepEqual(introLines("Бид гэрлэж байна", 2), ["Бид гэрлэж", "байна"]);
  assert.deepEqual(introLines("Бид гэрлэж байна", 1), ["Бид гэрлэж байна"]);
  assert.deepEqual(introLines("a\nb", 1), ["a", "b"]);
});

test("хэв маяг солиход бэлэн үг дагаж, өөрөө бичсэн үг хэвээр үлдэнэ", () => {
  const data = (intro: string) => sanitizeInvitation({ intro, introStyle: "A" }, "id");
  assert.equal(followIntro(["khuvsgul", "A"], ["khuvsgul", "B"], data("Celebrate\nwith us")).intro, "Happily\never after");
  assert.equal(followIntro(["khuvsgul", "A"], ["khuvsgul", "B"], data("Манай баяр")).intro, "Манай баяр");
  // Хуримын үг өөр төрлийн урилгад гарахгүй
  assert.equal(introPhrase("ochir", "C"), "Шинэ оны мэнд");
  assert.equal(sanitizeInvitation({ introStyle: "Z" }, "id").introStyle, "");
});
