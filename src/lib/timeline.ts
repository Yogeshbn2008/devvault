export type TimelineEntry = {
  id: string;
  type: string;
  title: string;
  resume_worthy: boolean;
  created_at: string;
};

export type Month = {
  key: string;
  label: string;
  counts: { ticket: number; bug: number; learning: number };
  entries: TimelineEntry[];
};

// Month names are read in IST, not in the server's time zone
const monthLabel = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  month: "long",
  year: "numeric",
});

// Entries must arrive newest first; months keep that order
export function groupByMonth(entries: TimelineEntry[]): Month[] {
  const months = new Map<string, Month>();

  for (const entry of entries) {
    const label = monthLabel.format(new Date(entry.created_at));
    let month = months.get(label);
    if (!month) {
      month = { key: label, label, counts: { ticket: 0, bug: 0, learning: 0 }, entries: [] };
      months.set(label, month);
    }
    if (entry.type === "ticket" || entry.type === "bug" || entry.type === "learning") {
      month.counts[entry.type] += 1;
    }
    month.entries.push(entry);
  }

  return [...months.values()];
}