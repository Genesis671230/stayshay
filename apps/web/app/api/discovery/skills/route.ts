import { SITE } from "@/lib/seo";
import { SKILLS } from "./skills";

export function GET() {
  return Response.json(
    { skills: SKILLS.map((s) => ({ name: s.name, description: s.description, files: ["SKILL.md"], url: `${SITE}/.well-known/skills/${s.name}/SKILL.md` })) },
    { headers: { "access-control-allow-origin": "*", "cache-control": "public, max-age=3600" } },
  );
}
