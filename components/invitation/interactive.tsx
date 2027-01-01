"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { daysLeft, startsAt, timeAgoDate } from "@/lib/date";
import type { GalleryId } from "@/lib/inside";
import { smallPhoto } from "@/lib/photo";
import type { Wish } from "@/lib/types";
import s from "./invitation.module.css";
import { growFrom, Lightbox } from "./Lightbox";
import { Heart, Icon } from "./ornaments";

const DEMO_NOTE = "Энэ бол жишээ. Жинхэнэ урилга дээр зочны хариу танд ирнэ.";

const tick = (cb: () => void) => {
  const t = setInterval(cb, 1000);
  return () => clearInterval(t);
};
const nowSecond = () => Math.floor(Date.now() / 1000);

export function Countdown({ date, time, names, until }: { date: string; time: string; names: string[]; until: string }) {
  const now = useSyncExternalStore(tick, nowSecond, () => null);
  const left = now === null ? null : Math.floor(startsAt(date, time) / 1000) - now;
  if (left !== null && left <= 0) return null;
  const cells: [string, number | null][] = [
    ["өдөр", left && Math.floor(left / 86400)],
    ["цаг", left && Math.floor(left / 3600) % 24],
    ["минут", left && Math.floor(left / 60) % 60],
    ["секунд", left && left % 60],
  ];
  const days = left === null ? null : Math.floor(left / 86400);
  return (
    <>
      <div className={s.countdown} role="timer" aria-label="Үлдсэн хугацаа">
        {cells.map(([label, value]) => (
          <div key={label}>
            <strong key={value}>{value ?? "–"}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <p className={s.left}>
        {names[1] ? <>{names[0]} <Heart /> {names[1]} нарын {until}</> : until.replace(/^./, (x) => x.toUpperCase())}{" "}
        {days === 0 ? <span className={s.tint}>нэг хоног ч хүрэхгүй хугацаа</span> : <span className={s.tint}>{days ?? "–"} хоног</span>} үлдлээ
      </p>
    </>
  );
}

export function CopyButton({ value, label = "Хуулах", className, children }: { value: string; label?: string; className?: string; children?: ReactNode }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const said = state === "done" ? "Хууллаа" : state === "failed" ? "Хуулж чадсангүй" : null;
  return (
    <button
      type="button"
      className={className}
      aria-label={children ? label : undefined}
      title={children ? (said ?? label) : undefined}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setState("done");
        } catch {
          setState("failed");
        }
        setTimeout(() => setState("idle"), 2000);
      }}
    >
      {children && !said ? children : <span aria-live="polite" style={children ? { fontSize: 11 } : undefined}>{said ?? label}</span>}
    </button>
  );
}

/** Товч дарахад нээгдэх цонх. */
export function Popup({ trigger, title, between = false, children }: { trigger: ReactNode; title: string; between?: boolean; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={`${s.button} ${between ? s.between : ""}`} onClick={() => dialog.current?.showModal()}>{trigger}</button>
      <dialog ref={dialog} className={s.dialog} aria-label={title} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <div className={s.dialogHead}>
          <h3>{title}</h3>
          <button type="button" aria-label="Хаах" onClick={() => dialog.current?.close()}>×</button>
        </div>
        {children}
      </dialog>
    </>
  );
}

/**
 * auto бол урилга нээгдмэгц тоглоно. Хөтөч зөвшөөрөхгүй бол (ихэнх утас ингэдэг)
 * зочны дэлгэцэнд хүрэх эхний мөчид эхэлнэ.
 */
export function Music({ src, auto }: { src: string; auto: boolean }) {
  const audio = useRef<HTMLAudioElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    const a = audio.current;
    if (!a || !auto) return;
    const events = ["pointerup", "touchend", "keydown"] as const;
    const stop = () => {
      for (const e of events) window.removeEventListener(e, start, true);
      setWaiting(false);
    };
    const start = (e?: Event) => {
      // Дууны товч өөрөө асааж, унтраана.
      if (e && button.current?.contains(e.target as Node)) return stop();
      a.play().then(stop, () => setWaiting(true));
    };
    for (const e of events) window.addEventListener(e, start, true);
    start();
    return () => {
      stop();
      a.pause();
    };
  }, [auto]);

  return (
    <div className={s.music} data-music="">
      {waiting && <p className={s.toast}>Дэлгэц дээр дарахад хөгжим эхэлнэ</p>}
      <audio ref={audio} src={src} loop preload={auto ? "auto" : "none"} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button
        ref={button}
        type="button"
        aria-label={playing ? "Хөгжим зогсоох" : "Хөгжим тоглуулах"}
        data-playing={playing || undefined}
        onClick={() => {
          const a = audio.current!;
          if (a.paused) a.play().catch(() => setPlaying(false));
          else a.pause();
        }}
      >
        <i /><i /><i /><i /><i />
      </button>
    </div>
  );
}

/** still: засвар дээр хуруу газрын зурагт биш, урилгыг гүйлгэж, хэсгийг нээнэ. */
export function VenueMap({ src, title, still }: { src: string; title: string; still: boolean }) {
  const [shown, setShown] = useState(src);
  // Нэр, хаягаа бичиж байх зуур үсэг бүрд дахин ачаалахгүй.
  useEffect(() => {
    const t = setTimeout(() => setShown(src), 900);
    return () => clearTimeout(t);
  }, [src]);
  // key: хаяг солиход шинээр зурна. Эс бөгөөс хөтчийн “Буцах” товч газрын зураг дотор явна.
  return <iframe key={shown} className={s.map} src={shown} title={title} loading="lazy" style={still ? { pointerEvents: "none" } : undefined} />;
}

const FIRST_PHOTOS = 9;
const DOTS = 5;

/** Хажуу тийш гүйлгэдэг цомог. Хуруугаар болон сумаар явна. */
function Slider({ photos, look, onOpen }: { photos: string[]; look: Exclude<GalleryId, "grid">; onOpen: (i: number, thumb: Element) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);
  const at = Math.min(now, photos.length - 1);
  const go = (i: number) => {
    const box = track.current;
    const slide = box?.children[i] as HTMLElement | undefined;
    if (!box || !slide) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ left: slide.offsetLeft - (box.clientWidth - slide.offsetWidth) / 2, behavior: calm ? "auto" : "smooth" });
  };
  // Олон зурагтай үед цэгийн тоо өсөхгүй, одоогийн зургийг дагаж гулсана.
  const first = Math.max(0, Math.min(at - 2, photos.length - DOTS));
  return (
    <div className={`${s.slider} ${look.startsWith("peek") ? s.peek : look.startsWith("full") ? s.full : ""}`}>
      <div
        ref={track}
        className={s.track}
        onScroll={(e) => {
          const box = e.currentTarget;
          const middle = box.scrollLeft + box.clientWidth / 2;
          setNow(Array.from(box.children).findIndex((x) => (x as HTMLElement).offsetLeft + (x as HTMLElement).offsetWidth > middle));
        }}
      >
        {photos.map((src, i) => (
          <button key={src + i} type="button" aria-label={`${i + 1}-р зургийг томруулах`} onClick={(e) => onOpen(i, e.currentTarget)}><img src={smallPhoto(src)} alt="" loading="lazy" /></button>
        ))}
      </div>
      {photos.length > 1 && (look.endsWith("dots") ? (
        <div className={s.dots}>
          {photos.slice(first, first + DOTS).map((src, k) => (
            <button key={src + k} type="button" aria-label={`${first + k + 1}-р зураг`} aria-current={first + k === at ? "true" : undefined} onClick={() => go(first + k)} />
          ))}
        </div>
      ) : (
        <div className={s.steps}>
          <button type="button" aria-label="Өмнөх зураг" disabled={at <= 0} onClick={() => go(at - 1)}><Icon name="down" /></button>
          <p>{at + 1} / {photos.length}</p>
          <button type="button" aria-label="Дараагийн зураг" disabled={at >= photos.length - 1} onClick={() => go(at + 1)}><Icon name="down" /></button>
        </div>
      ))}
    </div>
  );
}

export function Gallery({ photos, look }: { photos: string[]; look: GalleryId }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [all, setAll] = useState(false);
  const [opened, setOpened] = useState(false);
  const open = (i: number, thumb: Element) => {
    flushSync(() => {
      setIndex(i);
      setOpened(true);
    });
    dialog.current?.showModal();
    if (dialog.current) growFrom(thumb, dialog.current);
  };
  return (
    <>
      {look === "grid" ? (
        <>
          <div className={s.gallery} data-reveal="" data-fx="tiles">
            {(all ? photos : photos.slice(0, FIRST_PHOTOS)).map((src, i) => (
              <button key={src + i} type="button" aria-label={`${i + 1}-р зургийг томруулах`} onClick={(e) => open(i, e.currentTarget)}><img src={smallPhoto(src)} alt="" loading="lazy" /></button>
            ))}
          </div>
          {!all && photos.length > FIRST_PHOTOS && (
            <button type="button" className={s.more} onClick={() => setAll(true)}><Icon name="down" />Бүх зургийг үзэх</button>
          )}
        </>
      ) : (
        <div data-reveal="" data-fx="side"><Slider photos={photos} look={look} onOpen={open} /></div>
      )}
      <Lightbox photos={photos} index={index} opened={opened} onIndex={setIndex} dialog={dialog} />
    </>
  );
}

async function post(url: string, body: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? "Илгээж чадсангүй. Дахин оролдоно уу.");
  return json;
}

const message = (e: unknown) =>
  e instanceof TypeError ? "Интернэт холболтоо шалгаад дахин оролдоно уу." : (e as Error).message;

export function RsvpForm({ slug, sides }: { slug: string | null; sides: boolean }) {
  const [attending, setAttending] = useState(true);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!slug) return setStatus(DEMO_NOTE);
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setStatus("");
    try {
      await post(`/api/guests/${slug}/rsvp`, {
        name: f.get("name"),
        side: f.get("side"),
        attending,
        guests: f.get("guests"),
        note: f.get("note"),
      });
      setSent(true);
    } catch (err) {
      setStatus(message(err));
    } finally {
      setBusy(false);
    }
  }

  if (sent)
    return (
      <p role="status">
        {attending ? "Баярлалаа. Таныг хүлээж байя." : "Хариу өгсөнд баярлалаа."}
      </p>
    );

  return (
    <form className={s.form} onSubmit={submit}>
      <fieldset>
        <legend>Та ирэх үү?</legend>
        <div className={s.choices}>
          <label><input type="radio" name="attending" checked={attending} onChange={() => setAttending(true)} />Ирнэ</label>
          <label><input type="radio" name="attending" checked={!attending} onChange={() => setAttending(false)} />Ирж чадахгүй</label>
        </div>
      </fieldset>
      {sides && <fieldset>
        <legend>Аль талын зочин бэ?</legend>
        <div className={s.choices}>
          <label><input type="radio" name="side" value="groom" defaultChecked />Сүйт залуу</label>
          <label><input type="radio" name="side" value="bride" />Сүйт бүсгүй</label>
        </div>
      </fieldset>}
      <label>Нэр<input name="name" required maxLength={60} autoComplete="name" /></label>
      {attending && (
        <label>
          Хэдүүлээ ирэх вэ?
          <input name="guests" type="number" inputMode="numeric" min={1} max={20} defaultValue={1} required />
        </label>
      )}
      <label>Нэмэлт үг (заавал биш)<input name="note" maxLength={200} /></label>
      <button className={s.button} disabled={busy}>{busy ? "Илгээж байна" : "Хариу илгээх"}</button>
      <p className={s.status} role="status">{status}</p>
    </form>
  );
}

const FIRST_WISHES = 5;

export function Wishes({ slug, initial }: { slug: string | null; initial: Wish[] }) {
  const [wishes, setWishes] = useState(initial);
  const [all, setAll] = useState(false);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!slug) return setStatus(DEMO_NOTE);
    const form = e.currentTarget;
    const f = new FormData(form);
    setBusy(true);
    setStatus("");
    try {
      const { wish } = await post(`/api/guests/${slug}/wishes`, { name: f.get("name"), message: f.get("message") });
      setWishes((w) => [wish, ...w]);
      form.reset();
      setStatus("Ерөөл тань нэмэгдлээ.");
    } catch (err) {
      setStatus(message(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {wishes.length > 0 && (
        <ul className={s.wishes}>
          {(all ? wishes : wishes.slice(0, FIRST_WISHES)).map((w) => (
            <li key={w.id} data-reveal="">
              <p className={s.pre}>{w.message}</p>
              <p className={s.from}><span>{w.name}</span><time>{timeAgoDate(w.createdAt)}</time></p>
            </li>
          ))}
        </ul>
      )}
      {!all && wishes.length > FIRST_WISHES && (
        <button type="button" className={s.more} onClick={() => setAll(true)}><Icon name="down" />Бусад ерөөлийг үзэх</button>
      )}
      <div style={{ marginTop: 32 }}>
        <Popup trigger="Ерөөл үлдээх" title="Ерөөлийн үг">
          <form className={s.form} onSubmit={submit}>
            <label>Нэр<input name="name" required maxLength={40} autoComplete="name" /></label>
            <label>Ерөөл<textarea name="message" required rows={4} maxLength={400} /></label>
            <button className={s.button} disabled={busy}>{busy ? "Илгээж байна" : "Илгээх"}</button>
            <p className={s.status} role="status">{status}</p>
          </form>
        </Popup>
      </div>
    </>
  );
}

export function ShareButton({ title }: { title: string }) {
  const [status, setStatus] = useState("Урилгыг илгээх");
  return (
    <button
      type="button"
      className={`${s.button} ${s.between}`}
      onClick={async () => {
        const url = window.location.href;
        try {
          if (navigator.share) await navigator.share({ title, url });
          else {
            await navigator.clipboard.writeText(url);
            setStatus("Линкийг хууллаа");
          }
        } catch {
          /* хэрэглэгч хуваалцахаа болив */
        }
      }}
    >
      {status}<Icon name="up" />
    </button>
  );
}

export function CopyLink() {
  const [status, setStatus] = useState("Урилгын хаягийг хуулах");
  return (
    <button
      type="button"
      className={`${s.button} ${s.between} ${s.pale}`}
      onClick={() => navigator.clipboard.writeText(window.location.href).then(() => setStatus("Хаягийг хууллаа"), () => setStatus("Хуулж чадсангүй"))}
    >
      <span aria-live="polite">{status}</span><Icon name="copy" />
    </button>
  );
}

const noTick = () => () => {};

/** Цэцгэн хүрээн доторх үлдсэн хоног. */
export function DaysLeft({ date }: { date: string }) {
  const days = useSyncExternalStore(noTick, () => daysLeft(date, Date.now()), () => null);
  if (days === null) return null;
  return days > 0 ? <><strong>{days}</strong>хоног</> : days === 0 ? <>Өнөөдөр</> : <Heart />;
}

export function CalendarButton({ slug }: { slug: string | null }) {
  const [status, setStatus] = useState("");
  const look = `${s.button} ${s.white}`;
  if (slug) return <a className={look} href={`/i/${slug}/calendar`}>Хуанлидаа нэмэх</a>;
  return (
    <>
      <button type="button" className={look} onClick={() => setStatus("Энэ бол жишээ. Жинхэнэ урилга дээр зочны утасны хуанлид тэмдэглэгдэнэ.")}>Хуанлидаа нэмэх</button>
      <p role="status" className={s.status} style={{ marginTop: 12 }}>{status}</p>
    </>
  );
}
