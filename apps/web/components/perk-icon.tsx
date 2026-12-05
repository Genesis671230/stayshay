import { Briefcase, Building2, Car, Flag, ShoppingBag, Sparkles, Sun, TrainFront, Trees, Waves, type LucideIcon } from "lucide-react";
import type { Perk } from "@/lib/neighbourhoods";

const ICONS: Record<Perk["icon"], LucideIcon> = { waves: Waves, train: TrainFront, building: Building2, bag: ShoppingBag, trees: Trees, car: Car, sun: Sun, briefcase: Briefcase, flag: Flag, sparkles: Sparkles };

export function PerkIcon({ icon, className = "size-3.5" }: { icon: Perk["icon"]; className?: string }) {
  const I = ICONS[icon];
  return <I className={className} aria-hidden />;
}
