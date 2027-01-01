import Link from "next/link";
import { type CSSProperties, type ReactNode } from "react";
import { CATEGORIES, hostNames, invitationTitle } from "@/lib/categories";
import { SITE_NAME } from "@/lib/config";
import { longDate, monthGrid, parts, WEEKDAYS } from "@/lib/date";
import { fontVars } from "@/lib/fonts";
import type { Drawing } from "@/lib/handwriting";
import { insideOf, type FamilyId } from "@/lib/inside";
import { introStyleOf } from "@/lib/intro";
import { blankSections, sectionTitles } from "@/lib/sections";
import { TEMPLATES, type Layout, type TemplateId } from "@/lib/templates";
import { TONES } from "@/lib/tones";
import type { Account, BlockId, InvitationData, SectionId, Wish } from "@/lib/types";
import { Cover } from "./covers";
import { Falling } from "./Falling";
import { PhotoScript } from "./Handwriting";
import { CalendarButton, CopyButton, CopyLink, Countdown, DaysLeft, Gallery, Music, Popup, RsvpForm, ShareButton, Wishes } from "./interactive";
import s from "./invitation.module.css";
import { Mark, Star, Wreath } from "./marks";
import { Motion } from "./Motion";
import { Opening } from "./Opening";
import { Icon, Joined, type IconName } from "./ornaments";

/** Дэлгэц дүүрэн зурагтай нүүр. Нээлтийн цагаан зураас эдгээр дээр үлдэнэ. */
const FULL: Layout[] = ["meadow", "script", "poster"];

const DOW = ["Да", "Мя", "Лх", "Пү", "Ба", "Бя", "Ня"];

const wayIcon = (title: string): IconName =>
  /зогсоол/i.test(title) ? "parking" : /автобус|унаа/i.test(title) ? "bus" : /машин/i.test(title) ? "car" : "pin";

/** Том гарчиг, доор нь тайлбар. */
const Heading = ({ title, lead, note }: { title: string; lead?: string; note?: string }) => (
  <div data-reveal="" data-fx="heading">
    <h2 className={s.title}><span>{title}</span></h2>
    {lead && <p className={s.lead}>{lead}</p>}
    {note && <p className={`${s.soft} ${lead ? "" : s.lead}`}>{note}</p>}
  </div>
);

const Section = ({ tint, block, children }: { tint: "w0" | "w1" | "w8" | "w20" | "w57"; block: BlockId; children: ReactNode }) => (
  <section data-block={block} className={`${s.section} ${s[tint]}`}>{children}</section>
);

function BigDate({ date }: { date: string }) {
  let n = 0;
  const letters = (text: string) =>
    Array.from(text, (c, i) => <span key={i} style={{ transitionDelay: `${(0.35 + 0.09 * n++).toFixed(2)}s` }}>{c === " " ? "\u00a0" : c}</span>);
  const p = parts(date);
  return (
    <section data-block="highlight" className={s.bigDate} data-reveal="" data-replay="" aria-hidden="true">
      <p>{letters(`${String(p.m).padStart(2, "0")}.${String(p.d).padStart(2, "0")}`)}</p>
      <p>{letters(String(p.y))}</p>
    </section>
  );
}

/** "Батбаяр · Оюунчимэг нарын хүү". Ганц нэр бичсэн бол "Аав Батбаяр". */
function eldersOf(p: InvitationData["groom"], child: string): Pick<Kin, "elders" | "child"> {
  const [father, mother] = [p.father.trim(), p.mother.trim()];
  if (father && mother) return { elders: [father, mother], child: `нарын ${child}` };
  return { elders: father ? [`Аав ${father}`] : mother ? [`Ээж ${mother}`] : [], child: "" };
}

type Kin = { id: string; role: string; child: string; name: string; latin: string; elders: string[] };

/** Хоёр гэр бүлийг танилцуулах дөрвөн хэлбэр. */
function Family({ look, people }: { look: FamilyId; people: Kin[] }) {
  if (look === "stack")
    return people.map((p) => (
      <div key={p.id} className={s.side} data-reveal="" data-fx="steps">
        <p><span className={s.pill}>{p.role}</span></p>
        <p className={s.name}>{p.name}</p>
        {p.latin && <p className={s.latin}>{p.latin}</p>}
        {p.elders.length > 0 && (
          <>
            <p className={s.parents}><Joined items={p.elders} by={s.bar} /></p>
            {p.child && <p className={s.soft} style={{ marginTop: 8 }}>{p.child}</p>}
          </>
        )}
      </div>
    ));
  const own = (p: Kin) => <span className={s.own}>{p.name === p.role ? null : p.name}{p.latin && <sup>{p.latin}</sup>}</span>;
  const elders = (p: Kin) => <span className={s.elders}><Joined items={p.elders} by={s.dot} /></span>;
  return people.map((p) => (
    <div key={p.id} className={`${s.kin} ${s[look] ?? ""}`} data-reveal="" data-fx={look === "inline" ? undefined : "steps"}>
      {p.elders.length > 0 && <p>{elders(p)}{p.child && <> <span className={s.soft}>{p.child}</span></>}{look === "inline" && <> {own(p)}</>}</p>}
      {(look !== "inline" || !p.elders.length) && <p><span className={s.soft}>{p.role}</span> {own(p)}</p>}
    </div>
  ));
}

/**
 * slug байвал жинхэнэ урилга: зочны хариу хадгалагдана.
 * slug null бол жишээ эсвэл засварын урьдчилсан харагдац.
 */
export function Invitation({
  templateId,
  data: d,
  slug,
  wishes = [],
  opening = null,
  editing = false,
  replay = false,
}: {
  templateId: TemplateId;
  data: InvitationData;
  slug: string | null;
  wishes?: Wish[];
  /** Гараар бичигдэх нээлт (lib/handwriting.ts). Байхгүй бол нүүр шууд харагдана. */
  opening?: Drawing | null;
  /** Засвар дээр үсэг бичих бүрд газрын зураг, оршил дахин ачаалагдахаас сэргийлнэ. */
  editing?: boolean;
  /** Засвар дээр “Хөдөлгөөнийг дахин үзэх” дарсан үед нээлт, хөгжмийг тоглуулна. */
  replay?: boolean;
}) {
  const tone = TONES[d.tone || TEMPLATES[templateId].tone];
  const colors = { "--wash": tone.wash, "--button": tone.button, "--deep": tone.deep, "--t8": tone.t8, "--t20": tone.t20, "--t57": tone.t57, "--paper": tone.paper, "--main": tone.main, "--end": tone.end, ...fontVars(d.font) } as CSSProperties;
  const still = editing && !replay;
  const look = insideOf(TEMPLATES[templateId].inside, d.inside);
  const c = CATEGORIES[TEMPLATES[templateId].category];
  const names = hostNames(c, d);
  const hosts = (["groom", "bride"] as const).slice(0, names.length).map((id, i) => ({ id, role: c.hosts[i]!, child: c.child[i] ?? "" }));
  const place = [d.venue.name, d.venue.hall].filter(Boolean).join(", ");
  const mapQuery = [d.venue.name, d.venue.address].filter(Boolean).join(", ");
  const mapLink = d.venue.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const day = d.date ? parts(d.date) : null;

  const program = d.program.filter((x) => x.title.trim());
  const contacts = d.show.contacts ? d.contacts.filter((x) => x.phone.trim()) : [];
  const ways = d.directions.filter((x) => x.title.trim() || x.text.trim());
  const moments = d.timeline.filter((x) => x.title.trim() || x.date.trim() || x.photo);
  const profiles = hosts.filter(({ id }) => d[id].photo || d[id].bio.trim());
  const accounts = new Map<string, Account[]>();
  for (const a of d.accounts.filter((x) => x.number.trim())) {
    const label = a.label.trim() || "Данс";
    accounts.set(label, [...(accounts.get(label) ?? []), a]);
  }
  const blank = blankSections(d, c.couple);
  const has = (id: SectionId) => d.show[id] && !blank.has(id);
  /** Засварын үед бөглөөгүй хэсэг ч байрандаа гарна. Дарахад талбар нь нээгдэнэ. */
  const empty = (id: SectionId) => editing && d.show[id] && blank.has(id) && (
    <section data-block={id === "contacts" ? "parents" : id} className={`${s.section} ${s.empty}`}>
      <h2>{sectionTitles(c)[id]}</h2>
      <p>Бөглөөгүй тул зочдод харагдахгүй</p>
    </section>
  );
  const parents = d.show.parents;
  const party = d.reception;
  const partyWhen = [party.date && longDate(party.date), party.time].filter(Boolean).join(", ");
  const links = d.links.filter((x) => x.url && (x.title.trim() || x.label.trim()));

  return (
    <article className={s.root} style={colors}>
      <Motion />
      {d.music && <Music key={d.music} track={d.music} auto={!still} />}

      <div className={`${s.coverWrap} ${still ? "" : opening ? s.enter : `${s.enter} ${s.plain}`}`} data-block="cover">
        <Cover templateId={templateId} data={d} />
        <Falling effect={d.effect} />
        {!still && opening && <Opening drawing={opening} stay={TEMPLATES[templateId].layout === "ribbon" ? null : FULL.includes(TEMPLATES[templateId].layout)} />}
      </div>

      {empty("greeting")}
      {has("greeting") && (
        <section data-block="greeting" className={`${s.greeting} ${s.w0}`}>
          <div data-reveal="" data-fx="draw"><Mark id={look.mark} className={s.mark} /></div>
          {d.greetingTitle && <h2 data-reveal="">{d.greetingTitle}</h2>}
          <p className={`${s.words} ${s.pre}`} data-reveal="">{d.greeting}</p>
          <p className={s.sign} data-reveal=""><Joined items={hosts.map(({ id, role }, i) => <span key={id}>{c.couple && `${role} `}{names[i]}</span>)} by={s.dot} /></p>
          {d.greetingPhoto && (
            <div className={d.greetingScript.trim() ? s.shaded : undefined}>
              <img src={d.greetingPhoto} alt="" loading="lazy" className={s.wide} data-reveal="" data-fx="open" />
              {d.greetingScript.trim() && <PhotoScript text={d.greetingScript} style={introStyleOf(templateId, d.introStyle)} />}
            </div>
          )}
        </section>
      )}

      {empty("highlight")}
      {has("highlight") && <BigDate date={d.date} />}

      {empty("calendar")}
      {has("calendar") && day && (
        <Section block="calendar" tint="w1">
          <Heading title={c.words.dayLead} lead={`${longDate(d.date)}${d.time ? ` | ${d.time}` : ""}`} />
          <div className={s.calendar} aria-hidden="true" data-reveal="" data-fx="days">
            <p className={s.month}>{day.y} оны {day.m} сар</p>
            {DOW.map((w, i) => <span key={w} className={`${s.dow} ${i === 6 ? s.sun : ""}`}>{w}</span>)}
            {monthGrid(d.date).map((n, i) => (
              <span key={i} style={{ "--i": i } as CSSProperties} className={n === day.d ? s.theDay : i % 7 === 6 ? s.sun : i % 7 === 5 ? s.sat : undefined}>{n}</span>
            ))}
          </div>
          <div data-reveal=""><Countdown date={d.date} time={d.time} names={names} until={c.until} /></div>
        </Section>
      )}

      {!parents && empty("contacts")}
      {(parents || contacts.length > 0) && (
        <Section block="parents" tint="w8">
          {parents && <Family look={look.family} people={hosts.map(({ id, role, child }) => ({ id, role, name: d[id].name.trim() || role, latin: d[id].latin.trim(), ...eldersOf(d[id], child) }))} />}
          {contacts.length > 0 && (
            <div className={parents ? s.gap : undefined} data-reveal="">
              <Popup between title="Холбоо барих" trigger={<>{c.id === "newyear" ? "Холбоо барих" : "Залгаж баяр хүргэх"} <Icon name="arrow" size={24} /></>}>
                {contacts.map((c, i) => {
                  const tel = c.phone.replace(/[^\d+]/g, "");
                  return (
                    <div key={i} className={s.contact}>
                      <p><span className={s.soft}>{c.label}</span><br />{c.phone}</p>
                      <div className={s.calls}>
                        <a href={`tel:${tel}`} aria-label={`${c.label || c.phone} руу залгах`}><Icon name="phone" /></a>
                        <a href={`sms:${tel}`} aria-label={`${c.label || c.phone} руу мессеж бичих`}><Icon name="message" /></a>
                      </div>
                    </div>
                  );
                })}
              </Popup>
            </div>
          )}
        </Section>
      )}

      {empty("about")}
      {has("about") && (
        <Section block="about" tint="w20">
          <Heading title={c.words.about[0]} note={c.words.about[1]} />
          <div className={s.gap}>
            {profiles.map(({ id, role }) => (
              <div key={id} className={s.profile} data-reveal="" data-fx="card">
                {d[id].photo && <img src={d[id].photo} alt="" loading="lazy" />}
                <p><strong className={s.tint}>{role}</strong> {d[id].name}</p>
                {d[id].bio.trim() && <p className={`${s.bio} ${s.pre}`}>{d[id].bio}</p>}
              </div>
            ))}
          </div>
        </Section>
      )}

      {empty("timeline")}
      {has("timeline") && (
        <section data-block="timeline" className={s.section} style={{ background: "#fafafa" }}>
          <Heading title={c.words.timeline[0]} note={c.words.timeline[1]} />
          <ol className={s.timeline}>
            {moments.map((m, i) => (
              <li key={i} data-reveal="" data-fx="moment">
                {m.photo && <img src={m.photo} alt="" loading="lazy" />}
                <div className={s.moment}>
                  {m.date.trim() && <span className={s.pill}>{m.date}</span>}
                  {m.title.trim() && <h3>{m.title}</h3>}
                  {m.text.trim() && <p className={s.pre}>{m.text}</p>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {empty("gallery")}
      {has("gallery") && (
        <section data-block="gallery" className={`${s.section} ${s.w0}`} style={{ paddingInline: 0 }}>
          <Heading title="Зургийн цомог" note="Зураг дээр дарж томруулж үзээрэй" />
          <div className={s.gap}><Gallery key={look.gallery} photos={d.gallery} look={look.gallery} /></div>
        </section>
      )}

      {empty("map")}
      {has("map") && (
        <section data-block="map" className={s.w8} style={{ paddingTop: 80, textAlign: "center" }}>
          <div style={{ padding: "0 32px" }}>
            <Heading title="Байршил" />
            <p className={s.lead} data-reveal="">{place}</p>
            {d.venue.address && (
              <p className={s.address}>
                <span className={s.soft}>{d.venue.address}</span>
                <CopyButton value={d.venue.address} label="Хаягийг хуулах" className={s.iconButton}><Icon name="copy" size={17} /></CopyButton>
              </p>
            )}
          </div>
          <div className={s.mapBox}>
            {editing ? (
              <p className={s.map} style={{ display: "grid", placeItems: "center" }}>Газрын зураг энд харагдана</p>
            ) : (
              <iframe className={s.map} title={`${d.venue.name} газрын зураг дээр`} loading="lazy" src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=15&output=embed`} />
            )}
            <a className={s.mapLink} href={mapLink} target="_blank" rel="noreferrer"><Icon name="pin" size={16} />Зам заалгах</a>
          </div>
          <ul className={s.ways} style={ways.length ? undefined : { paddingBottom: "56px" }}>
            {ways.map((w, i) => (
              <li key={i} data-reveal="">
                <h3><Icon name={wayIcon(w.title)} />{w.title}</h3>
                <p className={s.pre}>{w.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {empty("gifts")}
      {has("gifts") && (
        <Section block="gifts" tint="w1">
          <div data-reveal="">
            <svg width="60" height="1" aria-hidden="true" style={{ display: "block", margin: "8px auto 56px" }}><path d="M0 .5h60" stroke="#111" /></svg>
            <h2>{c.id === "newyear" ? "Хураамжийн данс" : "Бэлгийн данс"}</h2>
            <p className={`${s.soft} ${s.pre}`} style={{ marginTop: 8 }}>{c.words.gifts}</p>
          </div>
          <div style={{ marginTop: 40 }} data-reveal="">
            {[...accounts].map(([label, items]) => (
              <details key={label} className={s.accordion}>
                <summary>{label}<Icon name="down" size={18} /></summary>
                {items.map((a, i) => (
                  <div key={i} className={s.account}>
                    <div>
                      <p>{[a.bank, a.holder].filter(Boolean).join(", ")}</p>
                      <p className={s.number}>{a.number}</p>
                    </div>
                    <CopyButton value={a.number.replace(/\s/g, "")} />
                  </div>
                ))}
              </details>
            ))}
          </div>
        </Section>
      )}

      {d.show.wishes && (
        <Section block="wishes" tint="w20">
          <Heading title="Ерөөлийн үг" note="Бидэнд ерөөлийн үгээ үлдээгээрэй" />
          <Wishes slug={slug} initial={wishes} />
        </Section>
      )}

      {empty("note")}
      {has("note") && (
        <Section block="note" tint="w57">
          <Heading title="Мэдээлэл" />
          <div className={s.card} data-reveal="" data-fx="card">
            {d.notePhoto && <img src={d.notePhoto} alt="" loading="lazy" />}
            {d.noteTitle.trim() && <h3>{d.noteTitle}</h3>}
            <p className={s.pre}>{d.note}</p>
          </div>
        </Section>
      )}

      {empty("program")}
      {has("program") && (
        <Section block="program" tint="w0">
          <Heading title="Хөтөлбөр" note={c.words.program} />
          <ul className={s.schedule} data-reveal="" data-fx="steps">
            {program.map((x, i) => <li key={i}><time>{x.time}</time><span>{x.title}</span></li>)}
          </ul>
        </Section>
      )}

      {empty("letter")}
      {has("letter") && (
        <section data-block="letter" className={s.letterWrap}>
          <div className={s.paper} data-reveal="" data-fx="write">
            <div><div><p className={s.handwriting}>{d.letter.split("\n").map((line, i) => <span key={i} style={{ "--i": i } as CSSProperties}>{line || "\u00a0"}</span>)}</p></div></div>
          </div>
        </section>
      )}

      {d.show.rsvp && (
        <Section block="rsvp" tint="w0">
          <Heading title="Ирэх эсэх" note={c.words.rsvp} />
          <div className={s.answer} data-reveal="" data-fx="card">
            <p className={s.couple}><Joined items={names} by={s.heart} /></p>
            <hr />
            {day && <p>{day.y} оны {day.m} сарын {day.d}<br />{WEEKDAYS[day.weekday]} гараг{d.time && `, ${d.time}`}</p>}
            {place && <p style={{ marginTop: 16 }}>{place}</p>}
            <Popup trigger="Хариу өгөх" title="Ирэх эсэх"><RsvpForm slug={slug} sides={c.couple} /></Popup>
          </div>
        </Section>
      )}

      {empty("reception")}
      {has("reception") && (
        <Section block="reception" tint="w0">
          <Heading title="Хүлээн авалт" />
          <div className={s.party} data-reveal="">
            {partyWhen && <p className={s.tint}>{partyWhen}</p>}
            {party.venue.trim() && <p>{party.venue}</p>}
            {party.address.trim() && <p className={s.soft}>{party.address}</p>}
          </div>
          {party.text.trim() && <p className={`${s.pre} ${s.partyText}`} data-reveal="">{party.text}</p>}
          {party.photo && <img src={party.photo} alt="Очих замын бүдүүвч" loading="lazy" className={s.sketch} data-reveal="" data-fx="open" />}
          {(party.address.trim() || party.venue.trim()) && (
            <a className={`${s.button} ${s.pale}`} style={{ marginTop: 32 }} target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([party.venue, party.address].filter(Boolean).join(", "))}`}>
              <Icon name="pin" size={18} />Зам заалгах
            </a>
          )}
        </Section>
      )}

      {empty("links")}
      {has("links") && (
        <div data-block="links">
          {links.map((x, i) => (
            <section key={i} className={`${s.extra} ${i % 2 ? s.dark : ""}`}>
              <Star className={s.star} />
              {x.title.trim() && <h2 data-reveal="" data-fx="heading"><span>{x.title}</span></h2>}
              {x.text.trim() && <p className={s.pre} data-reveal="">{x.text}</p>}
              <div data-reveal=""><a className={s.button} href={x.url} target="_blank" rel="noreferrer nofollow">{x.label.trim() || "Нээх"}</a></div>
            </section>
          ))}
        </div>
      )}

      {empty("wreath")}
      {has("wreath") && (
        <section data-block="wreath" className={s.count}>
          <div className={s.wreath} data-reveal="" data-fx="draw"><Wreath /><p><DaysLeft date={d.date} /></p></div>
          {d.wreath.trim() && <p className={s.pre} data-reveal="">{d.wreath}</p>}
          <div data-reveal=""><CalendarButton slug={slug} /></div>
        </section>
      )}

      {empty("ending")}
      {has("ending") && (
        <section data-block="ending" className={s.ending}>
          {d.endingPhoto && <img src={d.endingPhoto} alt="" loading="lazy" />}
          {d.endingText.trim() && <p className={s.pre} data-reveal="">{d.endingText}</p>}
        </section>
      )}

      {/* Засварын хуудасны хаяг нууц түлхүүртэй тул тэнд хуваалцах товч гаргахгүй. */}
      {!editing && (
        <div className={s.share} data-block="share">
          <ShareButton title={invitationTitle(c, d)} />
          <CopyLink />
          <p className={s.maker}><Link href="/" prefetch={false}>{SITE_NAME}</Link></p>
        </div>
      )}
    </article>
  );
}
