import { ImageResponse } from "next/og";

export const alt = "Stayshay: monthly rooms, bed spaces, partitions and studios across the UAE";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "radial-gradient(circle at 80% 20%, #2a7a5c 0%, #1B3F2E 55%, #0d241a 100%)", color: "white", padding: 72, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="64" height="64" viewBox="0 0 120 120">
            <rect width="120" height="120" rx="34" fill="#F6F3EC" />
            <path d="M34 104V58a26 26 0 0 1 52 0v46Z" fill="#123D2E" />
            <path d="M60 52.5a9.5 9.5 0 0 1 5.6 17.2L68.5 90h-17l2.9-20.3A9.5 9.5 0 0 1 60 52.5Z" fill="#6EE7B7" />
          </svg>
          <div style={{ fontSize: 44, fontWeight: 600, letterSpacing: -1, color: "#F6F3EC" }}>stayshay</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>Dubai’s best addresses.</div>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, color: "#8fe3bd" }}>For a share of the rent.</div>
          <div style={{ fontSize: 30, marginTop: 28, color: "rgba(255,255,255,0.85)" }}>Bed spaces · Partitions · Rooms · Studios · Roommates — Dubai & UAE</div>
        </div>
      </div>
    ),
    size,
  );
}
