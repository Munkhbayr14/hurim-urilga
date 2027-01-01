"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { errorText } from "@/lib/client";
import { uploadPhoto } from "./upload";

/** id нь урилга дээр дарахад энэ хэсгийг олоход хэрэглэгдэнэ. keep бол унтраалттай үед ч талбарууд харагдана. */
export function Group({ id, title, on, onToggle, keep = false, children }: { id: string; title: string; on?: boolean; onToggle?: (on: boolean) => void; keep?: boolean; children?: ReactNode }) {
  return (
    <section id={`field-${id}`} tabIndex={-1} className="scroll-mt-2 border-t border-line py-7 outline-none data-[found]:animate-[found_2.4s_ease]">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-medium">{title}</h2>
        {onToggle && (
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-[15px]">
            <input type="checkbox" className="size-5 accent-dark" checked={on} onChange={(e) => onToggle(e.target.checked)} />
            Харуулах<span className="sr-only">: {title}</span>
          </label>
        )}
      </div>
      {(on !== false || keep) && children && <div className="mt-4 grid gap-4">{children}</div>}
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
          <button key={id} type="button" aria-pressed={value === id} onClick={() => onPick(id)} className="min-h-11 cursor-pointer rounded-md border border-line bg-paper px-3 py-2 text-[14px] leading-snug hover:bg-milk aria-pressed:border-dark aria-pressed:bg-blush">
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
      {value && <img src={value} alt={label} className="my-2 aspect-[4/3] w-full rounded-md object-cover" />}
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
