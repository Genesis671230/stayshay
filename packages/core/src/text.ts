const PHONE_RE = /(?:\+|00)?(?:971[\s-]?)?\(?0?5\d\)?[\s.-]?\d{3}[\s.-]?\d{4}|\b0?5\d{8}\b/g;

/** Removes phone numbers people type into titles and descriptions: every contact goes through Stayshay. */
export function stripPhones(text: string): string {
  return text.replace(PHONE_RE, "").replace(/\s{2,}/g, " ").replace(/\s+([,.)])/g, "$1").trim();
}

/** Imported listings often carry the owner's phone number as their "name". Never show a number where a name goes. */
export function publicListerName(name: string | null | undefined): string {
  const clean = (name ?? "").replace(/\+?\d[\d\s().-]{5,}\d/g, " ").replace(/\s{2,}/g, " ").trim();
  return /\p{L}/u.test(clean) ? clean : "Owner";
}
