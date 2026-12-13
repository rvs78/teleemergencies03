import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { Audio } from "@remotion/media";
import { C, SANS, MONO, enter, fade } from "./theme";

export type IncProps = { no: string; title: string; place: string; time: string; prio: string; img: string; lines: string[]; audio?: string };
export const INC_SECONDS = 14;

/** Presentació d'un incident: fitxa CAD que es completa i preguntes clau. */
export const IncidentIntro: React.FC<IncProps> = ({ no, title, place, time, prio, img, lines, audio }) => {
  const f = useCurrentFrame(), { fps, durationInFrames } = useVideoConfig();
  const hi = prio === "Alta";
  const field = (label: string, value: string, at: number, mono = false) => (
    <div style={{ ...enter(f, at), display: "grid", gap: 2 }}>
      <span style={{ fontSize: 20, color: C.on2, fontWeight: 600 }}>{label}</span>
      <span style={{ fontSize: 30, fontWeight: 800, fontFamily: mono ? MONO : SANS }}>{value}</span>
    </div>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: C.night, color: C.on, fontFamily: SANS }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: "55%", height: "100%", overflow: "hidden" }}>
        <Img src={staticFile(img)} style={{ width: "100%", height: "100%", objectFit: "cover", scale: interpolate(f, [0, durationInFrames], [1.04, 1.14]), opacity: fade(f, 0, 18) }} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: "55%", height: "100%", background: "linear-gradient(90deg, rgba(11,21,48,0) 50%, #0B1530 99%)" }} />
      <div style={{ position: "absolute", left: 40, top: 40, opacity: interpolate(f % (1 * fps), [0, 6, 18, 25], [1, 1, 0.2, 1]), display: "flex", alignItems: "center", gap: 12,
        padding: "8px 16px", borderRadius: 10, background: hi ? C.bad : C.sun, color: hi ? "#fff" : C.night, fontWeight: 800, fontSize: 24 }}>Nou incident</div>
      <div style={{ position: "absolute", right: 60, top: 70, width: "42%", display: "grid", gap: 22 }}>
        <div style={{ ...enter(f, 6), fontFamily: MONO, fontSize: 34, color: C.sun }}>{no}</div>
        <div style={{ ...enter(f, 10), fontSize: 58, fontWeight: 800, lineHeight: 1.05, letterSpacing: "-0.03em" }}>{title}</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, padding: "20px 24px", borderRadius: 16, background: C.night2 }}>
          {field("Hora", time, 22, true)}{field("Prioritat inicial", prio, 28)}
          <div style={{ gridColumn: "1 / -1" }}>{field("Lloc", place, 34)}</div>
        </div>
        <div style={{ display: "grid", gap: 12, marginTop: 6 }}>
          {lines.map((l, i) => (
            <div key={l} style={{ ...enter(f, Math.round((4 + i * 2.2) * fps)), display: "flex", gap: 14, fontSize: 28, fontWeight: 700 }}>
              <span style={{ color: C.rx, fontFamily: MONO }}>▸</span><span>{l}</span>
            </div>
          ))}
        </div>
      </div>
      {audio ? <Audio src={staticFile(audio)} volume={0.9} /> : null}
    </AbsoluteFill>
  );
};
