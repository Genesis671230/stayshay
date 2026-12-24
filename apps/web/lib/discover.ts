/** What /api/discover sends to the search panel. */
export interface DiscoverHome {
  id: string;
  type: string;
  area: string;
  price: number;
  /** AED under the usual price for the same kind of home in that area (0 when we can't say). */
  below: number;
  photo: string;
}
export interface Discover {
  areas: { slug: string; name: string; photo: string; count: number; from: number }[];
  homes: DiscoverHome[];
  offers: { key: string; tag: string; title: string; href: string }[];
  care: { slug: string; name: string; photo: string }[];
}

let once: Promise<Discover | null> | null = null;
/** Asked for once per visit, the first time a search panel opens. */
export const discover = () => (once ??= fetch("/api/discover").then((r) => (r.ok ? r.json() : null)).catch(() => null).then((d) => (d ? d : ((once = null), null))));
