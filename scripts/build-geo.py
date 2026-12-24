#!/usr/bin/env python3
"""Turn raw OpenStreetMap extracts into the two small files the ride planner uses (data (c) OpenStreetMap, ODbL).
   python3 -I scripts/build-geo.py <folder with r_*.json, p_*.tsv, tolls.json>
   -> apps/web/data/geo/places.json  [name, area, kind, lat, lng]
   -> apps/web/data/geo/roads.bin    junction graph with length, minutes and the Salik gates on each edge
"""
import json, sys, glob, math, struct, os, re
from collections import defaultdict
src = sys.argv[1]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "apps", "web", "data", "geo")

def dist(a, b):
    la, lb = math.radians(a[0]), math.radians(b[0])
    h = math.sin((lb-la)/2)**2 + math.cos(la)*math.cos(lb)*math.sin(math.radians(b[1]-a[1])/2)**2
    return 12742000*math.asin(math.sqrt(h))

def build_roads():
    # ---------- roads ----------
    KMH = dict(motorway=95, trunk=75, primary=52, secondary=42, tertiary=32)
    pos, ways = {}, {}
    for f in sorted(glob.glob(src + "/r_*.json")):
        for e in json.load(open(f))["elements"]:
            if e["type"] == "node": pos[e["id"]] = (e["lat"], e["lon"])
            else: ways[e["id"]] = e
    # One Salik charge per gate name; Al Safa north+south count once, as do Al Mamzar north+south (Salik's own rule).
    def gate_name(t):
        n = re.sub(r"\b(salik|toll gate|gate|north|south|bridge|beirut st)\b|[-()]", " ", t.get("name:en", ""), flags=re.I)
        return re.sub(r"\s+", " ", n).strip()
    gates = {}
    for e in json.load(open(src + "/tolls.json"))["elements"]:
        if "SALIK" in e.get("tags", {}).get("operator", ""): gates[e["id"]] = gate_name(e["tags"])
    names = sorted(set(gates.values()))
    print("gates", names, "on roads:", sum(1 for g in gates if any(g in w["nodes"] for w in ways.values())), "of", len(gates))

    use = defaultdict(int)
    for w in ways.values():
        n = w["nodes"]
        for i, x in enumerate(n): use[x] += 2 if i in (0, len(n)-1) else 1
    def simplify(ids):
        """Keep junctions, plus bends more than 30 m off the straight line so the route drawn on the map follows the road."""
        keep = {0, len(ids)-1} | {i for i, x in enumerate(ids) if use[x] > 1}
        ks = sorted(keep); st = list(zip(ks, ks[1:]))
        while st:
            a, b = st.pop()
            if b - a < 2: continue
            A, B = pos[ids[a]], pos[ids[b]]; k = math.cos(math.radians(A[0]))
            dx, dy = (B[1]-A[1])*k, B[0]-A[0]; L = math.hypot(dx, dy) or 1e-12
            best, at = 0, None
            for i in range(a+1, b):
                P = pos[ids[i]]; d = abs((P[1]-A[1])*k*dy - (P[0]-A[0])*dx)/L*111000
                if d > best: best, at = d, i
            if best > 30: keep.add(at); st += [(a, at), (at, b)]
        return sorted(keep)
    edges = []
    for w in ways.values():
        t = w.get("tags", {}); h = t["highway"]; base = h.replace("_link", "")
        kmh = KMH[base] * (0.6 if h.endswith("_link") else 1)
        ids = [x for x in w["nodes"] if x in pos]
        if len(ids) < 2 or t.get("access") in ("private", "no"): continue
        one = t.get("oneway"); fwd = one != "-1"; back = one == "-1" or not (one in ("yes", "1", "true") or t.get("junction") == "roundabout" or (base == "motorway" and one != "no"))
        ks = simplify(ids)
        for a, b in zip(ks, ks[1:]):
            m = sum(dist(pos[ids[i]], pos[ids[i+1]]) for i in range(a, b)); s = m/(kmh/3.6)
            g = next((names.index(gates[x])+1 for x in ids[a:b] if x in gates), 0)
            if fwd: edges.append((ids[a], ids[b], m, s, g))
            if back: edges.append((ids[b], ids[a], m, s, g))
    # Biggest strongly connected part only, so a trip can never start on a road that leads nowhere.
    adj, rev = defaultdict(list), defaultdict(list)
    for a, b, *_ in edges: adj[a].append(b); rev[b].append(a)
    def reach(g, s):
        seen, st = {s}, [s]
        while st:
            for y in g[st.pop()]:
                if y not in seen: seen.add(y); st.append(y)
        return seen
    hub = min((n for n in adj if n in rev), key=lambda n: dist(pos[n], (25.2208, 55.2804)))
    core = reach(adj, hub) & reach(rev, hub)
    order = {n: i for i, n in enumerate(sorted(core))}
    edges = sorted((order[a], order[b], m, s, g) for a, b, m, s, g in edges if a in core and b in core and a != b)
    head = json.dumps({"n": len(order), "e": len(edges), "gates": names}).encode(); head += b" " * (-len(head) % 4)
    with open(out + "/roads.bin", "wb") as f:
        f.write(struct.pack("<I", len(head)) + head)
        ns = sorted(core)
        f.write(struct.pack(f"<{len(ns)}f", *[pos[n][0] for n in ns])); f.write(struct.pack(f"<{len(ns)}f", *[pos[n][1] for n in ns]))
        first, i = [], 0
        for n in range(len(ns)+1):
            while i < len(edges) and edges[i][0] < n: i += 1
            first.append(i)
        f.write(struct.pack(f"<{len(first)}I", *first)); f.write(struct.pack(f"<{len(edges)}I", *[e[1] for e in edges]))
        f.write(struct.pack(f"<{len(edges)}f", *[e[2] for e in edges])); f.write(struct.pack(f"<{len(edges)}f", *[e[3] for e in edges]))
        f.write(struct.pack(f"<{len(edges)}B", *[e[4] for e in edges]))
    print("graph", len(order), "nodes", len(edges), "edges")


# ---------- places ----------
areas = []; rows = {}
RANK = ["area", "airport", "mall", "hotel", "metro", "hospital", "school", "landmark", "building", "place"]
def latin(s): return bool(s) and sum(c.isascii() for c in s) > len(s)*0.8 and re.search(r"[A-Za-z]{2}", s)
raw = []
for f in sorted(glob.glob(src + "/p_*.tsv")):
    for line in open(f, encoding="utf8"):
        c = line.rstrip("\n").split("\t")
        if len(c) < 17: continue
        _, _, la, lo, en, name, place, tour, shop, amen, bld, rail, aero, leis, off, land, dist_ = c[:17]
        n = en if latin(en) else name if latin(name) else ""
        n = re.sub(r"\s+", " ", n).strip()
        if len(n) < 3 or len(n) > 60 or not la or re.search(r"\d{3}[A-Z]|[A-Z]{3,}\d{2}|\"", n): continue   # plot codes and stray quotes
        k = ("area" if place in ("city","town","suburb","neighbourhood","quarter","village","island") else
             "metro" if rail in ("station","halt") else "airport" if aero in ("aerodrome","terminal") else "mall" if shop in ("mall","department_store") else
             "hotel" if tour in ("hotel","apartment","hostel","resort","motel","guest_house") else "landmark" if tour or leis in ("park","stadium","marina","beach_resort","resort","golf_course") else
             "hospital" if amen in ("hospital","clinic") else "school" if amen in ("school","university","college") else "building" if bld else "place")
        if k == "place" and shop and shop not in ("supermarket",): continue   # corner shops only add noise
        if amen in ("parking","atm","toilets","bench","fuel","parking_entrance","drinking_water","waste_basket"): continue
        raw.append((n, k, round(float(la), 5), round(float(lo), 5), place))
areas = [(n, la, lo, p) for n, k, la, lo, p in raw if k == "area" and p not in ("city",)]
grid = defaultdict(list)
for a in areas: grid[(int(a[1]*20), int(a[2]*20))].append(a)
# Our own area names first: "Dubai Marina" says more to a customer than the smallest map label nearby.
OURS = [(a["name"], a["lat"], a["lng"]) for a in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "packages", "core", "src", "data", "areas.json"), encoding="utf8")) if a.get("lat")]
def near(la, lo, n):
    d, a = min((dist((la, lo), (x[1], x[2])), x[0]) for x in OURS)
    if d < 1600: return a if a != n else ""
    best = None
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for a in grid[(int(la*20)+i, int(lo*20)+j)]:
                d = dist((la, lo), (a[1], a[2]))
                if a[0] != n and d < 3500 and (best is None or d < best[0]): best = (d, a[0])
    return best[1] if best else ""
def emirate(la, lo):
    C = [("Dubai",25.2,55.3),("Dubai",25.05,55.2),("Dubai",24.95,55.05),("Sharjah",25.33,55.42),("Sharjah",25.31,55.6),("Ajman",25.4,55.48),("Ajman",25.4,55.53),("Umm Al Quwain",25.55,55.57),("Ras Al Khaimah",25.75,55.95),("Fujairah",25.13,56.33),("Abu Dhabi",24.45,54.4),("Abu Dhabi",24.4,54.6),("Al Ain",24.2,55.74),("Hatta",24.8,56.12)]
    return min(C, key=lambda c: dist((la, lo), (c[1], c[2])))[0]
for n, k, la, lo, p in raw:
    ar = near(la, lo, n); em = emirate(la, lo)
    where = ", ".join(x for x in (ar, em) if x and x.lower() != n.lower())
    key = (n.lower(), int(la*150), int(lo*150))
    if key not in rows or RANK.index(k) < RANK.index(rows[key][2]): rows[key] = [n, where, k, la, lo]
ls = sorted(rows.values(), key=lambda r: (RANK.index(r[2]), r[0]))
json.dump(ls, open(out + "/places.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print("places", len(ls), {k: sum(r[2] == k for r in ls) for k in RANK})

if glob.glob(src + "/r_*.json"): build_roads()
else: print("no road files: roads.bin not written")
