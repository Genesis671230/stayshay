import { TYPE_LABEL, type Listing } from "@stayshay/core/src/client.ts";

/** What you're actually renting: a room of your own, a bed in a shared room, a partition, a whole studio. */
export function shareTag(l: Listing): string {
  if (l.type === "studio") return "Entire studio";
  if (l.type === "partition") return "Partition · shared flat";
  if (l.type === "bed_space") return l.bedsInRoom > 1 ? `Shared room · ${l.bedsInRoom} beds` : "Bed space · shared room";
  if (l.type === "room") return l.occupancy === "shared" ? `Shared room${l.bedsInRoom > 1 ? ` · ${l.bedsInRoom} people` : ""}` : "Private room · shared flat";
  return TYPE_LABEL[l.type];
}

/**
 * Demand signals, from real data only: people the team has confirmed are moving in (admin), distinct people who asked
 * in the last 30 days, and beds left. Nothing shows when there's nothing true to say.
 */
export function demandTags(l: Listing): string[] {
  const out: string[] = [];
  const shared = l.type === "bed_space" || l.type === "partition" || (l.type === "room" && l.occupancy === "shared");
  const committed = l.demand?.committed ?? 0;
  const interested = l.demand?.interested ?? 0;
  if (committed > 0) out.push(`${committed} ${committed === 1 ? "person" : "people"} moving in`);
  if (interested >= 2) out.push(`${interested} interested this month`);
  if (shared && l.bedsInRoom > 1 && l.bedsAvailable > 0 && l.bedsAvailable <= 2) out.push(`Only ${l.bedsAvailable} ${l.bedsAvailable === 1 ? "bed" : "beds"} left`);
  return out;
}

export function DemandChips({ listing, className = "" }: { listing: Listing; className?: string }) {
  const tags = demandTags(listing);
  if (!tags.length) return null;
  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {tags.map((t, i) => (
        <span key={t} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${i === 0 ? "bg-warn-bg text-warn" : "bg-surface text-ink-2"}`}>
          {i === 0 && <span className="h-1.5 w-1.5 rounded-full bg-warn" />}
          {t}
        </span>
      ))}
    </div>
  );
}

