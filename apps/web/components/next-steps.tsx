import { PhotoRail } from "./blocks";

/** The circle: the ride, the move, the clean, then the place they leave goes to the next renter. */
export function NextSteps() {
  return (
    <section className="mt-12" data-track-section="next_steps">
      <h2 className="text-[20px] font-bold leading-tight text-ink md:text-[28px] md:tracking-[-0.02em]">We can help with the rest too</h2>
      <p className="mt-1 max-w-[640px] text-[16px] leading-snug text-ink-2">If the right home is a little further away, a monthly car lift can still get you to work.</p>
      <PhotoRail
        items={[
          { photo: "/visuals/rides/van.webp", title: "Get to work", line: "Ask for a monthly car lift", href: "/car-lift" },
          { photo: "/visuals/services/room-moving.webp", title: "Move your things", line: "A pickup or van for a room", href: "/services/room-moving" },
          { photo: "/visuals/services/deep-cleaning.webp", title: "Leave it clean", line: "Cleaning on moving day", href: "/services/home-cleaning" },
          { photo: "/visuals/gen/move-in-hallway.webp", title: "Pass your place on", line: "List the room or bed you are leaving", href: "/list" },
        ]}
      />
    </section>
  );
}
