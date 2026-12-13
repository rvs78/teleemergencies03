import React from "react";
import { C } from "./theme";
/** Anell de 5 segments (estats de l'EMBARCAT). lit: segments encesos (pot ser fraccionari). */
export const Ring: React.FC<{ size: number; color: string; lit: number; label?: string }> = ({ size, color, lit, label }) => {
  const r = 26, Cc = 2 * Math.PI * r, seg = Cc / 5;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      {[0, 1, 2, 3, 4].map((k) => (
        <circle key={k} cx={32} cy={32} r={r} fill="none" stroke={k < Math.floor(lit) ? (k === 4 ? C.rx : color) : C.night3} strokeWidth={6}
          strokeDasharray={`${seg - 3} ${Cc - seg + 3}`} strokeDashoffset={-k * seg} transform="rotate(-90 32 32)" />
      ))}
      {label ? <text x={32} y={38} textAnchor="middle" fontFamily="Jakarta" fontWeight={800} fontSize={17} fill={C.on}>{label}</text> : null}
    </svg>
  );
};
