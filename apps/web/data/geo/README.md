# Ride planner data

`places.json` (address search) and `roads.bin` (road distances and Salik gates) are built from OpenStreetMap by
`scripts/build-geo.py`. Data (c) OpenStreetMap contributors, Open Database Licence: https://www.openstreetmap.org/copyright

Read by `lib/geo.ts`. Rebuild when Dubai gets a new Salik gate or major road.
