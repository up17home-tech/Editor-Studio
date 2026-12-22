import type { IconName } from "./Icons";

export type ServiceRow = {
  readonly icon: IconName;
  readonly label: string;
};

export type Chapter = {
  readonly no: string;
  readonly tag: string;
  readonly title: string;
  readonly sub: string;
  readonly accent: string;
  readonly rows: readonly ServiceRow[];
  readonly metric: {
    readonly value: string;
    readonly label: string;
    readonly note: string;
  };
  readonly caption: readonly string[];
};

export const CHAPTERS: readonly Chapter[] = [
  {
    no: "01",
    tag: "LEAD GEN",
    title: "Lead Generation & CRM",
    sub: "Finds new clients, saves the details, follows up on time.",
    accent: "#3B82F6",
    rows: [
      { icon: "pin", label: "Google Maps business scan" },
      { icon: "target", label: "Name, phone, city saved" },
      { icon: "bell", label: "Follow-up reminders" },
      { icon: "layers", label: "All leads in one CRM" },
    ],
    metric: { value: "1,758", label: "leads found", note: "last 24h" },
    caption: ["naye clients,", "khud dhoondh", "ke aayenge"],
  },
  {
    no: "02",
    tag: "SCORING",
    title: "Lead Capture & Scoring",
    sub: "Every enquiry scored, so sales calls the best lead first.",
    accent: "#8B5CF6",
    rows: [
      { icon: "target", label: "Budget match scoring" },
      { icon: "pin", label: "City + requirement check" },
      { icon: "bolt", label: "Hot leads flagged" },
      { icon: "bell", label: "Sales alert in seconds" },
    ],
    metric: { value: "92", label: "best lead score", note: "call first" },
    caption: ["sahi lead,", "sabse pehle call"],
  },
  {
    no: "03",
    tag: "BOOKING",
    title: "Appointments & Site Visits",
    sub: "Slots shown, booking done, reminders sent automatically.",
    accent: "#14B8A6",
    rows: [
      { icon: "calendar", label: "Live slot availability" },
      { icon: "check", label: "Instant booking" },
      { icon: "chat", label: "WhatsApp reminders" },
      { icon: "layers", label: "Calendar sync" },
    ],
    metric: { value: "42", label: "site visits booked", note: "this week" },
    caption: ["booking,", "bina phone"],
  },
  {
    no: "04",
    tag: "CALLS",
    title: "AI Voice Receptionist",
    sub: "Answers calls, handles FAQs and takes callback notes.",
    accent: "#F59E0B",
    rows: [
      { icon: "phone", label: "Answers every call" },
      { icon: "chat", label: "Handles common FAQs" },
      { icon: "file", label: "Records callback notes" },
      { icon: "headset", label: "Hands over to your team" },
    ],
    metric: { value: "128", label: "calls answered", note: "0 missed" },
    caption: ["call, khud", "attend ho", "jaayegi"],
  },
  {
    no: "05",
    tag: "WHATSAPP",
    title: "WhatsApp & Messenger AI",
    sub: "Replies to customers 24×7 and hands over when needed.",
    accent: "#10B981",
    rows: [
      { icon: "chat", label: "Replies 24×7" },
      { icon: "layers", label: "Shares service details" },
      { icon: "clock", label: "Order status updates" },
      { icon: "user", label: "Human handover" },
    ],
    metric: { value: "3 sec", label: "average reply", note: "24×7 on" },
    caption: ["whatsapp,", "24 ghante on"],
  },
  {
    no: "06",
    tag: "EMAIL",
    title: "Email Replies & Outreach",
    sub: "Drafts in English or Hindi, sent after your approval.",
    accent: "#6366F1",
    rows: [
      { icon: "mail", label: "English + Hindi drafts" },
      { icon: "bolt", label: "Reply in seconds" },
      { icon: "check", label: "You approve once" },
      { icon: "arrow", label: "Auto send + follow-up" },
    ],
    metric: { value: "36", label: "emails drafted", note: "1 tap send" },
    caption: ["email,", "aapki approval", "ke baad"],
  },
  {
    no: "07",
    tag: "SUPPORT",
    title: "Customer Support Automation",
    sub: "Common questions answered, complex issues routed right.",
    accent: "#0EA5E9",
    rows: [
      { icon: "headset", label: "Answers common queries" },
      { icon: "arrow", label: "Refunds → billing team" },
      { icon: "gear", label: "Tech → engineer" },
      { icon: "chat", label: "Ticket status shared" },
    ],
    metric: { value: "82%", label: "tickets auto-solved", note: "rest routed" },
    caption: ["support, sahi", "team tak", "pahunche"],
  },
  {
    no: "08",
    tag: "REVIEWS",
    title: "Reviews & Invoices",
    sub: "Reviews tracked, replies drafted, invoices routed for approval.",
    accent: "#F43F5E",
    rows: [
      { icon: "star", label: "Tracks every review" },
      { icon: "chat", label: "Drafts smart replies" },
      { icon: "file", label: "Reads invoice amounts" },
      { icon: "check", label: "Routes for approval" },
    ],
    metric: { value: "4.8★", label: "average rating", note: "12 replies" },
    caption: ["reviews aur", "bills, dono", "handled"],
  },
  {
    no: "09",
    tag: "ORDERS",
    title: "E-commerce & Content",
    sub: "Orders recorded, stock updated, delivery updates sent.",
    accent: "#EC4899",
    rows: [
      { icon: "cart", label: "New orders recorded" },
      { icon: "layers", label: "Stock updated live" },
      { icon: "chat", label: "Tracking message sent" },
      { icon: "calendar", label: "Posts scheduled" },
    ],
    metric: { value: "214", label: "orders synced", note: "stock live" },
    caption: ["orders, stock,", "posts — sab sync"],
  },
  {
    no: "10",
    tag: "HIRING",
    title: "Meetings & Hiring",
    sub: "Meetings summarised, tasks extracted, interviews scheduled.",
    accent: "#334155",
    rows: [
      { icon: "mic", label: "Meeting summaries" },
      { icon: "check", label: "Tasks, owners, deadlines" },
      { icon: "clock", label: "Interview slots" },
      { icon: "mail", label: "Candidate invites" },
    ],
    metric: { value: "9", label: "meetings summarised", note: "tasks ready" },
    caption: ["meetings aur", "hiring, ready", "rehta hai"],
  },
];

export const TRACK_NODES = [
  { x: 96, label: "your task", icon: "layers" as IconName },
  { x: 288, label: "ai workflow", icon: "gear" as IconName },
  { x: 480, label: "delivered", icon: "check" as IconName },
];
