"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { RideBooking } from "./ride-booking";
import { Choice } from "./ride-form-parts";
import type { FormCar } from "./supercar-form";
import { trackClick } from "./track";

const SupercarForm = dynamic(() => import("./supercar-form").then((m) => m.SupercarForm), { loading: () => <div className="h-[420px]" /> });
const KINDS = [["ride", "One ride"], ["car", "Supercar"], ["lift", "Every day"]] as const;

/** The form on /rides: one ride, a supercar to rent, or a monthly car lift. */
export function RidesForm({ cars }: { cars: FormCar[] }) {
  const [kind, setKind] = useState<(typeof KINDS)[number][0]>("ride");
  return (
    <div id="book" className="scroll-mt-24 rounded-[16px] bg-white p-4 text-ink shadow-[0_8px_24px_rgb(11_42_31/0.10)]">
      <div className="mb-3 grid grid-cols-3 gap-1.5 [&>button]:w-full [&>button]:px-1" role="group" aria-label="What do you need?">
        {KINDS.map(([k, name]) => <Choice key={k} on={kind === k} onClick={() => (setKind(k), trackClick("rides_kind", name))}>{name}</Choice>)}
      </div>
      {kind === "ride" && <RideBooking key="ride" mode="transfer" bare />}
      {kind === "lift" && <RideBooking key="lift" mode="monthly" what="Monthly car lift" city="UAE" bare />}
      {kind === "car" && <SupercarForm cars={cars} car="lamborghini-urus-s" look="bare" />}
    </div>
  );
}
