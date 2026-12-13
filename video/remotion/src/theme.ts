import { loadFont } from "@remotion/fonts";
import { staticFile, Easing, interpolate } from "remotion";

export const C = { night: "#0B1530", night2: "#121E3E", night3: "#1C2A52", sun: "#FFC53D", rx: "#3DDC97", paper: "#F3F5FA", on: "#E8ECF7", on2: "#A3AECA", bad: "#C92A30" };
export const ST = ["#2456F0", "#0E7C86", "#7A4FD1", "#C2410C", "#0A7F57", "#B7791F"];
export const SANS = "Jakarta", MONO = "JBMono";
export const fontsReady = Promise.all([
  loadFont({ family: SANS, url: staticFile("plus-jakarta-sans-latin-500-normal.woff2"), weight: "500" }),
  loadFont({ family: SANS, url: staticFile("plus-jakarta-sans-latin-700-normal.woff2"), weight: "700" }),
  loadFont({ family: SANS, url: staticFile("plus-jakarta-sans-latin-800-normal.woff2"), weight: "800" }),
  loadFont({ family: MONO, url: staticFile("jetbrains-mono-latin-700-normal.woff2"), weight: "700" }),
]);
const E = Easing.bezier(0.16, 1, 0.3, 1);
/** Entrada: opacitat i desplaçament (frames relatius a l'escena). */
export const enter = (f: number, at: number, len = 14) => ({
  opacity: interpolate(f, [at, at + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: E }),
  translate: interpolate(f, [at, at + len], ["0px 28px", "0px 0px"], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: E }),
});
export const fade = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: E });
