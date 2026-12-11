# PersonalParcelPhoenix (PPP)

A field map for the Phoenix area that runs on an iPhone. It shows your live GPS position on Maricopa County Assessor aerial photos, with parcel lines, owner and lot details, zoning, and recent city permits and zoning cases for **Phoenix, Tempe, Mesa, Chandler, Scottsdale, Gilbert and Peoria**.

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
| **Look up a parcel** | Tap any lot (zoom in first), or search an address (`298 W Georgia Ave`) or APN (`112-29-094`). The sheet shows the owner, Assessor and Phoenix zoning, FEMA flood zone, lot size, year built, value, last sale and mailing address. Most rows open the Assessor record, Apple Maps or the zoning case. |
| **Search owners, permits and cases** | Type an owner (`red door assets`), a contractor (`sunrun`), or a permit or case number (`PMT19-16410`, `Z-180-26-7`). Results come back grouped: parcels, the owner's parcels, and matching permits and cases from all seven cities. Tap a permit or case to open it on the map. |
| **See what you can build (Phoenix)** | The parcel sheet lists the zoning standards for the lot's district: setbacks, height, lot coverage, minimum lot size and density, with a link to the code section. The map draws the buildable area inside the setbacks as a dashed orange outline, with front, side, rear and street-side distances labeled. The app works out which line is the front and which sides face a street, an alley or a neighbor. |
| **Recent sales nearby** | The parcel sheet lists recorded sales within about a quarter mile over the last two years, with price, `$`/sq ft, living area, lot size, year built and distance, and a median `$`/sq ft for similar properties. Tap a sale to open that parcel. Sales of several parcels together are listed once. |
| **Save parcels with notes and photos** | Tap **☆ Save** on the parcel sheet, type notes, or add photos from the camera or library. Saved parcels show as yellow stars on the map. The star button lists them, and exports a CSV or a ZIP with the photos. Everything stays in the browser on your phone. |
| **Work offline** | In **Layers**, tap **Save this area offline** to keep the aerial, street names, lot dimensions and full parcel details for the area on screen. With no signal, the map, parcel taps and address search still work there, and a red badge says you're offline. Areas you've already viewed are kept as well. |
| **Compare aerial years** | In **Layers**, pick a year under **Compare with**. The older aerial shows to the left of a slider; drag the ⇔ handle to wipe between years. |
| **Check permits and cases on a lot** | The parcel sheet lists every permit and zoning/planning case the cities publish for that lot. Items the city placed just outside the lot line (within 40 m) are listed separately as "nearby". |
| **Open the full Phoenix record** | Phoenix parcels get an **All permits & complaints in SHAPE PHX** button. It opens that address's page on the city portal, which includes permits the map data leaves out. |
| **Combine several parcels** | Tap the two-squares button, then tap lots to add or remove them (an open parcel is added first). The panel shows the combined area, perimeter and number of lot lines, and the map labels each outer lot line in feet. Lines the lots share are dropped, and lines that run straight across two lots are joined into one. **Copy** puts the APNs, area and line lengths on the clipboard. |
| **Measure** | Tap the ruler button, then tap the map to drop points. Each segment is labeled in feet, with the running total in the panel. Drag a point to move it. Tap the first point to close the shape and get its area. **Undo** removes the last point (or reopens a closed shape). |
| **Export** | Tap the download button (top of the right-hand buttons). **Image** (PNG) and **PDF** (Letter or 11×17) redraw the map as shown, with a north arrow, scale bar and legend, and list the open parcel's details, cases and permits below it. With several parcels selected they list the combined area, lot lines and each parcel; with a measurement, its lengths and area. **CAD** saves a ZIP for AutoCAD, Revit or Civil 3D: the lot lines, lot line lengths and neighboring parcels as DXF in Arizona State Plane Central feet, plus setbacks (Phoenix), building footprints, street centerlines and names, and 10 ft contours with spot elevations, each on its own layer. It also has a copy moved near 0,0 for Revit, an AutoCAD 2000 DXF with the aerial already attached, the aerial with a world file, and a README on placing it. On iPhone, tap **Save or share…** when the file is ready to put it in Files or send it. |
| **Find middle housing areas** | Turn on **Middle housing overlay** in Layers to outline, in green, where duplexes to fourplexes and townhomes are allowed under Arizona's middle housing law ([A.R.S. § 9-462.13](https://www.azleg.gov/ars/9/00462-13.htm), in effect since January 1, 2026). The parcel sheet says whether a lot is in the overlay and links the city's rules. Only Phoenix publishes its boundary as map data so far. |
| **Scan an area** | Permits show as colored dots by category, and zoning cases as diamonds colored by city. Tap one for details and a link to the city's record. |
| **Change what's shown** | **Layers** (top right) switches the aerial year, street names, parcel lines, lot dimensions, Phoenix zoning, FEMA flood zones, 10 ft contours, building footprints, water/sewer/storm lines (Chandler, Peoria, Mesa hydrants), easements (Peoria), setbacks, permits, cases, and the time range (30 days to 5 years). |

<p align="center">
  <img src="docs/images/multi-select.jpg" width="230" alt="Four parcels selected, with outer lot lines labeled in feet and a combined area of 41,905 sf">
  &nbsp;
  <img src="docs/images/measure.jpg" width="230" alt="A closed measured shape with each side labeled in feet and its area">
</p>

<p align="center">
  <img src="docs/images/permit-popup.jpg" width="230" alt="Popup for a Phoenix permit with a link to open it in SHAPE PHX">
  &nbsp;
  <img src="docs/images/layers.jpg" width="230" alt="Layers panel with aerial year, layer switches, time range and legend">
</p>

## Where the data comes from

Everything loads live from public government map services. Nothing is stored on a server of our own; saved parcels, notes, photos and offline areas stay on your phone.

| Data | Source | Notes |
|---|---|---|
| Aerial photos (2021–2026), parcels, lot labels, owner and value | [Maricopa County Assessor GIS](https://gis.mcassessor.maricopa.gov/arcgis/rest/services) | Countywide |
| Zoning districts and older permits | [City of Phoenix Planning & Development](https://maps.phoenix.gov/pub/rest/services/public/Planning_Permit/MapServer) | Phoenix only |
| Current permits and zoning cases | City of Phoenix **SHAPE PHX** map layers | Only permits currently marked *Issued* from the last two years |
| Permits | [Tempe open data](https://services.arcgis.com/lQySeXwbBg53XWDi/arcgis/rest/services/building_permits/FeatureServer/0), [Mesa open data](https://data.mesaaz.gov/resource/m2kk-w2hz), [Chandler GIS](https://gis.chandleraz.gov/appsanonymous/rest/services), [Peoria GIS](https://gis.peoriaaz.gov/arcgis/rest/services/Accela/Peoria_Building_Permit_All/FeatureServer/3), [Gilbert open data](https://maps.gilbertaz.gov/arcgis/rest/services/OD/Growth_Development_Tables_1/MapServer/3), [Scottsdale GIS](https://maps.scottsdaleaz.gov/arcgis/rest/services/Active_CDS_Cases/MapServer/1) | Peoria keeps only the last year. Gilbert permits without a location (about half) can't be mapped. Scottsdale only maps permits that belong to an active development case |
| Middle Housing (MH) Overlay District | [City of Phoenix Planning Overlays](https://maps.phoenix.gov/pub/rest/services/public/Planning_Permit/MapServer/8) (case Z-TA-1-25-Y, adopted 2025) | Phoenix only. Other cities of 75,000+ haven't published their middle housing areas as map data |
| Zoning and planning cases | [Mesa](https://gis.mesaaz.gov/mesaaz/rest/services/Planning/PlanningCaseHistory/MapServer/0), [Chandler](https://gis.chandleraz.gov/appsanonymous/rest/services/planning/interactive_planning_map/MapServer/2), [Scottsdale](https://maps.scottsdaleaz.gov/arcgis/rest/services/Active_CDS_Cases/MapServer/0), [Gilbert](https://maps.gilbertaz.gov/arcgis/rest/services/PZCasesPublic/FeatureServer/0), [Peoria](https://gis.peoriaaz.gov/arcgis/rest/services/Accela/Peoria_Case_History/FeatureServer/1) | Scottsdale and Gilbert publish only current cases. Gilbert's have no dates, so they show whatever time range you pick |
| Street labels | Esri World Transportation | |
| Flood zones | [FEMA National Flood Hazard Layer](https://hazards.fema.gov/arcgis/rest/services/public/NFHL/MapServer) | Effective maps; check [FEMA's map service center](https://msc.fema.gov/portal/home) before relying on them |
| Contours and spot elevations | [Maricopa County 10 ft contours](https://gis.maricopa.gov/arcgis/rest/services/GIO/Countywide10FootContour/MapServer) | Countywide, NAVD88 feet |
| Street centerlines | Maricopa County street centerlines | Used for setbacks and CAD |
| Building footprints | [USA Structures](https://services2.arcgis.com/FiaPA4ga0iQKduv3/arcgis/rest/services/USA_Structures_View/FeatureServer/0) (FEMA / Oak Ridge National Laboratory) | Traced from imagery; some are years old |
| Water, sewer and storm | [Chandler](https://gis.chandleraz.gov/appsanonymous/rest/services), [Peoria](https://gis.peoriaaz.gov/arcgis/rest/services), [Mesa hydrants](https://gis.mesaaz.gov/mesaaz/rest/services) | Other cities don't publish utility maps |
| Easements and right-of-way | [Peoria](https://gis.peoriaaz.gov/arcgis/rest/services) | Peoria only |
| Zoning standards | [Phoenix Zoning Ordinance](https://phoenix.municipal.codes/ZO) (sections 603–624) | Typed into the app for the common districts |
| SHAPE PHX address links | [SHAPE PHX sitemap](https://shapephx.phoenix.gov/s/sitemap.xml), stored in `data/shape/` | Refreshed weekly |

Glendale, Surprise, Buckeye, Goodyear and Avondale don't publish current, mappable permit or case data, so only Assessor information shows there.

## Good to know

- **Some Phoenix permits aren't on the map.** The city's map data only includes permits currently marked *Issued* from the last two years. Finaled, older and sub-record permits (for example `CTR-102410901-PBI`) are left out. Use the **SHAPE PHX** button on the parcel sheet to see them.
- **The app can't read SHAPE PHX itself.** The portal blocks requests from other websites and turns off search for guests. Instead, `data/shape/` maps each of about 570,000 Phoenix addresses to its SHAPE PHX page, built from the portal's public sitemap.
- **Use the https web address.** GPS and some city data only work at the `https://` address in Safari, not from a downloaded file or a preview.
- **Measurements come from the map lines, not a survey.** Combined areas and lot lines are measured from the Assessor's mapped parcel shapes, so they can differ from deeded lot sizes by a percent or so. The panel shows the Assessor's lot-size total alongside for comparison.
- **CAD exports are a starting point, not a survey.** The DXF uses the Assessor's lot lines in State Plane grid feet (about 0.02% shorter than ground around Phoenix). DXF files can't carry the aerial, so it comes as a separate JPEG; the README in the ZIP gives its corner coordinates, and the AERIAL-EXTENT rectangle in the drawing shows where it goes.
- **The middle housing overlay is a boundary, not an eligibility check.** Phoenix drew it around neighborhoods within a mile of downtown, and middle housing is allowed there on lots with single-family zoning. A lot inside the line with commercial or multifamily zoning follows its own zoning. The state law's other requirement, covering 20% of new developments over 10 acres, can't be mapped.
- **Setbacks are a planning aid.** They come from the base district standards in the Phoenix Zoning Ordinance. Overlays, planned developments (PUD), stipulations from past rezoning cases, plats and building code requirements can change them, and the app can misjudge which line is the front on odd-shaped lots. Confirm with the city before designing to them.
- **Sales are what the Assessor recorded.** Each parcel keeps only its most recent sale, prices include anything sold with the land, and some sales list no price.
- **Saved parcels and offline areas live in this browser on this device.** The home-screen app and Safari keep separate copies, and deleting website data in iPhone settings removes them. Export the CSV or ZIP now and then. Offline areas hold about 4,000 map tiles at most; zoom in further for a bigger area.
- **The AutoCAD 2000 DXF hasn't been opened in AutoCAD yet.** It was checked for structure but not in the program itself. If it won't open, use the other DXFs and attach the JPEG with IMAGEATTACH.
- **Record links copy the number.** Tapping a permit or case number copies it, so you can paste it if the city portal asks you to search again.

## How it's built

There's no build step. The whole app is one file, [`index.html`](index.html), using [Leaflet](https://leafletjs.com/) from a CDN. GitHub Pages serves it straight from the `main` branch.

```
index.html                         the app
sw.js                              offline support (service worker): keeps the app, map tiles and saved parcels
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
