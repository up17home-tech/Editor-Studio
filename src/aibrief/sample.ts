// Preview data for Studio / stills (not real news).
import { BScene, Brief } from "./types";

const L = (...t: string[]) => t.map((text) => ({ who: "host", text }));
const scenes: BScene[] = [
  { kind: "intro", chapter: "Intro", heading: "AI agents just got a lot more useful", sub: "Today's AI news + one automation you can build this week", lines: L("Three AI updates matter today, and one automation idea could save your team ten hours a week.", "Let's get into it.") },
  { kind: "chapter", chapter: "AI News", kicker: "PART 1", heading: "Today's AI news", sub: "What changed and why it matters", lines: L("First, the news.") },
  { kind: "headline", chapter: "AI News", kicker: "AI NEWS", sub: "Tech press", heading: "A major lab releases a faster model for agents", items: ["Lower cost per task", "Better tool use", "Available to developers now"], lines: L("A major AI lab released a faster model built for agents.", "It is cheaper per task and better at using tools.", "For businesses, that means automations that were too slow before now make sense.") },
  { kind: "stat", chapter: "AI News", heading: "Leads answered after 5 minutes", value: "80%", sub: "go cold before anyone replies", items: ["speed wins", "24/7 replies"], lines: L("Here is why speed matters.", "Most leads go cold if nobody answers within minutes.") },
  { kind: "flow", chapter: "Automation idea", kicker: "BUILD THIS", heading: "Instant lead reply agent", items: ["Form or ad lead arrives", "AI reads the enquiry", "Replies on WhatsApp in 30s", "Books a call in your calendar"], lines: L("Here is the automation of the day.", "A lead fills your form.", "An AI agent reads it and replies on WhatsApp within thirty seconds.", "Then it books the call straight into your calendar.") },
  { kind: "compare", chapter: "Automation idea", heading: "Manual vs automated", left: { title: "Manual", items: ["Replies in hours", "Leads forgotten", "No follow-up"] }, right: { title: "With AI", items: ["Replies in seconds", "Every lead logged", "Auto follow-up"] }, lines: L("Compare that with doing it by hand.", "Hours of delay, forgotten leads and no follow-up.") },
  { kind: "tool", chapter: "Tool of the day", heading: "n8n", sub: "Open-source workflow automation", items: ["Self-host free", "AI agent nodes", "400+ integrations"], lines: L("You can build this with n8n.", "It is open source and has AI agent nodes built in.") },
  { kind: "quote", chapter: "Takeaway", heading: "The best automation is the one you actually ship this week.", sub: "Synapse Explorer", lines: L("Remember, the best automation is the one you actually ship this week.") },
  { kind: "cta", chapter: "Your move", heading: "Try this today", items: ["Pick one slow task", "Map it in 4 steps", "Automate step one"], lines: L("Pick one slow task, map it in four steps, and automate the first one today.") },
];

export const SAMPLE_BRIEF: Brief = {
  id: "sample", number: 0, title: "AI agents just got a lot more useful", folder: "synapse/sample", date: "Dec 22", format: "aibrief",
  cast: [{ id: "host", name: "Host", voice: "en-US-AndrewNeural" }],
  scenes,
  meta: { thumb: { text: "AI agents got faster", sub: "+ automation to build today" } },
  short: { scenes: [scenes[0], scenes[3], scenes[4], scenes[8]] },
};
