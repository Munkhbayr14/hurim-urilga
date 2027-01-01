"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { FontPicker } from "@/components/FontPicker";
import { Cover } from "@/components/invitation/covers";
import { Invitation } from "@/components/invitation/Invitation";
import { Mark } from "@/components/invitation/marks";
import { CATEGORIES, hostNames } from "@/lib/categories";
import { api, ApiError } from "@/lib/client";
import { formatMnt, MAX_GALLERY, PRICE_MNT, SITE_NAME } from "@/lib/config";
import type { Drawing } from "@/lib/handwriting";
import { FAMILIES, GALLERIES, insideOf, MARKS, type Inside } from "@/lib/inside";
import { addRecent } from "@/lib/recent";
import { followIntro, introPhrase, introStyleOf, INTROS, type IntroStyle } from "@/lib/intro";
import { GREETINGS } from "@/lib/sample";
import { photoCount, TEMPLATES, templatesOf, type TemplateId } from "@/lib/templates";
import { toLatin } from "@/lib/latin";
import { TONE_IDS, TONES } from "@/lib/tones";
import { EFFECTS, MUSIC, type Effect, type BlockId, type InvitationData, type MusicId, type Person, type SectionId } from "@/lib/types";
import { Area, Choice, Group, PhotoPicker, PhotoSlot, Rows, Select, Text } from "./fields";
import { Finish } from "./Finish";
import { removePhoto } from "./upload";
import { safeLink, safeMapUrl } from "@/lib/validate";

const INTRO_NAMES = Object.fromEntries(Object.entries(INTROS).map(([id, x]) => [id, x.name])) as Record<IntroStyle, string>;

type Doc = { templateId: TemplateId; data: InvitationData };
/** Серверээс ирэх бүрэн байдал (app/api/invitations/[token]) */
type Loaded = Doc & { slug: string; published: boolean; paid: boolean; version: number };
type SaveState = "saved" | "dirty" | "saving" | "error" | "conflict" | "locked";
type Tab = "content" | "template" | "finish";

const SAVE_TEXT: Record<SaveState, string> = {
  saved: "Хадгалсан",
  dirty: "Хадгалж байна",
  saving: "Хадгалж байна",
  error: "Хадгалагдсангүй",
  conflict: "Өөр газраас засагдсан байна",
  locked: "Төлсөн урилгыг засах боломжгүй",
};

const TABS: { id: Tab; label: string }[] = [
  { id: "content", label: "Агуулга" },
  { id: "template", label: "Загвар" },
  { id: "finish", label: "Хаяг, төлбөр" },
];

/** Урилгын хэсэг дээр дарахад нээгдэх талбар. Бусад нь өөрийнхөө нэрээр. */
const FIELD_OF: Partial<Record<BlockId, string>> = { highlight: "calendar", share: "names" };

/** Урилгад орсон, хэрэглэгчийн өөрийн зургууд */
const photosOf = (d: Doc): string[] => JSON.stringify(d.data).match(/\/photos\/[a-z0-9]+\/[a-z0-9]+\.jpg/g) ?? [];

/** Сүүлийн засвар үргэлж ялах, зэрэгцээ хүсэлт хэзээ ч давхцахгүй автомат хадгалалт. */
function useAutosave(token: string, initial: Doc, version: number) {
  const [doc, setDoc] = useState(initial);
  const [state, setState] = useState<SaveState>("saved");
  const latest = useRef(initial);
  const stored = useRef(initial);
  const base = useRef(version);
  /** Хадгалалт дуустал ижил утгатай: хариу нь замдаа алдагдсан ч дахин оролдоход зөрчил гэж үзэхгүй. */
  const next = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const queue = useRef<Promise<boolean>>(Promise.resolve(true));

  const flush = () => {
    clearTimeout(timer.current);
    queue.current = queue.current.then(async () => {
      const snapshot = latest.current;
      if (snapshot === stored.current) return true;
      setState("saving");
      next.current ||= Math.max(Date.now(), base.current + 1);
      try {
        await api(`/api/invitations/${token}`, "PUT", { ...snapshot, from: base.current, to: next.current });
        base.current = next.current;
        next.current = 0;
        stored.current = snapshot;
        if (latest.current === snapshot) setState("saved");
        return true;
      } catch (e) {
        const status = e instanceof ApiError ? e.status : 0;
        setState(status === 409 ? "conflict" : status === 423 ? "locked" : "error");
        return false;
      }
    });
    return queue.current;
  };

  /** Өөрчлөлтийн дараа хаана ч үлдээгүй зургийн файлыг хадгалсны дараа устгана. */
  const change = (edit: (d: Doc) => Doc) => {
    const before = photosOf(latest.current);
    latest.current = edit(latest.current);
    const kept = photosOf(latest.current);
    const gone = before.filter((p) => !kept.includes(p));
    setDoc(latest.current);
    setState("dirty");
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, 800);
    if (gone.length) void flush().then((ok) => { if (ok) gone.forEach((p) => void removePhoto(token, p)); });
  };

  /** Серверийн шинэ байдлыг авна. Хэрэглэгч засаж эхэлсэн бол хөндөхгүй. */
  const adopt = (fresh: Doc, at: number) => {
    if (at === base.current || latest.current !== stored.current) return false;
    latest.current = stored.current = fresh;
    base.current = at;
    setDoc(fresh);
    return true;
  };

  useEffect(() => {
    if (state === "saved" || state === "conflict" || state === "locked") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [state]);

  return { doc, state, change, flush, adopt };
}

export function Editor({ token, code, siteUrl, initial }: {
  token: string; code: string; siteUrl: string; initial: Loaded;
}) {
  const { doc, state, change, flush, adopt } = useAutosave(token, { templateId: initial.templateId, data: initial.data }, initial.version);
  const [tab, setTab] = useState<Tab>("content");
  const [showPreview, setShowPreview] = useState(false);
  const [slug, setSlug] = useState(initial.slug);
  const [paid, setPaid] = useState(initial.paid);
  /** Мөрүүдийн байрыг шинэ мэдээлэлтэй хамт эхнээс нь зурна. */
  const [epoch, setEpoch] = useState(0);
  /** Нэмэгдэх бүрд урилгыг шинээр зурж, хөдөлгөөнийг эхнээс нь харуулна. */
  const [take, setTake] = useState(0);
  const [opening, setOpening] = useState<Drawing | null>(null);
  const preview = useRef<HTMLDivElement>(null);
  // Линкээ хадгалаагүй хүн “Миний урилга” хуудаснаас ноорогтоо буцаж орно.
  useEffect(() => addRecent({ token, code }), [token, code]);
  const onLoaded = useEffectEvent((now: Loaded) => {
    if (now.published) return window.location.replace(`/my/${token}`);
    setSlug(now.slug);
    setPaid(now.paid);
    if (adopt({ templateId: now.templateId, data: now.data }, now.version)) setEpoch((n) => n + 1);
  });
  // Хөтчийн “Буцах” товчоор хуучин хуулбар гарч ирж болох тул нээгдэх бүрд шинэ эсэхийг нь шалгана.
  useEffect(() => {
    // Төлсөн ч мэдэгдэл нь ирээгүй үлдсэн захиалгыг ч энд барьж авна.
    const checked = initial.paid ? Promise.resolve() : api(`/api/orders/${token}/check`, "POST").catch(() => {});
    void checked.then(() => api<Loaded>(`/api/invitations/${token}`)).then(onLoaded, () => {});
  }, [token, initial.paid]);
  const d = doc.data;
  const template = TEMPLATES[doc.templateId];
  const c = CATEGORIES[template.category];
  const hosts = (["groom", "bride"] as const).slice(0, c.couple ? 2 : 1).map((who, i) => [who, c.hosts[i]!] as const);

  const introStyle = introStyleOf(doc.templateId, d.introStyle);
  async function replay() {
    const drawing = d.intro.trim()
      ? await api<Drawing | null>(`/api/handwriting?${new URLSearchParams({ style: introStyle, text: d.intro })}`, "GET").catch(() => null)
      : null;
    setOpening(drawing);
    setTake((n) => n + 1);
    preview.current?.scrollTo({ top: 0 });
  }
  const pickIntro = (style: IntroStyle) => {
    const next = style === template.intro ? "" : style;
    change((x) => ({ ...x, data: followIntro([x.templateId, x.data.introStyle], [x.templateId, next], x.data) }));
  };

  const look = insideOf(template.inside, d.inside);

  function editBlock(e: MouseEvent) {
    const target = e.target as Element;
    const block = target.closest<HTMLElement>("[data-block]")?.dataset.block as BlockId | undefined;
    // Урилгын өөрийн товч, цомог, цонх хэвийн ажиллана.
    if (!block || target.closest("button, a, summary, dialog, input, textarea")) return;
    const id = block === "parents" && !c.elders ? "contacts" : (FIELD_OF[block] ?? block);
    setTab("content");
    setShowPreview(false);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const field = document.getElementById(`field-${id}`);
      if (!field) return;
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      field.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
      field.focus({ preventScroll: true });
      field.dataset.found = "";
      setTimeout(() => delete field.dataset.found, 2400);
    }));
  }

  const set = (patch: Partial<InvitationData>) => change((x) => ({ ...x, data: { ...x.data, ...patch } }));
  const setPerson = (who: "groom" | "bride", patch: Partial<Person>) =>
    change((x) => ({ ...x, data: { ...x.data, [who]: { ...x.data[who], ...patch } } }));
  const setVenue = (patch: Partial<InvitationData["venue"]>) =>
    change((x) => ({ ...x, data: { ...x.data, venue: { ...x.data.venue, ...patch } } }));
  /** Загварынхтай ижил сонголтыг хоосон хадгалж, загвар солиход дагаж өөрчлөгдөнө. */
  const setLook = <K extends keyof Inside>(key: K, value: Inside[K]) =>
    set({ inside: { ...d.inside, [key]: value === template.inside[key] ? "" : value } });
  const setReception = (patch: Partial<InvitationData["reception"]>) =>
    change((x) => ({ ...x, data: { ...x.data, reception: { ...x.data.reception, ...patch } } }));
  const toggle = (id: SectionId) => ({
    on: d.show[id],
    onToggle: (on: boolean) => change((x) => ({ ...x, data: { ...x.data, show: { ...x.data.show, [id]: on } } })),
  });
  /** Мөрүүд зураг хуулагдаж дуусахад ч хамгийн сүүлийн байдал дээрээ өөрчлөгдөнө. */
  const setRows = <K extends "program" | "contacts" | "accounts" | "directions" | "timeline" | "links">(key: K) =>
    (edit: (rows: InvitationData[K]) => InvitationData[K]) => change((x) => ({ ...x, data: { ...x.data, [key]: edit(x.data[key]) } }));
  const colorPicker = (
    <fieldset>
      <legend className="text-[15px] font-medium">Өнгө<span className="ml-2 font-normal text-soft">{TONES[d.tone || template.tone].name}</span></legend>
      <div className="mt-2 flex flex-wrap gap-1">
        {TONE_IDS.map((id) => (
          <button key={id} type="button" title={TONES[id].name} aria-label={TONES[id].name} aria-pressed={(d.tone || template.tone) === id} className="size-11 rounded-full border-4 border-paper aria-pressed:outline-2 aria-pressed:outline-dark" style={{ background: TONES[id].wash }} onClick={() => set({ tone: id })} />
        ))}
      </div>
    </fieldset>
  );
  const fontPicker = <div className="@container"><FontPicker value={d.font} names={hostNames(c, d)} onPick={(font) => set({ font })} /></div>;
  const moveGallery = (i: number, step: number) => {
    const next = [...d.gallery];
    const [item] = next.splice(i, 1);
    next.splice(i + step, 0, item);
    set({ gallery: next });
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-paper">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-line px-5 py-2">
        <Link href="/" className="logo text-xl">{SITE_NAME}</Link>
        <div className="flex items-center gap-4">
          <p role="status" className={state === "error" || state === "conflict" || state === "locked" ? "text-danger" : "text-soft"}>{SAVE_TEXT[state]}</p>
          {state === "error" && <button type="button" className="btn btn-quiet min-h-11 px-4 py-1" onClick={() => void flush()}>Дахин хадгалах</button>}
          {state === "conflict" && <button type="button" className="btn btn-quiet min-h-11 px-4 py-1" onClick={() => window.location.reload()}>Сүүлийнхийг нээх</button>}
          {state === "locked" && <a href={`/my/${token}`} className="btn btn-quiet min-h-11 px-4 py-1">Урилгаа нээх</a>}
          <button type="button" className="btn btn-quiet min-h-11 px-4 py-1 lg:hidden" onClick={() => setShowPreview((v) => !v)}>{showPreview ? "Засах" : "Харах"}</button>
          <button type="button" className="btn min-h-11 px-4 py-1" onClick={() => { setTab("finish"); setShowPreview(false); }}>{paid ? "Урилгаа нээх" : "Төлөх"}</button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(430px,42%)]">
        <div className={`${showPreview ? "hidden lg:flex" : "flex"} min-h-0 flex-col`}>
          <nav aria-label="Засварын хэсгүүд" className="flex border-b border-line px-2 sm:px-3">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-current={tab === t.id ? "page" : undefined}
                onClick={() => setTab(t.id)}
                className="min-h-12 border-b-2 border-transparent px-3 text-soft aria-[current]:border-dark aria-[current]:font-medium aria-[current]:text-ink sm:px-4"
              >
                {t.label}
              </button>
            ))}
          </nav>
          <div key={epoch} className="relative min-h-0 flex-1 overflow-y-auto px-5 lg:px-8">
            <div className="mx-auto max-w-[640px] pb-16">
              {tab === "content" && (
                <>
                  <section id="field-names" tabIndex={-1} className="grid gap-x-6 pt-7 pb-7 outline-none data-[found]:animate-[found_2.4s_ease] sm:grid-cols-2">
                    {hosts.map(([who, title]) => (
                      <fieldset key={who} className="grid min-w-0 content-start gap-4 pb-6 sm:pb-0">
                        <legend className="pb-3 text-lg font-medium">{title}</legend>
                        <Text label={c.nameLabel} max={40} value={d[who].name} onChange={(name) => setPerson(who, { name })} />
                        <Text label="Латин нэр (заавал биш)" max={40} value={d[who].latin} placeholder={toLatin(d[who].name)} onChange={(latin) => setPerson(who, { latin })} />
                      </fieldset>
                    ))}
                  </section>
                  <Group id="look" title="Өнгө, фонт, хөдөлгөөн, хөгжим">
                    {colorPicker}
                    {fontPicker}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Select label="Дэлгэц дээгүүрх хөдөлгөөн" value={d.effect} options={EFFECTS} onChange={(effect) => set({ effect: effect as Effect })} />
                      <Select label="Хөгжим" value={d.music} options={{ "": "Байхгүй", ...MUSIC }} onChange={(music) => set({ music: music as MusicId | "" })} />
                    </div>
                    <div className="grid gap-6 sm:grid-cols-2">
                      <Choice label="Нээлтийн гар бичмэл" value={introStyle} options={INTRO_NAMES} onPick={pickIntro} />
                      <div>
                        <Area label="Нээгдэхэд гараар бичигдэх үг" max={40} rows={2} value={d.intro} onChange={(intro) => set({ intro })} />
                        <p className="mt-1.5 text-sm text-soft">Кирилл эсвэл латин үсгээр 1–2 мөр бичнэ. Хоосон орхивол нээлт гарахгүй.</p>
                        <div className="mt-2 flex flex-wrap gap-x-5">
                          <button type="button" className="min-h-11 cursor-pointer font-medium text-dark underline underline-offset-4" onClick={() => { setShowPreview(true); void replay(); }}>Нээлтийг үзэх</button>
                          {d.intro !== introPhrase(doc.templateId, d.introStyle) && <button type="button" className="min-h-11 cursor-pointer text-dark underline underline-offset-4" onClick={() => set({ intro: introPhrase(doc.templateId, d.introStyle) })}>Бэлэн үгийг буцааж тавих</button>}
                        </div>
                      </div>
                    </div>
                  </Group>
                  <Group id="cover" title="Нүүр">
                    <div className="grid gap-6 sm:grid-cols-2">
                      <PhotoSlot token={token} label="Нүүр зураг" value={d.coverPhoto} onChange={(coverPhoto) => set({ coverPhoto })} />
                      {photoCount(template) === 2 && <PhotoSlot token={token} label="Нүүрний хоёр дахь зураг" value={d.secondPhoto} onChange={(secondPhoto) => set({ secondPhoto })} />}
                      <Area label="Нүүрний бичиг" max={60} rows={2} value={d.coverLine} onChange={(coverLine) => set({ coverLine })} />
                    </div>
                    {photoCount(template) === 0 && <p className="text-sm text-soft">Энэ загварын нүүрэнд зураг ордоггүй. Сонгосон зураг тань линк илгээхэд харагдана.</p>}
                  </Group>
                  <Group id="greeting" title="Урилгын үг">
                    <Choice label="Дээд талын чимэг" value={look.mark} options={MARKS} onPick={(v) => setLook("mark", v)} draw={(id) => <Mark id={id} className="mx-auto mb-1 block h-10 w-auto text-dark" />} />
                    <div>
                      <p className="text-[15px] font-medium">Бэлэн үгсээс сонгох</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {GREETINGS[c.id].map((g) => (
                          <button key={g.title} type="button" aria-pressed={d.greeting === g.text} className="btn btn-quiet px-4 aria-pressed:border-dark aria-pressed:bg-blush" onClick={() => set({ greeting: g.text })}>{g.title}</button>
                        ))}
                      </div>
                    </div>
                    <Text label="Үгийн гарчиг" max={80} value={d.greetingTitle} onChange={(greetingTitle) => set({ greetingTitle })} />
                    <Area label="Үг" max={1200} rows={7} value={d.greeting} onChange={(greeting) => set({ greeting })} />
                    <PhotoSlot token={token} label="Үгийн доорх зураг" value={d.greetingPhoto} onChange={(greetingPhoto) => set({ greetingPhoto })} />
                    <Area label="Зурган дээр гараар бичигдэх үг" max={40} rows={2} value={d.greetingScript} onChange={(greetingScript) => set({ greetingScript })} />
                  </Group>
                  <Group id="calendar" title="Өдөр, цаг" keep {...toggle("calendar")}>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Text label={c.day} type="date" value={d.date} onChange={(date) => set({ date })} />
                      <Text label="Эхлэх цаг" type="time" value={d.time} onChange={(time) => set({ time })} />
                    </div>
                    <p className="text-sm text-soft">“Харуулах” сонголтыг болиулбал хуанли, тоолуур нуугдана. Нүүрэн дээрх огноо хэвээр үлдэнэ.</p>
                    <label className="flex min-h-11 cursor-pointer items-center gap-2 text-[15px]">
                      <input type="checkbox" className="size-5 accent-dark" checked={d.show.highlight} onChange={(e) => toggle("highlight").onToggle(e.target.checked)} />
                      Огноог дэлгэц дүүрэн харуулах
                    </label>
                  </Group>
                  {c.elders && (
                    <Group id="parents" title={c.words.parents} {...toggle("parents")}>
                      <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                        {hosts.map(([who, title]) => (
                          <fieldset key={who} className="grid min-w-0 content-start gap-3">
                            {c.couple && <legend className="pb-2 text-[15px] font-medium text-dark">{title}</legend>}
                            <Text label="Эцгийн нэр" max={60} value={d[who].father} onChange={(father) => setPerson(who, { father })} />
                            <Text label="Эхийн нэр" max={60} value={d[who].mother} onChange={(mother) => setPerson(who, { mother })} />
                          </fieldset>
                        ))}
                      </div>
                      <Choice label="Харагдах хэлбэр" value={look.family} options={FAMILIES} onPick={(v) => setLook("family", v)} />
                    </Group>
                  )}
                  <Group id="contacts" title="Холбоо барих" {...toggle("contacts")}>
                    <Rows items={d.contacts} max={6} empty={{ label: "", phone: "" }} addLabel="Утас нэмэх" rowName="утсыг" onChange={setRows("contacts")}>
                      {(x, up) => (<><Text label="Хэн" max={40} value={x.label} onChange={(label) => up({ label })} /><Text label="Утас" type="tel" max={20} value={x.phone} onChange={(phone) => up({ phone })} /></>)}
                    </Rows>
                  </Group>
                  <Group id="about" title={c.words.about[0]} {...toggle("about")}>
                    <div className="grid gap-6 sm:grid-cols-2">
                      {hosts.map(([who, label]) => (
                        <div key={who} className="grid content-start gap-4">
                          <PhotoSlot token={token} label={`${label}: зураг`} value={d[who].photo} onChange={(photo) => setPerson(who, { photo })} />
                          <Area label="Товч танилцуулга" max={300} rows={3} value={d[who].bio} onChange={(bio) => setPerson(who, { bio })} />
                        </div>
                      ))}
                    </div>
                    {c.couple && <p className="text-sm text-soft">Бага насны зургаа тавьбал их гоё харагдана.</p>}
                  </Group>
                  <Group id="timeline" title={c.words.timeline[0]} {...toggle("timeline")}>
                    <Rows items={d.timeline} max={10} empty={{ date: "", title: "", text: "", photo: "" }} addLabel="Дурсамж нэмэх" rowName="дурсамжийг" onChange={setRows("timeline")}>
                      {(x, up) => (
                        <>
                          <PhotoSlot token={token} label="Зураг" value={x.photo} onChange={(photo) => up({ photo })} />
                          <div className="grid content-start gap-3">
                            <Text label="Хэзээ" max={30} value={x.date} placeholder="2022 оны 3 сар" onChange={(date) => up({ date })} />
                            <Text label="Гарчиг" max={50} value={x.title} onChange={(title) => up({ title })} />
                            <Area label="Тайлбар" max={160} rows={2} value={x.text} onChange={(text) => up({ text })} />
                          </div>
                        </>
                      )}
                    </Rows>
                  </Group>
                  <Group id="gallery" title="Зургийн цомог" {...toggle("gallery")}>
                    <Choice label="Харагдах хэлбэр" value={look.gallery} options={GALLERIES} onPick={(v) => setLook("gallery", v)} />
                    {d.gallery.length > 0 && (
                      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {d.gallery.map((p, i) => (
                          <li key={p + i}>
                            <img src={p} alt={`${i + 1}-р зураг`} loading="lazy" className="aspect-square w-full rounded-md object-cover" />
                            <div className="flex justify-between text-[15px]">
                              <button type="button" aria-label={`${i + 1}-р зургийг урагшлуулах`} disabled={i === 0} className="size-11 disabled:opacity-30" onClick={() => moveGallery(i, -1)}>←</button>
                              <button
                                type="button"
                                aria-label={`${i + 1}-р зургийг хасах`}
                                className="min-h-11 px-1 text-danger underline underline-offset-4"
                                onClick={() => set({ gallery: d.gallery.filter((_, k) => k !== i) })}
                              >Хасах</button>
                              <button type="button" aria-label={`${i + 1}-р зургийг хойшлуулах`} disabled={i === d.gallery.length - 1} className="size-11 disabled:opacity-30" onClick={() => moveGallery(i, 1)}>→</button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                    {d.gallery.length < MAX_GALLERY && (
                      <PhotoPicker token={token} multiple label="Зураг нэмэх" limit={MAX_GALLERY - d.gallery.length} onUploaded={(p) => change((x) => ({ ...x, data: { ...x.data, gallery: [...x.data.gallery, p] } }))} />
                    )}
                    <p className="text-sm text-soft">{d.gallery.length}/{MAX_GALLERY} зураг</p>
                  </Group>
                  <Group id="map" title="Байршил" keep {...toggle("map")}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Text label={c.place} max={80} value={d.venue.name} onChange={(name) => setVenue({ name })} />
                    <Text label="Танхим" max={80} value={d.venue.hall} onChange={(hall) => setVenue({ hall })} />
                    <div className="sm:col-span-2"><Text label="Хаяг" max={200} value={d.venue.address} onChange={(address) => setVenue({ address })} /></div>
                    <div className="sm:col-span-2"><Text label="Google Maps линк (заавал биш)" type="url" value={d.venue.mapUrl} onChange={(mapUrl) => setVenue({ mapUrl })} error={d.venue.mapUrl.trim() && !safeMapUrl(d.venue.mapUrl) ? "Google Maps-ийн линк биш байна. Google Maps дээр “Хуваалцах” дараад линкийг нь хуулж тавина уу." : ""} hint="“Зам заалгах” товч энэ линкийг нээнэ. Хоосон бол нэр, хаягаар хайна." /></div>
                    <div className="grid gap-4 sm:col-span-2">
                      <Rows items={d.directions} max={6} empty={{ title: "", text: "" }} addLabel="Замын заавар нэмэх" rowName="зааврыг" onChange={setRows("directions")}>
                        {(x, up) => (<><Text label="Гарчиг" max={40} value={x.title} placeholder="Машинаар, Автобусаар, Зогсоол" onChange={(title) => up({ title })} /><Area label="Тайлбар" max={300} rows={2} value={x.text} onChange={(text) => up({ text })} /></>)}
                      </Rows>
                    </div>
                  </div>
                  </Group>
                  <Group id="gifts" title={c.id === "newyear" ? "Хураамжийн данс" : "Бэлгийн данс"} {...toggle("gifts")}>
                    <Rows items={d.accounts} max={6} empty={{ label: "", bank: "", number: "", holder: "" }} addLabel="Данс нэмэх" rowName="дансыг" onChange={setRows("accounts")}>
                      {(x, up) => (
                        <>
                          <Text label="Хэний данс" max={40} value={x.label} onChange={(label) => up({ label })} />
                          <Text label="Банк" max={40} value={x.bank} onChange={(bank) => up({ bank })} />
                          <Text label="Дансны дугаар" max={34} value={x.number} onChange={(number) => up({ number })} />
                          <Text label="Данс эзэмшигч" max={60} value={x.holder} onChange={(holder) => up({ holder })} />
                        </>
                      )}
                    </Rows>
                  </Group>
                  <Group id="wishes" title="Ерөөлийн үг" {...toggle("wishes")} />
                  <Group id="note" title="Мэдээлэл">
                    <PhotoSlot token={token} label="Зураг" value={d.notePhoto} onChange={(notePhoto) => set({ notePhoto })} />
                    <Text label="Гарчиг" max={60} value={d.noteTitle} onChange={(noteTitle) => set({ noteTitle })} />
                    <Area label="Хоол, хувцаслалт гэх мэт. Зураг, үг хоёулаа хоосон бол энэ хэсэг харагдахгүй." max={600} rows={4} value={d.note} onChange={(note) => set({ note })} />
                  </Group>
                  <Group id="program" title="Хөтөлбөр" {...toggle("program")}>
                    <Rows items={d.program} max={15} empty={{ time: "", title: "" }} addLabel="Мөр нэмэх" rowName="мөрийг" onChange={setRows("program")}>
                      {(x, up) => (<><Text label="Цаг" type="time" value={x.time} onChange={(time) => up({ time })} /><Text label="Юу хийх" max={80} value={x.title} onChange={(title) => up({ title })} /></>)}
                    </Rows>
                  </Group>
                  <Group id="letter" title="Захидал" {...toggle("letter")}>
                    <Area label="Гар бичмэлээр харагдах богино захидал" max={400} rows={6} value={d.letter} onChange={(letter) => set({ letter })} />
                  </Group>
                  <Group id="rsvp" title="Ирэх эсэх" {...toggle("rsvp")} />
                  <Group id="reception" title="Хүлээн авалт" {...toggle("reception")}>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Text label="Өдөр" type="date" value={d.reception.date} onChange={(date) => setReception({ date })} />
                      <Text label="Цаг" type="time" value={d.reception.time} onChange={(time) => setReception({ time })} />
                      <Text label="Газар" max={120} value={d.reception.venue} onChange={(venue) => setReception({ venue })} />
                      <Text label="Хаяг" max={200} value={d.reception.address} onChange={(address) => setReception({ address })} />
                    </div>
                    <Area label="Тайлбар" max={400} rows={3} value={d.reception.text} onChange={(text) => setReception({ text })} />
                    <div className="max-w-[320px]"><PhotoSlot token={token} label="Замын бүдүүвч зураг (заавал биш)" value={d.reception.photo} onChange={(photo) => setReception({ photo })} /></div>
                    <p className="text-sm text-soft">{c.words.ending}</p>
                  </Group>
                  <Group id="links" title="Нэмэлт линк" {...toggle("links")}>
                    <Rows items={d.links} max={4} empty={{ title: "", text: "", label: "", url: "" }} addLabel="Линк нэмэх" rowName="линкийг" onChange={setRows("links")}>
                      {(x, up) => (
                        <>
                          <Text label="Гарчиг" max={60} value={x.title} placeholder="Бидний видео" onChange={(title) => up({ title })} />
                          <Text label="Товчны бичиг" max={30} value={x.label} placeholder="Видео үзэх" onChange={(label) => up({ label })} />
                          <Text label="Тайлбар" max={160} value={x.text} onChange={(text) => up({ text })} />
                          <Text label="Линк" type="url" max={1000} value={x.url} placeholder="https://" hint="Хөтчийн хаягийн мөрөөс хуулж тавиарай." error={x.url.trim() && !safeLink(x.url) ? "Энэ линк нээгдэхгүй тул зочдод харагдахгүй. https:// гэж эхэлсэн бүтэн хаяг тавина уу." : ""} onChange={(url) => up({ url })} />
                        </>
                      )}
                    </Rows>
                  </Group>
                  <Group id="wreath" title="Хоног тоолох цэцгэн хүрээ" {...toggle("wreath")}>
                    <Area label="Доорх үг" max={200} rows={3} value={d.wreath} onChange={(wreath) => set({ wreath })} />
                    <p className="text-sm text-soft">Зочин “Хуанлидаа нэмэх” товчийг дарж, өдөр, цаг, хаягийг утасныхаа хуанлид тэмдэглэнэ.</p>
                  </Group>
                  <Group id="ending" title="Төгсгөлийн зураг" {...toggle("ending")}>
                    <PhotoSlot token={token} label="Зураг" value={d.endingPhoto} onChange={(endingPhoto) => set({ endingPhoto })} />
                    <Area label="Доорх үг" max={200} rows={3} value={d.endingText} onChange={(endingText) => set({ endingText })} />
                  </Group>
                </>
              )}

              {tab === "template" && (
                <div className="py-7">
                  <h2 className="text-lg font-medium">Загвар солих</h2>
                  <p className="mt-2 text-soft">Оруулсан мэдээлэл тань хэвээр үлдэнэ.</p>
                  <div className="mt-5 grid gap-6">{colorPicker}{fontPicker}</div>
                  <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {templatesOf(c.id).map((t) => (
                      <li key={t.id}>
                        <button type="button" aria-pressed={t.id === doc.templateId} onClick={() => change((x) => {
                          const data = followIntro([x.templateId, x.data.introStyle], [t.id, x.data.introStyle], x.data);
                          return { templateId: t.id, data: data.coverLine === TEMPLATES[x.templateId].line ? { ...data, coverLine: t.line } : data };
                        })} className="group w-full text-left">
                          <span className="block aspect-[9/17] overflow-hidden rounded-lg border border-line group-aria-pressed:outline-3 group-aria-pressed:outline-offset-3 group-aria-pressed:outline-dark" aria-hidden="true">
                            <Cover templateId={t.id} data={d} />
                          </span>
                          <span className="mt-3 block font-medium">{t.name}{t.id === doc.templateId && " (сонгосон)"}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {tab === "finish" && (
                <div className="py-7">
                  <h2 className="mb-5 text-lg font-medium">Хаягаа сонгоод урилгаа авах</h2>
                  <Finish paid={paid} price={formatMnt(PRICE_MNT)} token={token} siteUrl={siteUrl} data={d} category={c} twoPhotos={photoCount(template) === 2} flush={flush} slug={slug} setSlug={setSlug} />
                  <div className="mt-10 border-t border-line pt-7">
                    <h2 className="text-lg font-medium">Дараа үргэлжлүүлэх бол</h2>
                    <p className="mt-2 text-soft">Ноорог тань хадгалагдсан. Энэ төхөөрөмжөөс “Миний урилга” хуудсаар буцаж орно. Өөр төхөөрөмжөөс орох бол энэ хуудасны хаягийг хадгалаарай. Хаягийг мэдсэн хүн бүр ноорогийг засаж чадах тул зочдод битгий илгээгээрэй.</p>
                    <p className="mt-3">Захиалгын код: <strong className="tracking-wide select-all">{code}</strong></p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className={`${showPreview ? "block" : "hidden lg:block"} min-h-0 overflow-y-auto`} ref={preview} style={{ background: template.mat, "--cover-h": "min(760px, calc(100dvh - 120px))" } as CSSProperties} tabIndex={0} role="region" aria-label="Урилгын урьдчилсан харагдац">
          <div className="sticky top-0 z-30 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-paper/95 px-4 py-1.5 text-[14px] shadow-[0_1px_0_var(--color-line)]">
            <p className="text-soft">Засах хэсэг дээрээ дарна уу</p>
            <button type="button" className="min-h-11 cursor-pointer font-medium text-dark underline underline-offset-4" onClick={() => void replay()}>Хөдөлгөөнийг дахин үзэх</button>
          </div>
          {/* Хулганаар дөхөх зам. Гараар ажиллах хүнд бүх талбар зүүн талын маягтад бий. */}
          <div className="editable mx-auto max-w-[390px] lg:my-6 lg:overflow-hidden lg:rounded-2xl" onClick={editBlock}>
            <Invitation key={take} templateId={doc.templateId} data={d} slug={null} editing replay={take > 0} opening={opening} />
          </div>
        </div>
      </div>
    </div>
  );
}
