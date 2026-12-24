/**
 * Which photo leads, for homes whose lister put a bathroom, kitchen, gym or cupboard first (checked by eye, 24 Dec 2026).
 * Value = index in the listing's own photo list. Nothing is added or removed: the chosen photo just moves to the front.
 */
const COVER: Record<string, number> = {
  HB429859: 1, HB429713: 1, HB429658: 1, HB429590: 1, HB429533: 1, HB429470: 1, HB429461: 1, HB427535: 1, HB426629: 2,
  HB429352: 1, HB429397: 1, HB429357: 2, HB429454: 2, HB428949: 2, HB429257: 1, HB424766: 1, HB428848: 2, HB422551: 2,
  HB428609: 1, HB428570: 1, HB428576: 1, HB428487: 1, HB386411: 2, HB428167: 1, HB429761: 1, HB429729: 2, HB429642: 2,
  SS1009: 4, SS1044: 2,
};

export function withCover(id: string, photos: string[]): string[] {
  const i = COVER[id.toUpperCase()];
  return i && photos[i] ? [photos[i], ...photos.filter((_, k) => k !== i)] : photos;
}
