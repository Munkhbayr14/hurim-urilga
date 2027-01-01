"use client";

import { createContext, useContext, useEffect, useEffectEvent, useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/invitation/ornaments";
import { api, errorText } from "@/lib/client";
import { linkIn, placeOf } from "@/lib/map";
import { smallPhoto } from "@/lib/photo";
import type { InvitationData } from "@/lib/types";
import { safeMapUrl } from "@/lib/validate";
import { uploadPhoto, uploadSong } from "./upload";

/** Хэсгүүд урилга дээр гарах дарааллаараа нэг жагсаалтад байрлаж, нэг нэгээрээ нээгдэнэ. */
export const Fold = createContext<{ open: string; setOpen: (id: string) => void; /** Дараагийн хэсэг рүү */ next: (id: string) => void; /** Урилга дээр тэр хэсгийг харуулна */ follow: (id: string) => void }>({ open: "", setOpen: () => {}, next: () => {}, follow: () => {} });

/**
 * Жагсаалтын нэг мөр: дугаар, нэр, одоогийн байдал, хажууд нь “Харуулах” чагт.
 * id нь урилга дээр дарахад энэ хэсгийг олоход хэрэглэгдэнэ. keep бол нуусан үед ч талбарууд харагдана.
 */
export function Group({ id, title, on, onToggle, keep = false, info, warn = false, last = false, children }: {
  id: string; title: string; on?: boolean; onToggle?: (on: boolean) => void; keep?: boolean; info?: string; /** info нь дутууг хэлж байгаа */ warn?: boolean; last?: boolean; children?: ReactNode;
}) {
  const fold = useContext(Fold);
  const open = fold.open === id;
  return (
    <section id={`field-${id}`} data-group={id} tabIndex={-1} className="border-b border-line outline-none [counter-increment:part] data-[found]:animate-[found_2.4s_ease]">
      <div className="flex items-stretch gap-3">
        <h2 className="min-w-0 flex-1 font-medium">
          <button type="button" aria-expanded={open} aria-controls={`body-${id}`} onClick={() => fold.setOpen(open ? "" : id)} className="flex min-h-[68px] w-full cursor-pointer items-center gap-3 py-2.5 text-left before:w-5 before:shrink-0 before:font-sans before:text-[13px] before:text-soft before:content-[counter(part)]">
            <span className="min-w-0 flex-1">
              <span className={`block text-[17px] leading-snug ${on === false ? "text-soft" : ""}`}>{title}</span>
              {info && <span className={`block truncate font-sans text-[14px] leading-snug ${warn ? "text-rosy" : "text-soft"}`}>{info}</span>}
            </span>
            <span className={`shrink-0 text-soft transition-[rotate] duration-300 ${open ? "rotate-180" : ""}`}><Icon name="down" size={17} /></span>
          </button>
        </h2>
        {onToggle && (
          <label className="flex w-[68px] shrink-0 cursor-pointer flex-col items-center justify-center gap-1 border-l border-line text-[12.5px] leading-none text-soft">
            <input type="checkbox" className="size-5 accent-dark" checked={on} onChange={(e) => { onToggle(e.target.checked); if (e.target.checked) fold.follow(id); }} />
            Харуулах<span className="sr-only">: {title}</span>
          </label>
        )}
      </div>
      <div id={`body-${id}`} hidden={!open} className="pt-2 pb-7">
        {on === false && <p className="mb-4 rounded-md bg-milk px-4 py-3 text-[14.5px] text-soft">Энэ хэсгийг нуусан тул урилга дээр харагдахгүй.</p>}
        {(on !== false || keep) && <div className="grid gap-4">{children}</div>}
        {!last && <button type="button" className="btn btn-quiet mt-6 w-full" onClick={() => fold.next(id)}>Дараагийн хэсэг</button>}
      </div>
    </section>
  );
}

/** Хэд хэдэн хэлбэрээс нэгийг сонгох товчнууд. */
export function Choice<T extends string>({ label, value, options, onPick, draw }: { label: string; value: T; options: Record<T, string>; onPick: (v: T) => void; draw?: (v: T) => ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-[15px] font-medium">{label}</legend>
      <div className={`mt-2 ${draw ? "grid grid-cols-3 gap-2 sm:grid-cols-5" : "flex flex-wrap gap-2"}`}>
        {(Object.keys(options) as T[]).map((id) => (
          <button key={id} type="button" aria-pressed={value === id} onClick={() => onPick(id)} className={`min-h-11 cursor-pointer rounded-md border border-line bg-paper py-2 text-[14px] leading-snug hover:bg-milk aria-pressed:border-dark aria-pressed:bg-blush ${draw ? "px-1" : "px-3"}`}>
            {draw?.(id)}{options[id]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Text({ label, value, onChange, max, type = "text", hint, error = "", placeholder }: {
  label: string; value: string; onChange: (v: string) => void; max?: number; type?: string; hint?: string; /** Хадгалагдахгүй утга бичсэн үед */ error?: string; placeholder?: string;
}) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="text-[15px] font-medium">{label}</label>
      <input id={id} type={type} value={value} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="field" aria-invalid={!!error} aria-describedby={hint || error ? `${id}-h` : undefined} />
      {(error || hint) && <p id={`${id}-h`} className={`mt-1.5 text-sm ${error ? "text-danger" : "text-soft"}`}>{error || hint}</p>}
    </div>
  );
}

type Venue = InvitationData["venue"];

/** Google Maps линк. Тавимагц яг байршлыг нь олж, урилга дээр шууд харуулна. */
export function MapLink({ venue, onChange }: { venue: Venue; onChange: (edit: (v: Venue) => Venue) => void }) {
  const link = safeMapUrl(venue.mapUrl);
  /** Байршил нь олдоогүй линк */
  const [missed, setMissed] = useState("");
  const wanted = link && !venue.pin ? link : "";
  /** Нэрээ хараахан бичээгүй бол Google дээрх нэрийг нь тавина. */
  const place = (found: ReturnType<typeof placeOf>) => (v: Venue): Venue => ({ ...v, pin: found.pin, name: v.name.trim() ? v.name : found.name.slice(0, 80) });
  const onFound = useEffectEvent((found: ReturnType<typeof placeOf>) => {
    if (!found.pin) setMissed(wanted);
    if (found.pin || found.name) onChange((v) => (safeMapUrl(v.mapUrl) === wanted ? place(found)(v) : v));
  });
  useEffect(() => {
    if (!wanted) return;
    let left = false;
    const t = setTimeout(() => {
      api<ReturnType<typeof placeOf>>(`/api/map?${new URLSearchParams({ url: wanted })}`).then((found) => { if (!left) onFound(found); }, () => { if (!left) setMissed(wanted); });
    }, 400);
    return () => {
      left = true;
      clearTimeout(t);
    };
  }, [wanted]);
  return (
    <Text
      label="Google Maps линк (заавал биш)"
      value={venue.mapUrl}
      placeholder="https://maps.app.goo.gl/…"
      onChange={(text) => {
        const mapUrl = linkIn(text);
        onChange((v) => place(placeOf(safeMapUrl(mapUrl)))({ ...v, mapUrl }));
      }}
      error={venue.mapUrl.trim() && !link ? "Google Maps-ийн линк биш байна. Google Maps дээр “Хуваалцах” дараад линкийг нь хуулж тавина уу." : ""}
      hint={
        !link ? "Google Maps дээр газраа олоод “Хуваалцах” дараад линкийг нь энд тавихад байршил урилга дээр шууд гарна."
          : venue.pin ? "Байршил урилга дээр гарлаа."
            : missed === link ? "Энэ линкнээс яг байршлыг олж чадсангүй. Газрын зураг нэр, хаягаар хайж гарна. Google Maps дээр газрынхаа нэр дээр дарж байгаад дахин хуваалцаад үзээрэй."
              : "Байршлыг хайж байна"
      }
    />
  );
}

export function Area({ label, value, onChange, max, rows = 6 }: { label: string; value: string; onChange: (v: string) => void; max: number; rows?: number }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-[15px] font-medium">{label}</label>
      <textarea id={id} rows={rows} value={value} maxLength={max} onChange={(e) => onChange(e.target.value)} className="field" />
    </div>
  );
}

export function Select({ label, value, options, onChange }: { label: string; value: string; options: Record<string, string>; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="text-[15px] font-medium">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="field">
        {Object.entries(options).map(([v, name]) => <option key={v} value={v}>{name}</option>)}
      </select>
    </div>
  );
}

/** Нэг зургийн байр: үзэх, солих, хасах. */
export function PhotoSlot({ token, label, value, onChange }: { token: string; label: string; value: string; onChange: (path: string) => void }) {
  return (
    <div className="min-w-0">
      <p className="text-[15px] font-medium">{label}</p>
      {value && <img src={smallPhoto(value)} alt={label} className="my-2 aspect-[4/3] w-full rounded-md object-cover" />}
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <PhotoPicker token={token} label={value ? "Солих" : "Зураг сонгох"} onUploaded={onChange} />
        {value && <button type="button" className="min-h-11 text-danger underline underline-offset-4" onClick={() => onChange("")}>Хасах</button>}
      </div>
    </div>
  );
}

function Row<T>({ id, removeLabel, onPatch, onRemove, children }: {
  id: number; removeLabel: string; onPatch: (id: number, patch: Partial<T>) => void; onRemove: (id: number) => void; children: (set: (patch: Partial<T>) => void) => ReactNode;
}) {
  return (
    <div className="rounded-md bg-milk p-4">
      <div className="grid gap-3 sm:grid-cols-2">{children((patch) => onPatch(id, patch))}</div>
      <button type="button" className="mt-2 min-h-11 text-[15px] text-danger underline underline-offset-4" onClick={() => onRemove(id)}>{removeLabel}</button>
    </div>
  );
}

/** Нэмж хасдаг мөрүүд: хөтөлбөр, данс, утас. */
export function Rows<T>({ items, onChange, empty, max, addLabel, rowName, children }: {
  items: T[]; /** Үргэлж хамгийн сүүлийн мөрүүд дээр ажиллана */ onChange: (edit: (items: T[]) => T[]) => void; empty: T; max: number; addLabel: string; rowName: string;
  children: (item: T, set: (patch: Partial<T>) => void) => ReactNode;
}) {
  // Мөр бүрийн тогтмол дугаар: зураг хуулагдаж байх хооронд өмнөх мөр нь хасагдсан ч зөв мөрөндөө орно.
  const [ids, setIds] = useState(() => items.map((_, i) => i));
  const live = useRef(ids);
  const keep = (next: number[]) => { live.current = next; setIds(next); };
  const patchRow = (id: number, patch: Partial<T>) => {
    const at = live.current.indexOf(id);
    if (at >= 0) onChange((rows) => rows.map((x, k) => (k === at ? { ...x, ...patch } : x)));
  };
  const removeRow = (id: number) => {
    const at = live.current.indexOf(id);
    keep(live.current.filter((x) => x !== id));
    onChange((rows) => rows.filter((_, k) => k !== at));
  };
  const addRow = () => {
    keep([...live.current, Math.max(-1, ...live.current) + 1]);
    onChange((rows) => [...rows, { ...empty }]);
  };
  return (
    <>
      {items.map((item, i) => (
        <Row key={ids[i]} id={ids[i]} removeLabel={`${i + 1}-р ${rowName} хасах`} onPatch={patchRow} onRemove={removeRow}>
          {(set) => children(item, set)}
        </Row>
      ))}
      {items.length < max && (
        <button type="button" className="btn btn-quiet justify-self-start" onClick={addRow}>{addLabel}</button>
      )}
    </>
  );
}

export function PhotoPicker({ token, label, multiple = false, limit = 1, onUploaded }: {
  token: string; label: string; multiple?: boolean; limit?: number; onUploaded: (path: string) => void;
}) {
  const id = useId();
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  async function pick(files: File[]) {
    setError("");
    const batch = files.slice(0, limit);
    try {
      for (const [i, file] of batch.entries()) {
        setProgress(batch.length > 1 ? `${i + 1}/${batch.length} зураг оруулж байна` : "Зураг оруулж байна");
        onUploaded(await uploadPhoto(token, file));
      }
      if (files.length > limit) setError(`Зургийн тоо дүүрсэн тул ${files.length - limit} зургийг оруулж чадсангүй.`);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setProgress("");
    }
  }

  return (
    <div>
      <input
        id={id}
        type="file"
        accept="image/*"
        multiple={multiple}
        disabled={!!progress}
        className="peer sr-only"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (files.length) void pick(files);
        }}
      />
      <label htmlFor={id} className="btn btn-quiet peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-dark peer-disabled:opacity-60">
        {progress || label}
      </label>
      <p role="alert" className="mt-2 text-danger empty:hidden">{error}</p>
    </div>
  );
}

/** Өөрийн MP3 дуу оруулах товч. */
export function SongPicker({ token, name, onUploaded }: { token: string; /** Оруулсан файлын нэр */ name: string; onUploaded: (path: string, name: string) => void }) {
  const id = useId();
  /** Хоосон биш бол ажиллаж байна */
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function pick(file: File) {
    setBusy("Дууг оруулж байна");
    setError("");
    try {
      onUploaded(await uploadSong(token, file, (share) => setBusy(`Дууг багасгаж байна ${Math.round(share * 100)}%`)), file.name.replace(/\.[a-z0-9]{2,4}$/i, ""));
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy("");
    }
  }

  return (
    <div>
      <p className="text-[15px] font-medium">Өөрийн дуу</p>
      {name && <p className="mt-1 text-[14.5px] break-words text-soft">{name}</p>}
      <input
        id={id}
        type="file"
        accept="audio/*,.mp3,.m4a"
        disabled={!!busy}
        className="peer sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void pick(file);
        }}
      />
      <label htmlFor={id} className="btn btn-quiet mt-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-dark peer-disabled:opacity-60">
        {busy || (name ? "Өөр дуу сонгох" : "MP3 дуу сонгох")}
      </label>
      <p role="alert" className="mt-2 text-danger empty:hidden">{error}</p>
      <p className="mt-2 text-sm text-soft">Том файлыг өөрөө багасгана. 5 минутаас урт дууны эхний 5 минут нь тоглоно. Ашиглах эрхтэй дуугаа оруулаарай.</p>
    </div>
  );
}
