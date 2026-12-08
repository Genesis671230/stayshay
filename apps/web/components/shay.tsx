/**
 * Shay — the Stayshay assistant, drawn as the Stayshay S-mark itself (the real logo, unchanged) so the AI is
 * the brand. A mint AI spark sits on the corner. States:
 *   idle      soft mint halo breathes, the spark twinkles
 *   talking   halo pulses in rhythm
 *   thinking  a mint light runs around the tile's edge, the spark turns
 *   happy     tile lifts slightly, spark shines (greetings)
 * Pure CSS + inline SVG (keyframes in globals.css, `.shay3*`), so it renders anywhere without images.
 */
export type ShayMood = "idle" | "talking" | "thinking" | "happy";

export function Shay({ size = 64, mood = "idle", glow = true, className = "" }: { size?: number; mood?: ShayMood; glow?: boolean; className?: string }) {
  return (
    <span className={`shay3 shay3-${mood} ${className}`} style={{ width: size, height: size, ["--s" as string]: `${size}px` }} role="img" aria-label="Shay, the Stayshay assistant">
      {glow && <span className="shay3-glow" aria-hidden />}
      <span className="shay3-ring" aria-hidden />
      <span className="shay3-tile" aria-hidden>
        <svg viewBox="415 248.5 1100 1100" className="shay3-mark">
          <path d="M614 407H744V858L1144 407H1316L744 1057H1000L903 1190H614Z" fill="#F6F3EC" />
          <path d="M1135 700L1275 870C1300 902 1316 945 1316 1000C1316 1105 1235 1190 1130 1190H975L1072 1057H1125C1160 1057 1187 1030 1187 995C1187 975 1180 960 1167 945L1050 797Z" fill="#F6F3EC" />
        </svg>
        <span className="shay3-sheen" />
      </span>
      <svg viewBox="0 0 24 24" className="shay3-spark" aria-hidden>
        <path d="M12 0C12.9 6.6 17.4 11.1 24 12C17.4 12.9 12.9 17.4 12 24C11.1 17.4 6.6 12.9 0 12C6.6 11.1 11.1 6.6 12 0Z" fill="#6EE7B7" />
      </svg>
    </span>
  );
}
