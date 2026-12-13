import React from "react";
import { Composition, Folder, delayRender, continueRender } from "remotion";
import { Briefing, FPS, briefingFrames } from "./Briefing";
import { IncidentIntro, IncProps } from "./IncidentIntro";
import { fontsReady } from "./theme";

const h = delayRender("fonts"); fontsReady.then(() => continueRender(h));

export const INCS: Record<string, IncProps> = {
  inc1: { no: "INC-01", title: "Caiguda a Vic", place: "Domicili · Vic (Osona)", time: "10:42", prio: "Mitjana", img: "inc1.webp", lines: ["On és i a quina regió sanitària?", "Urgència o emergència?", "Què fem si la situació canvia?"] },
  inc2: { no: "INC-02", title: "Excursionista al Montseny", place: "Corriol del Montseny", time: "16:05", prio: "Mitjana", img: "p1-excursionista.webp", lines: ["Com arriba la seva veu al CCE?", "Com sabem on és?", "Quin recurs és el més proper?"] },
  inc3: { no: "INC-03", title: "La Bravo 727 a la Ronda de Dalt", place: "Ronda de Dalt · Vall d’Hebron", time: "08:17", prio: "Mitjana", img: "s3-23.webp", lines: ["Descodifica l’activació de CECOS", "Parla en codi 3 a cada fase", "Demana el trasllat sense improvisar"] },
  inc4: { no: "INC-04", title: "Vehicle bolcat a la C-58", place: "C-58 sentit Vallès · Montcada i Reixac", time: "13:28", prio: "Alta", img: "inc4.webp", lines: ["Ubicació incerta: ±1.200 m", "Incident multisectorial", "La situació evoluciona"] },
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Briefing" component={Briefing} fps={FPS} width={1280} height={720} durationInFrames={briefingFrames()} defaultProps={{ narration: "" }} />
    <Folder name="Incidents">
      {Object.entries(INCS).map(([id, p]) => (
        <Composition key={id} id={id} component={IncidentIntro} fps={FPS} width={1280} height={720} durationInFrames={({ inc1: 24, inc2: 18, inc3: 12, inc4: 24 } as Record<string, number>)[id] * FPS} defaultProps={{ ...p, audio: `${id}-call.mp3` }} />
      ))}
    </Folder>
  </>
);
