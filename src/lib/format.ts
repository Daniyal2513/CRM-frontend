// Types returned by the API + helpers that convert them into the shapes the UI components already use.
export interface ApiContact { id: string; ownerId: string; company: string; name: string; email: string; phone: string | null; source: string; createdAt: string; updatedAt: string; latestStage: string | null }
export interface ApiDeal { id: string; ownerId: string; contactId: string | null; company: string; budgetCents: number; probability: number; stage: string; tag: string | null; stageChangedAt: string; contactName: string | null; ownerName: string }
export interface ApiActivity { id: string; type: string; title: string; body: string | null; contactId: string | null; dealId: string | null; createdAt: string; contactName: string | null }
export interface Summary { contacts: number; byStage: { stage: string; deals: number; valueCents: number }[] }

export interface UiContact { id: string; company: string; name: string; email: string; phone: string; stage: string; last: string; avatar: string }
export interface UiActivity { id: string; type: string; icon: string; title: string; sub: string; time: string; color: string; contactId: string | null; contactName: string | null }
export interface UiDeal { id: string; company: string; contact: string; budget: string; cents: number; prob: number; days: number; owner: string; tag: string }

export const STAGE_LABEL: Record<string, string> = {
  prospecting: "Prospecting", discovery: "Discovery", proposal: "Proposal", negotiation: "Negotiation", won: "Won", lost: "Lost",
};
export const ROLE_LABEL = { admin: "Administrator", manager: "Sales Manager", sales: "Sales Rep" } as const;

export const toCents = (dollars: number) => Math.round(dollars * 100);

export function fmtMoney(cents: number): string {
  const v = cents / 100;
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `$${Math.round(v / 1_000)}K`;
  return `$${Math.round(v)}`;
}

export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";

export function timeAgo(iso: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  const d = Math.floor(s / 86400);
  return d === 1 ? "Yesterday" : `${d}d ago`;
}
const daysSince = (iso: string) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));

const ACTIVITY_STYLE: Record<string, { icon: string; color: string }> = {
  email: { icon: "✉", color: "#00D9FF" }, call: { icon: "📞", color: "#a78bfa" }, deal: { icon: "🏆", color: "#34d399" },
  task: { icon: "✓", color: "#fbbf24" }, note: { icon: "📝", color: "#818cf8" }, meeting: { icon: "📅", color: "#f97316" },
};

export const toUiContact = (c: ApiContact): UiContact => ({
  id: c.id, company: c.company, name: c.name, email: c.email, phone: c.phone || "—",
  stage: c.latestStage ? (STAGE_LABEL[c.latestStage] ?? "New") : "New", last: timeAgo(c.updatedAt), avatar: initials(c.name),
});
export const toUiDeal = (d: ApiDeal): UiDeal => ({
  id: d.id, company: d.company, contact: d.contactName ?? "—", budget: fmtMoney(d.budgetCents), cents: d.budgetCents,
  prob: d.probability, days: daysSince(d.stageChangedAt), owner: initials(d.ownerName), tag: d.tag ?? "General",
});
export const toUiActivity = (a: ApiActivity): UiActivity => ({
  id: a.id, type: a.type, ...(ACTIVITY_STYLE[a.type] ?? ACTIVITY_STYLE.note!), title: a.title,
  sub: [a.contactName, a.body].filter(Boolean).join(" · "), time: timeAgo(a.createdAt), contactId: a.contactId, contactName: a.contactName,
});
