import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade as fadeT } from "@remotion/transitions/fade";
import { Audio } from "@remotion/media";
import { C, ST, SANS, MONO, enter, fade } from "./theme";
import { Ring } from "./Ring";

export const FPS = 25;
/** Text de cada escena (narració i subtítols) i durada en segons. */
export const SCENES: { id: string; sec: number; say: string }[] = [
  { id: "title", sec: 7, say: "Benvinguda i benvingut al Torn 112. Avui faràs un torn complet en un centre coordinador." },
  { id: "room", sec: 7.6, say: "A la sala hi ha sis llocs de treball: del centre coordinador i el 112, fins al Codi 3 del SEM." },
  { id: "levels", sec: 13, say: "A cada lloc, primer llegiràs les fitxes de teoria de les presentacions de classe. Després superaràs tres reptes: recorda, classifica i aplica. L’anell de cada lloc s’omple amb els estats de l’EMBARCAT." },
  { id: "help", sec: 10, say: "Si t’encalles, demana una pista o obre la fitxa de codis, però compte: si hi ha una pregunta oberta, cada ajuda resta cinc punts." },
  { id: "queue", sec: 8, say: "Quan completis llocs de treball, s’obriran incidents reals a la cua: trucades, ràdio i decisions." },
  { id: "end", sec: 7.8, say: "Al final, descarrega l’informe i lliura’l a Classroom. Comencem el torn!" },
];
const T = 12; // frames de transició
export const briefingFrames = () => SCENES.reduce((a, s) => a + Math.round(s.sec * FPS), 0) - T * (SCENES.length - 1);

const base: React.CSSProperties = { backgroundColor: C.night, color: C.on, fontFamily: SANS, padding: "70px 90px" };
const Kicker: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ fontSize: 28, fontWeight: 700, color: C.sun }}>{children}</div>;

const Title: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ ...base, justifyContent: "center" }}>
      <Img src={staticFile("ud1-sala.webp")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.28 }} />
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 48 }}>
        <div style={{ scale: interpolate(f, [0, 30], [0.6, 1], { extrapolateRight: "clamp" }) }}><Ring size={220} color={C.sun} lit={interpolate(f, [10, 70], [0, 5.99], { extrapolateRight: "clamp", extrapolateLeft: "clamp" })} /></div>
        <div>
          <div style={{ ...enter(f, 8), fontSize: 30, fontWeight: 700, color: C.on2 }}>Teleemergències · TES 1AA</div>
          <div style={{ ...enter(f, 14), fontSize: 132, fontWeight: 800, letterSpacing: "-0.045em", lineHeight: 1 }}>Torn 112</div>
          <div style={{ ...enter(f, 24), fontSize: 38, fontWeight: 600, color: C.sun, marginTop: 10 }}>Repàs general de la UD1 i la UD2</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const NAMES = ["El CCE i el 112", "Tecnologia i models de CCE", "Senyals, canals i telefonia", "Ràdio i llenguatge radiofònic", "Geolocalització", "Codi 3 i INTERCO"];
const Room: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={base}>
      <div style={enter(f, 0)}><Kicker>La sala de coordinació</Kicker></div>
      <div style={{ ...enter(f, 6), fontSize: 64, fontWeight: 800, letterSpacing: "-0.03em", marginTop: 6 }}>Sis llocs de treball</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22, marginTop: 40 }}>
        {NAMES.map((n, i) => (
          <div key={n} style={{ ...enter(f, 14 + i * 8), display: "flex", alignItems: "center", gap: 22, padding: "16px 22px", borderRadius: 14, background: C.night2, borderLeft: `6px solid ${ST[i]}` }}>
            <Ring size={74} color={ST[i]} lit={0} label={String(i + 1)} />
            <div style={{ fontSize: 34, fontWeight: 700 }}>{n}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const STATES = ["Mobilitzat", "Assistència", "Transport", "Arribada", "Transferit"];
const STEPS = ["Fitxes de teoria", "1 · Recorda", "2 · Classifica", "3 · Aplica", "Domini ≥ 75 %"];
const Levels: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  const lit = interpolate(f, [1 * fps, 9 * fps], [0, 5.99], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={base}>
      <div style={enter(f, 0)}><Kicker>A cada lloc de treball</Kicker></div>
      <div style={{ ...enter(f, 6), fontSize: 64, fontWeight: 800, letterSpacing: "-0.03em", marginTop: 6 }}>Llegeix, practica i aplica</div>
      <div style={{ display: "flex", alignItems: "center", gap: 70, marginTop: 50 }}>
        <Ring size={300} color={ST[0]} lit={lit} label="E1" />
        <div style={{ display: "grid", gap: 18 }}>
          {STATES.map((s, k) => (
            <div key={s} style={{ display: "flex", alignItems: "baseline", gap: 24, opacity: lit > k ? 1 : 0.35 }}>
              <span style={{ fontFamily: MONO, fontSize: 30, color: k === 4 ? C.rx : C.sun, width: 250 }}>{s}</span>
              <span style={{ fontSize: 36, fontWeight: 700 }}>{STEPS[k]}</span>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Help: React.FC = () => {
  const f = useCurrentFrame();
  const box = (at: number): React.CSSProperties => ({ ...enter(f, at), padding: "28px 32px", borderRadius: 18, background: C.night2, flex: 1 });
  return (
    <AbsoluteFill style={base}>
      <div style={enter(f, 0)}><Kicker>Ajudes</Kicker></div>
      <div style={{ ...enter(f, 6), fontSize: 64, fontWeight: 800, letterSpacing: "-0.03em", marginTop: 6 }}>Pistes i fitxa de codis</div>
      <div style={{ display: "flex", gap: 30, marginTop: 50 }}>
        <div style={box(14)}><div style={{ fontSize: 40, fontWeight: 800 }}>Pista</div><div style={{ fontSize: 30, color: C.on2, marginTop: 10 }}>Recordatori de la fitxa, pista focalitzada i descart.</div><div style={{ fontFamily: MONO, fontSize: 56, color: C.sun, marginTop: 18 }}>−5</div></div>
        <div style={box(24)}><div style={{ fontSize: 40, fontWeight: 800 }}>Fitxa de codis</div><div style={{ fontSize: 30, color: C.on2, marginTop: 10 }}>Codi 3, INTERCO, frases, Q, 10 i RS.</div><div style={{ fontFamily: MONO, fontSize: 56, color: C.sun, marginTop: 18 }}>3.23 · R5 S5</div></div>
      </div>
      <div style={{ ...enter(f, 60), fontSize: 30, marginTop: 30, color: C.on2 }}>Encert +10 · error −3 · cada 3 encerts seguits +15</div>
    </AbsoluteFill>
  );
};

const INCS = [["INC-01", "Caiguda a Vic"], ["INC-02", "Excursionista al Montseny"], ["INC-03", "La Bravo 727 a la Ronda de Dalt"], ["INC-04", "Vehicle bolcat a la C-58"]];
const Queue: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={base}>
      <div style={enter(f, 0)}><Kicker>Cua d’incidents</Kicker></div>
      <div style={{ ...enter(f, 6), fontSize: 64, fontWeight: 800, letterSpacing: "-0.03em", marginTop: 6 }}>Casos que es desbloquegen</div>
      <div style={{ display: "grid", gap: 18, marginTop: 40 }}>
        {INCS.map(([no, t], i) => {
          const open = f > (1.5 + i * 1.2) * fps;
          return (
            <div key={no} style={{ ...enter(f, 12 + i * 6), display: "flex", alignItems: "center", gap: 26, padding: "16px 24px", borderRadius: 14, background: open ? "#fff" : C.night2, color: open ? C.night : C.on2 }}>
              <span style={{ fontFamily: MONO, fontSize: 28, padding: "4px 12px", borderRadius: 8, background: open ? C.night : C.night3, color: open ? C.sun : C.on2 }}>{no}</span>
              <span style={{ fontSize: 36, fontWeight: 700, flex: 1 }}>{t}</span>
              <span style={{ fontSize: 26, fontWeight: 800, color: open ? "#0A7F57" : C.on2 }}>{open ? "Obert" : "Bloquejat"}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const End: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ ...base, justifyContent: "center", alignItems: "flex-start" }}>
      <div style={enter(f, 0)}><Kicker>Informe i lliurament</Kicker></div>
      <div style={{ ...enter(f, 6), fontSize: 80, fontWeight: 800, letterSpacing: "-0.035em", marginTop: 8, lineHeight: 1.05 }}>Descarrega el PDF<br />i lliura’l a Classroom</div>
      <div style={{ ...enter(f, 22), display: "flex", gap: 20, marginTop: 40, fontSize: 32, fontWeight: 700 }}>
        <span style={{ padding: "12px 22px", borderRadius: 12, background: C.sun, color: C.night }}>Nota 1–10</span>
        <span style={{ padding: "12px 22px", borderRadius: 12, background: C.night2 }}>Criteris RA1 i RA2</span>
        <span style={{ padding: "12px 22px", borderRadius: 12, background: C.night2 }}>Codi de verificació</span>
      </div>
      <div style={{ opacity: fade(f, 70, 95), fontSize: 30, color: C.on2, marginTop: 50 }}>Dissenyada per Rubén Vallejo · Institut d’FP Sanitària Vall d’Hebron</div>
    </AbsoluteFill>
  );
};

const COMP: Record<string, React.FC> = { title: Title, room: Room, levels: Levels, help: Help, queue: Queue, end: End };
export const Briefing: React.FC<{ narration?: string }> = ({ narration }) => (
  <AbsoluteFill style={{ backgroundColor: C.night }}>
    <TransitionSeries>
      {SCENES.flatMap((s, i) => {
        const Comp = COMP[s.id];
        const seq = (
          <TransitionSeries.Sequence key={s.id} name={s.id} durationInFrames={Math.round(s.sec * FPS)}>
            <Comp />
          </TransitionSeries.Sequence>
        );
        return i < SCENES.length - 1 ? [seq, <TransitionSeries.Transition key={s.id + "-t"} presentation={fadeT()} timing={linearTiming({ durationInFrames: T })} />] : [seq];
      })}
    </TransitionSeries>
    {narration ? <Audio src={staticFile(narration)} /> : null}
  </AbsoluteFill>
);
