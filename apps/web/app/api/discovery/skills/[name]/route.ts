import { SKILLS } from "../skills";

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const s = SKILLS.find((x) => x.name === name);
  if (!s) return new Response("Not found", { status: 404 });
  const md = `---\nname: ${s.name}\ndescription: ${s.description}\n---\n\n# ${s.description}\n\n${s.body}\n`;
  return new Response(md, { headers: { "content-type": "text/markdown; charset=utf-8", "access-control-allow-origin": "*", "cache-control": "public, max-age=3600" } });
}
