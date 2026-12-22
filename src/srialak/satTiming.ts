// Timeline derived from the VO durations (seconds) measured on the farm (edge-tts en-IN-PrabhatNeural).
export const SAT_DURS = [3.825, 7.303, 3.457, 5.985, 4.268, 4.839];
const fr = (s: number) => Math.round(s * 30);
const d = SAT_DURS.map(fr);
const A = 0;
const B = A + 52 + d[0] + 18;
const C = B + Math.max(14 + d[1] + 45, 175);
const D = C + Math.max(14 + d[2] + 25, 150);
const E = D + Math.max(14 + d[3] + 20, 210);
const F = E + Math.max(14 + d[4] + 20, 150);
const END = F + Math.max(16 + d[5] + 30, 165);
export const SAT_SCN = { A, B, C, D, E, F, END };
export const SAT_VO_AT = [52, B + 14, C + 14, D + 14, E + 14, F + 16];
/** scene-B slam frames (local): AIRPORT / IT / INFRA / "taking off" line, paced on VO1 */
export const SAT_B_HITS = [14 + fr(SAT_DURS[1] * 0.27), 14 + fr(SAT_DURS[1] * 0.55), 14 + fr(SAT_DURS[1] * 0.78), 14 + d[1] + 8];
