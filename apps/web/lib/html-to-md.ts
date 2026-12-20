/** Small HTML → Markdown converter for agent requests (Accept: text/markdown). Reads <main>, keeps the page's words. */
const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", mdash: "—", ndash: "–", middot: "·", hellip: "…" };
const decode = (s: string) => s.replace(/&(#x?[0-9a-f]+|[a-z0-9]+);/gi, (m, e: string) => (e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : (ENT[e] ?? m)));
const strip = (s: string) => decode(s.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();

export function htmlToMarkdown(html: string, base: string): string {
  const title = strip(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
  const desc = decode(html.match(/<meta name="description" content="([^"]*)"/i)?.[1] ?? "");
  let h = html.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? html.match(/<body[\s\S]*?<\/body>/i)?.[0] ?? html;
  h = h.replace(/<(script|style|svg|noscript|template|iframe|button|select|textarea|form)[\s\S]*?<\/\1>/gi, "").replace(/<!--[\s\S]*?-->/g, "");
  h = h.replace(/<img[^>]*alt="([^"]+)"[^>]*>/gi, " ($1) ").replace(/<img[^>]*>/gi, "");
  h = h.replace(/<a[^>]*href="([^"#][^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_m, href: string, inner: string) => {
    const t = strip(inner);
    if (!t) return "";
    const url = href.startsWith("http") ? href : href.startsWith("/") ? base + href : href;
    return `[${t}](${url})`;
  });
  h = h.replace(/<h([1-4])[^>]*>([\s\S]*?)<\/h\1>/gi, (_m, n: string, t: string) => `\n\n${"#".repeat(Number(n))} ${strip(t)}\n\n`);
  h = h.replace(/<tr[^>]*>([\s\S]*?)<\/tr>/gi, (_m, row: string) => `\n| ${[...row.matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => strip(c[1]).replace(/\|/g, "/")).join(" | ")} |`);
  h = h.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_m, t: string) => `\n- ${strip(t)}`);
  h = h.replace(/<(p|div|section|article|header|footer|details|summary|dt|dd|blockquote)[^>]*>/gi, "\n\n").replace(/<br\s*\/?>/gi, "\n");
  const body = decode(h.replace(/<[^>]+>/g, " "))
    .split("\n")
    .map((l) => l.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return `# ${title}\n\n${desc ? `> ${desc}\n\n` : ""}${body}\n`;
}
