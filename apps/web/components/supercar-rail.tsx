import { PhotoRail, Section } from "./blocks";
import { CAR_BY_SLUG, SUPERCARS, aed } from "@/lib/supercars";

const PICKS = ["corvette-stingray", "rolls-royce-ghost", "lamborghini-urus-s", "ferrari-roma"];

/** Four cars people know, with the day rate, and the way to all of them. */
export function SupercarRail({ track }: { track: string }) {
  return (
    <Section title="Rent a supercar" more={[`All ${SUPERCARS.length} cars`, "/supercars"]} track={track}>
      <PhotoRail wide items={PICKS.flatMap((s) => { const c = CAR_BY_SLUG.get(s); return c?.photo ? [{ photo: c.photo, title: c.name, line: `${aed(c.day)} a day before VAT`, href: `/supercars/${s}` }] : []; })} />
    </Section>
  );
}
