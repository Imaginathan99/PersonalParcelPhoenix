# PersonalParcelPhoenix (PPP)

A field map for the Phoenix area that runs on an iPhone. It shows your live GPS position on Maricopa County Assessor aerial photos, with parcel lines, owner and lot details, zoning, and recent city permits and zoning cases for **Phoenix, Tempe, Mesa and Chandler**.

**Open it:** <https://imaginathan99.github.io/PersonalParcelPhoenix/>

<p align="center">
  <img src="docs/images/map.jpg" width="230" alt="Aerial map of downtown Phoenix with yellow parcel lines, permit dots and zoning-case diamonds">
  &nbsp;
  <img src="docs/images/parcel.jpg" width="230" alt="Parcel details sheet for 111 N 3rd St showing owner, zoning, lot size and value">
  &nbsp;
  <img src="docs/images/parcel-permits.jpg" width="230" alt="Permits on a parcel, with a button that opens the address in SHAPE PHX">
</p>

## Put it on your home screen

1. Open the link above in **Safari** on your iPhone.
2. Tap **Share**, then **Add to Home Screen**.
3. Open it from the new icon. It runs full-screen like an app.

The app checks for a newer version each time you open it and reloads itself, so home-screen copies stay current. The version number is at the bottom of the **Layers** panel.

## What you can do

| | |
|---|---|
| **See where you are** | Tap the arrow button (bottom right) to show your position and follow you. Dragging the map stops following; tap again to re-center. Tap while following to turn location off. iPhone needs *Settings › Privacy › Location Services › Safari Websites › While Using*. |
| **Look up a parcel** | Tap any lot (zoom in first), or search an address (`298 W Georgia Ave`) or APN (`112-29-094`). The sheet shows the owner, Assessor and Phoenix zoning, lot size, year built, value, last sale and mailing address. Most rows open the Assessor record, Apple Maps or the zoning case. |
| **Check permits and cases on a lot** | The parcel sheet lists every permit and zoning/planning case the cities publish for that lot. Items the city placed just outside the lot line (within 40 m) are listed separately as "nearby". |
| **Open the full Phoenix record** | Phoenix parcels get an **All permits & complaints in SHAPE PHX** button. It opens that address's page on the city portal, which includes permits the map data leaves out. |
| **Scan an area** | Permits show as colored dots by category, and zoning cases as diamonds colored by city. Tap one for details and a link to the city's record. |
| **Change what's shown** | **Layers** (top right) switches the aerial year, street names, parcel lines, lot dimensions, Phoenix zoning, permits, cases, and the time range (30 days to 5 years). |

<p align="center">
  <img src="docs/images/permit-popup.jpg" width="230" alt="Popup for a Phoenix permit with a link to open it in SHAPE PHX">
  &nbsp;
  <img src="docs/images/layers.jpg" width="230" alt="Layers panel with aerial year, layer switches, time range and legend">
</p>

## Where the data comes from

Everything loads live from public government map services. Nothing is stored on a server of our own.

| Data | Source | Notes |
|---|---|---|
| Aerial photos (2021–2026), parcels, lot labels, owner and value | [Maricopa County Assessor GIS](https://gis.mcassessor.maricopa.gov/arcgis/rest/services) | Countywide |
| Zoning districts and older permits | [City of Phoenix Planning & Development](https://maps.phoenix.gov/pub/rest/services/public/Planning_Permit/MapServer) | Phoenix only |
| Current permits and zoning cases | City of Phoenix **SHAPE PHX** map layers | Only permits currently marked *Issued* from the last two years |
| Permits | [Tempe open data](https://services.arcgis.com/lQySeXwbBg53XWDi/arcgis/rest/services/building_permits/FeatureServer/0), [Mesa open data](https://data.mesaaz.gov/resource/m2kk-w2hz), [Chandler GIS](https://gis.chandleraz.gov/appsanonymous/rest/services) | |
| Zoning and planning cases | [Mesa](https://gis.mesaaz.gov/mesaaz/rest/services/Planning/PlanningCaseHistory/MapServer/0), [Chandler](https://gis.chandleraz.gov/appsanonymous/rest/services/planning/interactive_planning_map/MapServer/2) | |
| Street labels | Esri World Transportation | |
| SHAPE PHX address links | [SHAPE PHX sitemap](https://shapephx.phoenix.gov/s/sitemap.xml), stored in `data/shape/` | Refreshed weekly |

Scottsdale, Gilbert, Glendale, Peoria, Surprise, Buckeye, Goodyear and Avondale don't publish current, mappable permit or case data, so only Assessor information shows there.

## Good to know

- **Some Phoenix permits aren't on the map.** The city's map data only includes permits currently marked *Issued* from the last two years. Finaled, older and sub-record permits (for example `CTR-102410901-PBI`) are left out. Use the **SHAPE PHX** button on the parcel sheet to see them.
- **The app can't read SHAPE PHX itself.** The portal blocks requests from other websites and turns off search for guests. Instead, `data/shape/` maps each of about 570,000 Phoenix addresses to its SHAPE PHX page, built from the portal's public sitemap.
- **Use the https web address.** GPS and some city data only work at the `https://` address in Safari, not from a downloaded file or a preview.
- **Record links copy the number.** Tapping a permit or case number copies it, so you can paste it if the city portal asks you to search again.

## How it's built

There's no build step. The whole app is one file, [`index.html`](index.html), using [Leaflet](https://leafletjs.com/) from a CDN. GitHub Pages serves it straight from the `main` branch.

```
index.html                         the app
data/shape/*.json                  Phoenix address -> SHAPE PHX page lookup (one file per street-name prefix)
tools/build-shape-index.ps1        rebuilds data/shape/ from the SHAPE PHX sitemap
.github/workflows/shape-index.yml  runs that script every Monday and commits any changes
docs/images/                       screenshots for this README
```

### Making changes

1. Edit `index.html`, then open it through a local web server (a plain file won't load city data).
2. Bump the version in `<span id="vnum">…</span>`, for example `2026-12-09c` → `2026-12-10a`. Phones compare this value to decide whether to reload, so it has to sort higher than the old one.
3. Commit and push to `main`. GitHub Pages publishes within a few minutes.

### Rebuilding the SHAPE PHX lookup by hand

The weekly workflow normally handles this. To run it now, open the repo's **Actions** tab, pick **Refresh SHAPE PHX address index**, and click **Run workflow**. Or run it locally (Windows PowerShell 5.1 or PowerShell 7, about 2 minutes):

```powershell
./tools/build-shape-index.ps1
```

The script refuses to overwrite the lookup if it finds fewer than 100,000 addresses, so a portal outage can't wipe it.
