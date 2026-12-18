# Explainer films and care images (to generate with Higgsfield)

Written 2026-12-19. Higgsfield had 0.02 credits, so nothing was generated yet. The pages are ready:
drop a file in `apps/web/public/visuals/explainers/<key>.mp4` (+ `<key>.jpg` poster) and the page shows it on the next deploy.
`components/explainer-video.tsx` picks the most specific file that exists, so a few broad films cover every page.

Rules: illustrations only (never present a generated room as a real listing), keep the S-mark logo untouched,
check every voice-over with whisper word timestamps (MAGI-2 sometimes repeats a line). 16:9, 15–20 s.

## Priority films (cover every page)

| key | covers | script (voice-over) |
| --- | --- | --- |
| `services` | /services and every service page without its own film | "Something broken at home? Tap the job on Stayshay. WhatsApp opens with it typed out. Send a photo, get a price, and a pro comes when it suits you." |
| `care` | /care, salon and wellness pages | "Salon, spa and wellness, in your own room. Pick the treatment and a time, ask for a woman professional if you like. You get the price before anyone comes." |
| `rides` | /rides and all ride pages | "Landing at DXB? Desert tonight? Wedding car on Friday? Pick the plan, pick the car, see the price, and your chauffeur is waiting." |
| `careers` | /careers and all 129 role pages | "Stayshay brings renters, buyers and bookings every day. If you lease apartments, style hair, give great massages or drive Dubai like a local, grow with us. Apply in one minute." |
| `careers-homes` | real estate roles | "Got landlords who trust you? Bring your portfolio to Stayshay. We send renters ready to move. You show, you close, you earn." |

## Per-treatment films (optional, when credits allow)

`hair-salon-at-home`, `manicure-at-home`, `pedicure-at-home`, `massage-at-home`, `bridal-makeup`, `spa-at-home`, `facial-at-home`, `mens-grooming-at-home`.
Each: 10–15 s, the professional arriving with a kit bag, setting up in a bright Dubai apartment, the finished look, the client smiling. Voice: "<Treatment> at home in Dubai. Book on Stayshay."

## Care images (one per treatment)

Save as `apps/web/public/visuals/care/<slug>.webp` (1600×1200), then set `photo:` for that treatment in `apps/web/lib/services.ts` (they all use /photos/salon-at-home.jpg for now).
Prompt base: "Photorealistic, bright modern Dubai apartment, natural light, brand green #123d2e and champagne accents, professional at work, editorial style, no text, no logos".
hair-salon-at-home (stylist blow-drying), mens-grooming-at-home (barber fade), manicure-at-home (gel manicure close-up), pedicure-at-home (foot spa),
bridal-makeup (bride getting makeup, soft light), makeup-at-home (evening look), facial-at-home (facial mask), waxing-threading-at-home (brow threading),
massage-at-home (folding massage table, towels), spa-at-home (body scrub set-up), physiotherapy-at-home (physio with resistance band), elderly-care-at-home (caregiver and elderly man on a walk).
Careers: `apps/web/public/visuals/careers/<role>.webp` for leasing agent (agent handing keys), stylist, therapist, technician, chauffeur.
