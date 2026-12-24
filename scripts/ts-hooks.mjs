// Lets plain Node run the website's TypeScript modules: "./rides" finds rides.ts, and JSON imports just work.
import { registerHooks } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join, resolve } from "node:path";

const WEB = join(dirname(fileURLToPath(import.meta.url)), "../apps/web");
registerHooks({
  resolve(spec, ctx, next) {
    const base = spec.startsWith("@/") ? join(WEB, spec.slice(2)) : spec.startsWith(".") && ctx.parentURL?.startsWith("file:") ? resolve(dirname(fileURLToPath(ctx.parentURL)), spec) : null;
    const file = base && [".ts", ".tsx", "/index.ts"].map((e) => base + e).find((f) => existsSync(f));
    return file ? next(pathToFileURL(file).href, ctx) : next(spec, ctx);
  },
  load(url, ctx, next) {
    if (url.startsWith("file:") && url.endsWith(".json")) return { format: "module", shortCircuit: true, source: `export default ${readFileSync(fileURLToPath(url), "utf8")}` };
    return next(url, ctx);
  },
});
