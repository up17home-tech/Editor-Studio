// Small 3D pictures that follow the captions (Microsoft Fluent Emoji, MIT; files in public/aibrief/pics).
// First rule that matches at a word wins, so put phrases and specific words first.
const R: [string, string][] = [
  ["talks? back|out loud|speak(ing|s)?|with a voice|answers out", "megaphone"], ["voice|microphone|dictation|say(ing)?", "studio_microphone"], ["listens?|hear|misheard", "ear"],
  ["(phone |voice |real )?calls?", "telephone_receiver"], ["typed|types?|typing", "keyboard"], ["comments?|chat|repl(y|ies)|message|conversation|answers?|talk(ing)?", "speech_balloon"],
  ["one button|click|tap", "backhand_index_pointing_up"], ["desktop app|desktop", "desktop_computer"], ["coding|code|terminal|developers?|laptop|software", "laptop"], ["on the web|websites?|browser|internet|online", "globe_showing_americas"],
  ["share your screen|broadcast|screens?", "desktop_computer"], ["phones?|mobile|iphone|android|whatsapp", "mobile_phone"], ["update|refresh|again|sync|loop|automat\\w*", "counterclockwise_arrows_button"],
  ["api keys?|keys?|passwords?", "key"], ["billing|credit cards?|payments?|subscription", "credit_card"], ["emails?|inbox|gmail", "e_mail"], ["private|privacy|locked", "locked"], ["hides?|hidden", "see_no_evil_monkey"],
  ["careful|warns?|warning|risks?|mistakes?|wrong", "warning"], ["second layer|safe(ty|r)?|secur\\w*|protect\\w*", "shield"], ["can't|cannot|never|blocked|banned", "no_entry"], ["not on|not available|fails?|failed", "cross_mark"], ["approv\\w*|permissions?", "raised_hand"], ["good news|celebrat\\w*", "party_popper"],
  ["delet\\w*|remove[sd]?", "wastebasket"], ["files?|folders?|documents?|pdfs?", "open_file_folder"], ["called claude\\.md|instructions|rules?|checklist|requirements", "clipboard"], ["first (draft|version)|writes?|write|drafts?|written", "memo"], ["fix\\w*|builds?|built|tools?|repair", "hammer_and_wrench"],
  ["plans?|pricing", "receipt"], ["free", "wrapped_gift"], ["enterprise|compan(y|ies)|business(es)?|office", "office_building"], ["teams?|clients?|customers?|people|users?|leads?", "busts_in_silhouette"], ["beta|tests?|experiment\\w*|research", "test_tube"],
  ["task|while it's still working|still working|minutes?|hours?|waiting|slow", "hourglass_not_done"], ["seconds?|quick|instant(ly)?", "stopwatch"], ["fast(er)?|speed|power\\w*|energy", "high_voltage"], ["looks? into|looking|search\\w*|find|finds|check", "magnifying_glass_tilted_left"], ["read|reads|reading", "open_book"], ["mixing them up|question|why|figuring|which", "thinking_face"],
  ["ideas?|imagine|tips?", "light_bulb"], ["launch\\w*|releas\\w*|new", "rocket"], ["important|exact", "bullseye"], ["cool part|amazing|wow|shock\\w*", "exploding_head"], ["news|headlines?|report(s|ed)?|press", "newspaper"], ["agents?|bots?|robots?", "robot"], ["models?|smart(er)?|think(s|ing)?|learn(s|ing)?|reason\\w*|memory", "brain"],
  ["save[sd]?|money|costs?|cheap\\w*|revenue|dollars?|price[sd]?|paid|pay|billions?|millions?", "money_bag"], ["grow(s|th|ing)?|increas\\w*|more|sales|higher", "chart_increasing"], ["drop(s|ped)?|decreas\\w*|lower|less|cold", "chart_decreasing"], ["data|numbers?|percent|results?|benchmarks?", "bar_chart"], ["calendar|today|tomorrow|week|weekly|daily|schedul\\w*|books?|appointments?", "calendar"],
  ["videos?|reels?|youtube", "clapper_board"], ["images?|photos?|pictures?", "framed_picture"], ["design\\w*|art", "artist_palette"], ["music|songs?|audio", "musical_note"], ["connect\\w*|links?|integrat\\w*", "link"], ["plugins?|skills?|extensions?|features?", "puzzle_piece"], ["settings?|workflows?|works?|runs?|working", "gear"],
  ["compare\\w*|versus|laws?|courts?|legal|rules", "balance_scale"], ["world|countr(y|ies)|global", "world_map"], ["homes?|houses?|property|realtors?|real estate", "house"], ["shops?|stores?|shopping|orders?", "shopping_cart"], ["schools?|students?|courses?", "graduation_cap"], ["doctors?|health|medical|patients?", "stethoscope"], ["cars?|driving", "automobile"], ["best|winner|wins?|beats?|first place", "trophy"], ["deals?|partner\\w*", "handshake"], ["open.source", "unlocked"], ["future|predict\\w*", "crystal_ball"], ["announc\\w*|marketing|ads?", "megaphone"], ["alerts?|notif\\w*|remind\\w*", "bell"],
];
const RX = R.map(([re, pic]) => ({ re: new RegExp(`^(?:${re})(?![a-z0-9'])`), pic }));
export type Pic = { at: number; to: number; pic: string };

/** pictures for a scene: one per idea, on the word that names it, at least 1.5 s each, no repeats back to back */
export const picsFor = (lines: { start: number; end: number; line: { text: string } }[], end: number, gap = 1.5): Pic[] => {
  const out: Pic[] = [];
  for (const l of lines) {
    const words = l.line.text.split(/\s+/).filter(Boolean), w = words.map((x) => x.length + 2), total = w.reduce((a, b) => a + b, 0); let acc = 0;
    words.forEach((_, i) => {
      const at = l.start + (acc / total) * (l.end - l.start); acc += w[i];
      const hit = RX.find((r) => r.re.test(words.slice(i, i + 5).join(" ").toLowerCase().replace(/[,:?!"“”]/g, "").replace(/[.](\s|$)/g, "$1").replace(/^\W+/, "")));
      const last = out[out.length - 1];
      if (hit && (!last || (at - last.at >= gap && last.pic !== hit.pic)) && end - at > 0.6) { if (last) last.to = at; out.push({ at, to: end, pic: hit.pic }); }
    });
  }
  return out;
};
