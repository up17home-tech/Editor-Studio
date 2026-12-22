// GrowthX talking-head demo data: captions (romanized Hinglish, timed from a farm faster-whisper pass), background plan
// (their real SPJ Vedatam photos), stat cards (facts only from their own reel caption).
export const DG_FRAMES = Math.round(66.06 * 24);
export const CAPS: { s: number; e: number; t: string }[] = [
  { s: 0.62, e: 2.1, t: "Hey Archit, dekho" },
  { s: 2.1, e: 3.68, t: "ek commercial property hai" },
  { s: 3.7, e: 5.0, t: "jo possession se pehle bhi" },
  { s: 5.0, e: 6.4, t: "₹30,000 monthly return" },
  { s: 6.4, e: 7.28, t: "de rahi hai" },
  { s: 7.3, e: 9.4, t: "Accha, kitna investment karna padega?" },
  { s: 9.56, e: 11.06, t: "Total ₹60 lakh ka investment" },
  { s: 11.08, e: 13.25, t: "aur abhi ₹30 lakh upfront dena hai" },
  { s: 13.3, e: 15.0, t: "Aur ye property hai kahan?" },
  { s: 15.56, e: 17.8, t: "Vedatam, Sector 14, Old Gurgaon" },
  { s: 17.84, e: 20.4, t: "Haldiram jaise brands bhi yahan hain" },
  { s: 20.48, e: 21.65, t: "Aur itna hi nahi," },
  { s: 21.7, e: 23.22, t: "possession ke baad 3 saal ke liye" },
  { s: 23.26, e: 25.2, t: "7% ki lease guarantee bhi hai" },
  { s: 25.3, e: 26.6, t: "Iska potential catchment" },
  { s: 26.62, e: 28.24, t: "around 5 lakh people" },
  { s: 28.26, e: 30.0, t: "aur 22–23 sectors" },
  { s: 30.04, e: 32.2, t: "ye ek destination project hai" },
  { s: 32.24, e: 34.08, t: "Retail shops, restaurants, food court" },
  { s: 34.1, e: 35.6, t: "aur multiplex bhi planned hai" },
  { s: 35.66, e: 37.42, t: "Sector 14 ki parking problem" },
  { s: 37.44, e: 38.66, t: "to tum jaante ho" },
  { s: 38.68, e: 40.0, t: "aur Vedatam mein" },
  { s: 40.02, e: 41.3, t: "1,100+ car parking" },
  { s: 41.3, e: 42.45, t: "ki space di ja rahi hai" },
  { s: 42.5, e: 45.28, t: "Aur rental price?" },
  { s: 45.3, e: 48.0, t: "₹230 – 250 per sq ft" },
  { s: 48.1, e: 50.0, t: "Really Archit? Itna zyada!" },
  { s: 57.12, e: 58.96, t: "Agar aapko bhi Vedatam ka" },
  { s: 58.98, e: 60.56, t: "complete breakdown chahiye" },
  { s: 60.58, e: 63.7, t: "to comment karo “VEDATAM”" },
];
export const BG_PLAN: { s: number; src: string }[] = [
  { s: 0, src: "growthx/dg/spj3.jpg" },
  { s: 7.1, src: "growthx/dg/spj2.jpg" },
  { s: 13.05, src: "growthx/dg/spj7.jpg" },
  { s: 20.48, src: "growthx/dg/spj4.jpg" },
  { s: 25.15, src: "growthx/dg/spj5.jpg" },
  { s: 35.42, src: "growthx/dg/spj2.jpg" },
  { s: 42.62, src: "growthx/dg/spj6.jpg" },
  { s: 53.95, src: "growthx/dg/spj3.jpg" },
];
export const CARDS: { s: number; e: number; big: string; small: string }[] = [
  { s: 4.8, e: 7.3, big: "₹30,000/month", small: "RETURN TILL POSSESSION" },
  { s: 9.6, e: 13.25, big: "₹60 LAKH", small: "TOTAL · ₹30 LAKH UPFRONT" },
  { s: 15.4, e: 20.4, big: "SECTOR 14", small: "OLD GURGAON" },
  { s: 21.7, e: 25.2, big: "7% LEASE", small: "GUARANTEED · 3 YEARS POST-POSSESSION" },
  { s: 26.6, e: 31.6, big: "~5 LAKH", small: "CATCHMENT · 22–23 SECTORS" },
  { s: 32.24, e: 35.6, big: "MULTIPLEX", small: "RETAIL · RESTAURANTS · FOOD COURT" },
  { s: 40.0, e: 42.45, big: "1,100+", small: "CAR PARKING" },
  { s: 45.3, e: 48.0, big: "₹230–250", small: "PER SQ FT · RENTAL POTENTIAL" },
];
/** Colour-flash transition frames baked into the original reel (person tinted for ~0.2-0.4 s): covered by a white flash. */
export const FLASHES: [number, number][] = [
  [6.86, 7.35], [9.02, 9.52], [12.81, 13.35], [14.86, 15.4], [17.44, 17.98], [24.77, 25.27], [34.98, 35.52], [42.23, 42.73], [47.6, 48.14], [53.52, 54.06],
];
