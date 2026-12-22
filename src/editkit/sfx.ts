// Make Vision real-estate SFX pack (original, synthesized by scripts/sfx-re-pack.sh, safe for client work).
// Use: <Sequence from={f}><Audio src={staticFile(SFX.riser)} volume={0.5} /></Sequence>
export const SFX = {
  typing: "sfx/re/typing.wav",     // 1.2 s key run: price/address typing on screen
  uiPop: "sfx/re/ui-pop.wav",      // 0.16 s single blip: card/pin/icon pop-in
  uiPops: "sfx/re/ui-pops.wav",    // 1 s blip run: several UI cards animating in
  riser: "sfx/re/riser.wav",       // 3 s build, hard stop: land the reveal/drop ON its end (start = hit - 3 s)
  snap: "sfx/re/snap.wav",         // finger snap + room tail: hard cut / "just like that" transition
  uiRiser: "sfx/re/ui-riser.wav",  // 2 s shimmer: text/stat build, luxury sparkle
  woosh: "sfx/re/woosh.wav",       // 1.2 s sub "whoom" (peak at 0.45 s): drone/room transition, title slam
} as const;

// FUN / meme-style pack (original synths by scripts/sfx-fun-pack.sh; no meme audio reused). For funny agent reels, fails, reactions.
export const FUN = {
  fail: "sfx/fun/fail.wav",     // 2.9 s sad trombone (4 falling notes): mistake / bad deal
  boom: "sfx/fun/boom.wav",     // 1.3 s deep boom: shocked face, big reveal, price drop
  quack: "sfx/fun/quack.wav",   // 0.6 s double quack: silly moment
  crash: "sfx/fun/crash.wav",   // 0.9 s crash hit: "shocking" reaction
  bwong: "sfx/fun/bwong.wav",   // 1.3 s wobbly bass boing: rizz / smooth move / wink
  dundun: "sfx/fun/dundun.wav", // 3.8 s dun-dun-duuun: drama, plot twist
  slap: "sfx/fun/slap.wav",     // 0.5 s slap: wake-up call, hard truth
  faah: "sfx/fun/faah.wav",     // 1.6 s synth "f-aaah": frustration / disbelief
  alert: "sfx/fun/alert.wav",   // 0.7 s "!" sting: noticed something, hot deal alert
} as const;
