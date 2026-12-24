import type { TripMap as Data } from "@/lib/geo";

/** The route, drawn with the price: roads underneath, the trip on top, and a car that drives it once. */
export function TripMap({ map }: { map: Data }) {
  const { w, h, a, b } = map;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block w-full bg-[#eaf3ec]" role="img" aria-label="Your route on the map">
      <path d={map.small} fill="none" stroke="#fff" strokeWidth="1.4" />
      <path d={map.big} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <path d={map.route} fill="none" stroke="#0b2a1f" strokeOpacity=".16" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d={map.route} pathLength={1} className="trip-line" fill="none" stroke="#158256" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      {map.labels.map((l) => (
        <text key={l.t} x={l.x} y={l.y} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#5b6f65" stroke="#eaf3ec" strokeWidth="3" paintOrder="stroke">
          {l.t}
        </text>
      ))}
      <circle cx={a[0]} cy={a[1]} r="7" fill="#123d2e" stroke="#fff" strokeWidth="4" />
      <g transform={`translate(${b[0]} ${b[1]})`}>
        <path className="trip-pin" d="M0 0C-2-7-10-11-10-19A10 10 0 0 1 10-19C10-11 2-7 0 0Z" fill="#e0431f" stroke="#fff" strokeWidth="2.5" />
        <circle className="trip-pin" cy="-19" r="3.4" fill="#fff" />
      </g>
      <g className="trip-car" style={{ offsetPath: `path("${map.route}")` }}>
        <rect x="-10" y="-5.5" width="20" height="11" rx="4" fill="#0b2a1f" stroke="#fff" strokeWidth="1.6" />
        <rect x="1" y="-3.5" width="4.5" height="7" rx="1.3" fill="#bfe8d0" />
      </g>
      <text x={w - 6} y={h - 5} textAnchor="end" fontSize="8.5" fill="#5b6f65">
        © OpenStreetMap
      </text>
    </svg>
  );
}
