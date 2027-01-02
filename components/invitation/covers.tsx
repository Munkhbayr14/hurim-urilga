import { Fragment, type CSSProperties, type ReactNode } from "react";
import { CATEGORIES, hostNames } from "@/lib/categories";
import { dotDate, parts, WEEKDAYS } from "@/lib/date";
import { FONTS, fontVars } from "@/lib/fonts";
import { TEMPLATES, type Layout, type TemplateId } from "@/lib/templates";
import { TONES } from "@/lib/tones";
import type { InvitationData } from "@/lib/types";
import s from "./covers.module.css";
import { Balloons, CoupleDoodle, Joined, Khadag, Letters, Ribbon, ScissorsDoodle, SnowScene, Ulzii } from "./ornaments";

type View = {
  names: string[];
  line: string;
  /** 2027.06.19 */
  date: string;
  /** 2027.06.19, 15:00 */
  when: string;
  weekday: string;
  time: string;
  venue: string;
  cover: string;
  second: string;
};

function view(id: TemplateId, d: InvitationData): View {
  const c = CATEGORIES[TEMPLATES[id].category];
  return {
    names: hostNames(c, d),
    line: d.coverLine,
    date: d.date ? dotDate(d.date) : c.day,
    when: d.date ? [dotDate(d.date), d.time].filter(Boolean).join(", ") : c.day,
    weekday: d.date ? WEEKDAYS[parts(d.date).weekday] : "",
    time: d.time,
    venue: [d.venue.name, d.venue.hall].filter(Boolean).join(", ") || c.place,
    cover: d.coverPhoto,
    second: d.secondPhoto || d.coverPhoto,
  };
}

/** Дээд мөр хөгжмийн товчны хажууд багтах өргөн */
const TOP = 64;

/** Урт бичгийг мөрөнд нь багтаах үсгийн хэмжээ. em = фонтын нэг тэмдэгтийн дундаж өргөн. */
const fit = (text: string | string[], max: number, em: number, room = 84) => {
  const longest = Math.max(1, ...(typeof text === "string" ? text.split("\n") : text).map((x) => x.length));
  return `${Math.min(max, room / (longest * em)).toFixed(2)}cqw`;
};

const Img = ({ src, className = s.photo }: { src: string; className?: string }) =>
  src ? <img src={src} alt="" className={className} /> : <span className={`${className} ${s.blank}`} />;

/** Нүүрний бичиг дарааллаараа тодорно: нэр 0, огноо 1, газар 2, бусад үг 3. Хөдөлгөөн нь invitation.module.css-д. */
const L = ({ n, children }: { n: 0 | 1 | 2 | 3; children: ReactNode }) => <span data-line={n}>{children}</span>;

/** "Ананд · Мишээл" */
const Names = ({ v }: { v: View }) => <L n={0}><Joined items={v.names} by={s.dot} /></L>;

/** Нэг мөрөнд: "Тэнгис & Солонго" */
const Row = ({ v, max = 8, em = 0.68, className = "", joint = " & " }: { v: View; max?: number; em?: number; className?: string; joint?: string }) => {
  const text = v.names.join(joint);
  return <p data-line={0} className={`${s.line} ${className}`} style={{ fontSize: fit(text, max, em) }}>{text}</p>;
};

const Hearts = ({ v }: { v: View }) => (
  <p data-line={0} className={s.small}><Joined items={v.names} by={s.heart} /></p>
);

const When = ({ v }: { v: View }) => <p className={s.small}><L n={1}>{v.when}</L><br /><L n={2}>{v.venue}</L></p>;

/** Хальсны кадрын дугаар. Сум нь зураас: iPhone "▶" тэмдэгтийг emoji болгодог. */
const FrameNo = ({ n }: { n: string }) => <span><i className={s.arrow} />{n}</span>;

const layouts: Record<Layout, (v: View) => ReactNode> = {
  film: (v) => (
    <>
      <div className={s.frames}><Img src={v.cover} /><Img src={v.second} /></div>
      <p className={`${s.edge} ${s.left}`}><span data-line={1}>{v.date}</span><span data-line={1}>{[v.weekday, v.time].filter(Boolean).join(" · ")}</span><FrameNo n="12А" /></p>
      <p className={`${s.edge} ${s.right}`}><FrameNo n="13А" /><span data-line={0}>{v.names.join(" & ")}</span><FrameNo n="12А" /></p>
    </>
  ),
  twin: (v) => (
    <>
      <div className={s.pair}><Img src={v.cover} /><Img src={v.second} /></div>
      <Row v={v} max={5.8} className={s.caps} />
      <p data-line={3} className={s.quote}>{v.line}</p>
      <p data-line={1} className={s.small}>{v.when}</p>
    </>
  ),
  ribbon: (v) => (
    <>
      <Img src={v.cover} className={s.fill} />
      <div className={s.shade} />
      <Ribbon className={s.strokes} />
      <div className={s.middle}>
        <p data-line={3} className={`${s.hand} ${s.pre}`} style={{ fontSize: fit(v.line, 10, 0.5) }}>{v.line}</p>
        <p className={s.small}><Joined items={[<Names key="names" v={v} />, <L key="date" n={1}>{v.date}</L>]} by={s.bar} line={1} /></p>
        <p data-line={2} className={s.small}>{v.venue}</p>
      </div>
    </>
  ),
  arch: (v) => (
    <>
      <p data-line={3} className={s.thin} style={{ fontSize: fit(v.line, 11, 0.62, TOP) }}>{v.line}</p>
      <div className={s.dome}><Img src={v.cover} /></div>
      <p className={s.small}><Names v={v} /><br /><L n={1}>{v.when}</L></p>
    </>
  ),
  window: (v) => (
    <>
      <div className={s.dome}><Img src={v.cover} /></div>
      <p data-line={3} className={`${s.hand} ${s.pre}`} style={{ fontSize: fit(v.line, 9.6, 0.5) }}>{v.line}</p>
      <p className={s.small}><Names v={v} /><br /><L n={1}>{v.when}</L></p>
    </>
  ),
  calm: (v) => (
    <>
      <p data-line={0} className={s.spread} style={{ fontSize: fit(v.names, 5.6, 0.62, 31) }}>
        <span>{v.names[0]}</span>{v.names[1] && <><i>&</i><span>{v.names[1]}</span></>}
      </p>
      <div className={s.tall}><Img src={v.cover} /></div>
      <p className={s.small}><L n={1}><span className={s.dash}>{v.date}{v.time && <><i />{v.time}</>}</span></L><br /><L n={2}>{v.venue}</L></p>
    </>
  ),
  ruled: (v) => (
    <>
      <Row v={v} max={6} className={s.caps} />
      <hr />
      <When v={v} />
      <div className={s.base}><Img src={v.cover} /></div>
    </>
  ),
  letter: (v) => (
    <div className={s.sheet}>
      <p data-line={3} className={`${s.thin} ${s.pre}`} style={{ fontSize: fit(v.line, 7.6, 0.6, 74) }}>{v.line}</p>
      <div className={s.tall}><Img src={v.cover} /></div>
      <Hearts v={v} />
      <When v={v} />
    </div>
  ),
  plain: (v) => (
    <>
      <div className={s.stack} style={{ fontSize: fit(v.names, 9, 0.62, 76) }}>{v.names.map((n, i) => <Fragment key={i}>{i > 0 && <span data-line={0}>&amp;</span>}<p data-line={0}>{n}</p></Fragment>)}</div>
      <p className={s.small}><L n={1}>{v.when}</L><br /><L n={2}>{v.venue}</L></p>
    </>
  ),
  meadow: (v) => (
    <>
      <Img src={v.cover} className={s.fill} />
      <div className={s.shade} />
      <Row v={v} max={v.names.length > 1 ? 8 : 11} className={s.thin} />
      <div>{v.line && <p data-line={3} className={s.small}>{v.line}</p>}<When v={v} /></div>
    </>
  ),
  round: (v) => (
    <>
      <p data-line={0} className={s.thin} style={{ fontSize: fit(v.names, 10.5, 0.62, TOP) }}>{v.names[0]}</p>
      <div className={s.oval}>
        <p data-line={1} className={`${s.side} ${s.left}`} style={{ fontSize: `min(${fit(v.when, 4.1, 0.5, 98)}, 2.4cqh)` }}>{v.when}</p>
        <Img src={v.cover} />
        <p data-line={2} className={`${s.side} ${s.right}`} style={{ fontSize: `min(${fit(v.venue, 4.1, 0.5, 98)}, 2.4cqh)` }}>{v.venue}</p>
      </div>
      {v.names[1] && <p data-line={0} className={s.thin} style={{ fontSize: fit(v.names, 10.5, 0.62, TOP) }}>{v.names[1]}</p>}
    </>
  ),
  curve: (v) => (
    <>
      <div className={s.top}><Img src={v.cover} /></div>
      <div className={s.hill}>{v.line && <p data-line={3} className={s.small}>{v.line}</p>}<Hearts v={v} /><When v={v} /></div>
    </>
  ),
  script: (v) => (
    <>
      <Img src={v.cover} className={s.fill} />
      <div className={s.shade} />
      <p data-line={3} className={`${s.hand} ${s.pre}`} style={{ fontSize: fit(v.line, 15, 0.5) }}>{v.line}</p>
      <div><p className={s.small}><Names v={v} /></p><When v={v} /></div>
    </>
  ),
  half: (v) => (
    <>
      <div className={s.top}><Img src={v.cover} /><div className={s.shade} /><Row v={v} max={6.8} className={s.caps} /></div>
      <div className={s.words}><p data-line={3} className={s.pre}>{v.line}</p><When v={v} /></div>
    </>
  ),
  poster: (v) => (
    <>
      <Img src={v.cover} className={s.fill} />
      <div className={s.shade} />
      <p className={s.ends}><span data-line={1}>{v.date}</span><span data-line={1}>{v.time}</span></p>
      <div>
        <p data-line={3} className={`${s.thin} ${s.pre}`} style={{ fontSize: fit(v.line, 10.5, 0.6, 82) }}>{v.line}</p>
        <p className={s.ends}>{v.names.map((n, i) => <span key={i} data-line={0}>{n}</span>)}{v.names.length < 2 && <span data-line={2}>{v.venue}</span>}</p>
      </div>
    </>
  ),
  sketch: (v) => (
    <>
      <p data-line={3} style={{ fontSize: fit(v.line, 6.6, 0.62, TOP) }}>{v.line}</p>
      <div className={s.taped}>
        <p data-line={0} style={{ fontSize: fit(v.names, 9, 0.62, 62) }}>{v.names[0]}</p>
        <CoupleDoodle className={s.doodle} />
        {v.names[1] && <p data-line={0} style={{ fontSize: fit(v.names, 9, 0.62, 62) }}>{v.names[1]}</p>}
      </div>
      <p className={s.note}><L n={1}>{v.when}</L><br /><L n={2}>{v.venue}</L></p>
    </>
  ),
  bloom: (v) => {
    // Эхний мөр нэрсийн дээр, үлдсэн нь доор сумны дээр гарна.
    const [top, ...rest] = v.line.split("\n");
    return (
      <>
        <div className={s.fill} data-photo=""><Img src={v.cover} /></div>
        <div className={s.shade} />
        <p data-line={3} className={s.small}>{top}</p>
        <div className={s.slant} data-names="" style={{ fontSize: fit(v.names, 10.4, 0.6, 78) }}>{v.names.map((n, i) => <Fragment key={i}>{i > 0 && <i>&amp;</i>}<p data-line={0}><Letters text={n} from={i * (v.names[0].length + 2)} /></p></Fragment>)}</div>
        <p className={s.small}><L n={1}>{v.when}</L><br /><L n={2}>{v.venue}</L></p>
        <p data-line={3} data-last="" className={s.small}>{rest.join(" ")}<svg viewBox="0 0 16 9" className={s.down} aria-hidden="true"><path d="m1 1 7 7 7-7" /></svg></p>
      </>
    );
  },
  silk: (v) => (
    <>
      <Khadag className={s.fill} viewBox="0 0 100 190" from={[-12, 62, 34, 40, 52, 132, 114, 84]} to={[-12, 122, 58, 176, 40, 78, 114, 142]} width={1.7} />
      <div>
        <p data-line={3} className={s.small}>{v.line}</p>
        <p data-line={0} className={s.thin} style={{ fontSize: fit(v.names, 11.5, 0.62), marginTop: "5cqw" }}>{v.names.join("\n")}</p>
      </div>
      <When v={v} />
    </>
  ),
  knot: (v) => (
    <>
      <div className={s.border} />
      <p data-line={3} className={s.small}>{v.line}</p>
      <Ulzii className={s.ulzii} ground="var(--ground)" />
      <p data-line={0} className={s.thin} style={{ fontSize: fit(v.names, 10.5, 0.62, 74) }}>{v.names.join("\n")}</p>
      <When v={v} />
    </>
  ),
  balloons: (v) => (
    <>
      <Balloons className={s.bunch} />
      <p data-line={3} className={s.note}>{v.line}</p>
      <p data-line={0} className={s.big} style={{ fontSize: fit(v.names, 11.5, 0.62) }}>{v.names.join("\n")}</p>
      <p className={s.note}><L n={1}>{v.when}</L><br /><L n={2}>{v.venue}</L></p>
    </>
  ),
  snowfall: (v) => (
    <>
      <SnowScene className={s.fill} />
      <div>
        <p data-line={3} className={`${s.hand} ${s.pre}`} style={{ fontSize: fit(v.line, 8, 0.5) }}>{v.line}</p>
        <Row v={v} max={9.5} className={s.thin} />
      </div>
      <When v={v} />
    </>
  ),
  scissors: (v) => (
    <>
      <p data-line={3} style={{ fontSize: fit(v.line, 6.4, 0.62, TOP) }}>{v.line}</p>
      <ScissorsDoodle className={s.doodle} />
      <p data-line={0} className={s.big} style={{ fontSize: fit(v.names, 11.5, 0.62) }}>{v.names.join("\n")}</p>
      <p className={s.note}><L n={1}>{v.when}</L><br /><L n={2}>{v.venue}</L></p>
    </>
  ),
};

export function Cover({ templateId, data }: { templateId: TemplateId; data: InvitationData }) {
  const t = TEMPLATES[templateId];
  const tone = TONES[data.tone || t.tone];
  const colors = { "--wash": tone.wash, "--button": tone.button, "--deep": tone.deep, ...fontVars(data.font) } as CSSProperties;
  return <div className={`${s.cover} ${s[t.layout]}`} style={colors} data-script={(data.font && FONTS[data.font].script) || undefined}><div className={s.layer}>{layouts[t.layout](view(templateId, data))}</div></div>;
}
