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
| **Buttons on the right** | **Find lots** (funnel), **Saved parcels** (star), **⋯ Tools** (measure, sketch a building, select several parcels, export) and **your location** (arrow). The Tools button turns yellow while one of its tools is on; tap **Done** in the tool's panel to finish. The phone's **Back** gesture closes the open sheet, menu or tool. A one-time hint explains this on your first visit. |
| **See where you are** | Tap the arrow button (bottom right) to show your position and follow you. Dragging the map stops following; tap again to re-center. Tap while following to turn location off. iPhone needs *Settings › Privacy › Location Services › Safari Websites › While Using*. |
| **Look up a parcel** | Tap any lot (zoom in first), or search an address (`298 W Georgia Ave`) or APN (`112-29-094`). The sheet opens at half height with four key facts up top: lot size, zoning, value and estimated tax a year. Below them are **Save**, **Directions**, **Share** and **More** (Assessor record, tax bill, Street View, copy APN, checklist and, in Phoenix, the entitlement path). Drag the handle down to a short card that leaves the map clear, or up (or just scroll) for full height; tap the handle to switch. Each section folds to one summary line, such as *Values & taxes · about $1,366 a year*, and the sheet remembers which ones you keep open. Gray bars stand in for anything still loading. Each section ends with where its data comes from. Tap a value (a fact tile, a row without a link, or the APN) to copy it. On an iPad in landscape or a laptop, sheets open as a panel on the left with the map beside it. **Property** shows the owner, Assessor and city zoning, FEMA flood zone, overlays, earth fissures and slope, lot size, year built, last sale and mailing address. Most rows open the Assessor record, Apple Maps or the zoning case. |
| **Share, Street View and tax bill** | **Share** sends a link that opens straight to the parcel (`?apn=`) through the iPhone share sheet. **Street View** (under **More**) opens Google Street View at the lot. **Tax bill** (under **More**) opens the Treasurer's page for the parcel with tax due and paid. |
| **Values** | The sheet compares this year's and last year's full cash value, limited value (what property tax is figured on) and legal class from the Assessor, with the change in percent. Below them is a **property tax estimate** for both years: limited value × the legal class's assessment ratio × the parcel's tax area rate (its city and school districts), less the homeowner credit for owner-occupied homes, with the working shown. Checked against eight Treasurer bills across six cities, unincorporated land and four legal classes, it came within 11 cents. Next year's estimate uses this year's rates until the county sets new ones in August. |
| **Overlays and hazards** | The sheet lists historic districts (Phoenix, Tempe, Mesa, Gilbert), Phoenix planning overlays and special planning districts, Mesa overlays, airport and military zones (Luke AFB, Phoenix-Mesa Gateway, Phoenix airport overlays), and Opportunity Zones (the 2018 map and the 2027 map). It gives the nearest mapped earth fissure within half a mile and the lot's overall grade from USGS 1 m elevation. Each can also be turned on as a map layer, along with a slope shading layer. |
| **Find lots** | Tap the funnel button and search the parcels on screen by use (vacant land is the Assessor's use code 00xx), lot size, zoning (from each city's zoning map), owner type (person, trust, company or organization, government, judged from the name), mailing address (out of state, or somewhere other than the lot), years since the last recorded deed, and underused lots: a small house for the lot (living area under 15% of the lot) or a lot big enough to split by area under its single-family district minimums. Matches turn orange on the map and are listed largest first. **Select all** sends up to 400 of them to multi-select, where **Owners** makes a mailing list; **CSV** saves the whole list. Zoom in to a few square miles or less: one search checks up to 3,000 parcels. |
| **Submittal checklist** | **Checklist** (under **More** on the parcel sheet) lists what the lot's city asks for with a new house or ADU permit, condensed from the city's own posted checklist, with tick boxes, where to submit and links to the originals. It adds what this lot brings up: a FEMA flood zone (with the city's own rule where its checklist has one), historic districts, airport and military zones, Scottsdale ESL zoning, planned developments and nearby earth fissures, plus the district setbacks and your sketch's footprint. **Save PDF** makes a printable copy. Covers Phoenix, Tempe, Mesa, Chandler, Gilbert and Scottsdale. |
| **Entitlement path** | **Entitlement path** (under **More** on a Phoenix parcel) lays out the rezoning options for apartments. It reads the lot's zoning and General Plan split, village, overlays, historic-survey buildings, what's across each lot line (and how far, when an alley or street sits between), nearby WU and PUD cases and SHAPE PHX applications on and around the lot. It compares the Walkable Urban Code (T5), a PUD and a multifamily district, with WU's height transition worked out against the lot's depth, base-density unit counts and filing fees, and leans one way with the reason. Pick a path for the city's steps in order, with the forms, notice rules and contacts, and a projected calendar from your filing date to the Village Planning Committee, Planning Commission, Council and effective date. Below the steps, **Permits to build and estimated fees** lists every permit from site plan through certificate of occupancy (site plan, landscape, civil grading, drainage and right-of-way, demolition with historic screening, building and plan review, fire sprinkler, alarm, fire line and access, impact fees, water and sewer fees, taps and meters, county dust and pool permits, the state storm water permit), with the agency, how each fee is figured, and an estimate. Set units, building area, stories, construction type, garage area, meter, pool and disturbed acres under **Project size**. The impact fee service area and the city's infill area are looked up live. Fees that depend on the design are listed but not added in. A tax-credit option adds affordable-housing notes. **Save PDF** makes a printable copy. Phoenix only. |
| **Search owners, permits and cases** | Type an owner (`red door assets`), a contractor (`sunrun`), or a permit or case number (`PMT19-16410`, `Z-180-26-7`). Results come back grouped: parcels, the owner's parcels, and matching permits and cases from all seven cities. Tap a permit or case to open it on the map. |
| **What can I build here?** | For single-family and multifamily districts in Phoenix, Tempe, Mesa, Chandler, Gilbert and Scottsdale, the sheet compares the house's living area with the lot (and flags it under 15%), and sums up the homes allowed (a house plus the ADUs state law guarantees, or units by density), the largest footprint by coverage and by setbacks, height, a rough floor area, the minimum ADU size under [A.R.S. 9-461.18](https://www.azleg.gov/ars/9/00461-18.htm), and whether the lot looks big enough to split under the district minimums. Lots near Luke AFB are flagged as outside the state ADU rules, and lots in airport overlays get a reminder to check the noise contour. |
| **Zoning standards and setbacks** | The parcel sheet lists the zoning standards for the lot's district in all six cities: setbacks, height, lot coverage, minimum lot size and density, with a link to the code section. The map draws the buildable area inside the setbacks as a dashed orange outline, with front, side, rear and street-side distances labeled. The app works out which line is the front and which sides face a street, an alley or a neighbor. |
| **Recent sales nearby** | The parcel sheet lists recorded sales within about a quarter mile over the last two years, with price, `$`/sq ft, living area, lot size, year built and distance, and a median `$`/sq ft for similar properties. Tap a sale to open that parcel. Sales of several parcels together are listed once. |
| **Save parcels with notes and photos** | Tap **Save** on the parcel sheet, type notes, or add photos from the camera or library. Saved parcels show as yellow stars on the map. The star button lists them, and exports a CSV or a ZIP with the photos. Everything stays in the browser on your phone. |
| **Work offline** | In **Layers**, tap **Save this area offline** to keep the aerial, street names, lot dimensions and full parcel details for the area on screen. With no signal, the map, parcel taps and address search still work there, and a red badge says you're offline. Areas you've already viewed are kept as well. |
| **Compare aerial years** | In **Layers**, pick a year under **Compare with**. The older aerial shows to the left of a slider; drag the ⇔ handle to wipe between years. |
| **Check permits and cases on a lot** | The parcel sheet lists every permit and zoning/planning case the cities publish for that lot. Items the city placed just outside the lot line (within 40 m) are listed separately as "nearby". |
| **Open the full Phoenix record** | Phoenix parcels get an **All permits & complaints in SHAPE PHX** button. It opens that address's page on the city portal, which includes permits the map data leaves out. |
| **What's new nearby** | When you open the app (at most once an hour), it checks around each saved parcel, up to 30, for permits and zoning cases within about 820 ft and recorded sales within 1,300 ft. If anything appeared since you last looked, a card says how many; **See what's new** lists them by parcel. Tap a sale to open it, or **Open this parcel** to go to the saved one. **What's new nearby** in Saved parcels opens the list any time, and **Check again** re-runs it. |
| **Combine several parcels** | Tap **⋯ Tools › Select several parcels**, then tap lots to add or remove them (an open parcel is added first). The panel shows the combined area, perimeter and number of lot lines, and the map labels each outer lot line in feet. Lines the lots share are dropped, and lines that run straight across two lots are joined into one. **Copy** puts the APNs, area and line lengths on the clipboard. |
| **Sketch a building** | Open a parcel and tap **⋯ Tools › Sketch a building**. Tap the map to place corners and tap the first corner to close the shape, or tap **Add box** and type a size such as `40 x 60` to drop a rectangle square to the front lot line at the front setback. The panel checks the footprint against the lot coverage limit and every setback as you drag corners. Sketches go into the PDF and image exports and onto a SKETCH layer in the CAD export. |
| **Owner mailing list** | Select parcels with **⋯ Tools › Select several parcels**, tap **Owners**, and pick a distance (150 to 1,000 ft) to include every owner around them. Download a CSV, or a PDF of labels for Avery 5160 / 8160 sheets. Owners with several parcels get one row. Under [A.R.S. 39-121.03](https://www.azleg.gov/ars/39/00121-03.htm), using names and addresses from public records for solicitation is a commercial purpose that needs a statement to the records custodian. |
| **Measure** | Tap **⋯ Tools › Measure**, then tap the map to drop points. Each segment is labeled in feet, with the running total in the panel. Drag a point to move it. Tap the first point to close the shape and get its area. **Undo** removes the last point (or reopens a closed shape). |
| **Export** | Tap **⋯ Tools › Export image, PDF or CAD**. **Image** (PNG) and **PDF** (Letter or 11×17) redraw the map as shown, with a north arrow, scale bar and legend, and list the open parcel's details, cases and permits below it. With several parcels selected they list the combined area, lot lines and each parcel; with a measurement, its lengths and area. **CAD** saves a ZIP for AutoCAD, Revit or Civil 3D: the lot lines, lot line lengths and neighboring parcels as DXF in Arizona State Plane Central feet, plus setbacks, your sketch, building footprints, street centerlines and names, and 10 ft contours with spot elevations, each on its own layer. It also has a copy moved near 0,0 for Revit, an AutoCAD 2000 DXF with the aerial already attached, the aerial with a world file, and a README on placing it. On iPhone, tap **Save or share…** when the file is ready to put it in Files or send it. |
| **Find middle housing areas** | Turn on **Middle housing overlay** in Layers to outline, in green, where duplexes to fourplexes and townhomes are allowed under Arizona's middle housing law ([A.R.S. § 9-462.13](https://www.azleg.gov/ars/9/00462-13.htm), in effect since January 1, 2026). The parcel sheet says whether a lot is in the overlay and links the city's rules. Only Phoenix publishes its boundary as map data so far. |
| **Scan an area** | Permits show as colored dots by category, and zoning cases as diamonds colored by city. Tap one for details and a link to the city's record. |
| **Change what's shown** | **Layers** (top right) switches the aerial year, street names, parcel lines, lot dimensions, Phoenix zoning, FEMA flood zones, 10 ft contours, building footprints, water/sewer/storm lines (Chandler, Peoria, Mesa hydrants), easements (Peoria), setbacks, middle housing, Phoenix planning overlays, historic districts, airport and military zones, Opportunity Zones, earth fissures, slope, permits, cases, and the time range (30 days to 5 years). |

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
| Zoning districts (other cities) | [Tempe](https://services.arcgis.com/lQySeXwbBg53XWDi/arcgis/rest/services/zoning_districts/FeatureServer/0), [Mesa](https://gis.mesaaz.gov/mesaaz/rest/services/Planning/ZoningOverlay/MapServer/1), [Chandler](https://gis.chandleraz.gov/appsanonymous/rest/services/planning/interactive_planning_map/MapServer/0), [Gilbert](https://maps.gilbertaz.gov/arcgis/rest/services/OD/Growth_Development_Maps_1/MapServer/8), [Scottsdale](https://maps.scottsdaleaz.gov/arcgis/rest/services/OpenData/MapServer/24) | Falls back to the Assessor's zoning field if a city map doesn't answer |
| Zoning standards | [Phoenix Zoning Ordinance](https://phoenix.municipal.codes/ZO) §§603–624; [Tempe ZDC](https://library.municode.com/az/tempe/codes/zoning_and_development_code?nodeId=ZONING_DEVELOPMENT_CODE_PT4_DEST) Tables 4-202A/B; [Mesa Zoning Ordinance](https://library.municode.com/az/mesa/codes/code_of_ordinances?nodeId=COOR_TIT11ZOOR_ART2BAZO_CH5REDI) Tables 11-5-3 and 11-5-5; [Chandler City Code](https://library.municode.com/az/chandler/codes/code_of_ordinances?nodeId=PTVIPL_CH35LAUSZO) §§35-403 to 35-1003; [Gilbert LDC](https://www.gilbertaz.gov/home/showdocument?id=8465) Table 2.104; [Scottsdale Zoning Ordinance](https://library.municode.com/az/scottsdale/codes/code_of_ordinances?nodeId=VOLII_APXBBAZOOR_ARTVDIRE) Article V | Typed into the app for the single-family and multifamily districts, checked against each city's official code text in December 2026 |
| Submittal checklists | Phoenix [Residential Plan Submittal Checklist](https://www.phoenix.gov/pddsite/documents/TRT/dsd_trt_pdf_00082.pdf) (Rev. 3/19); Tempe [Administrative Completeness Review Checklist](https://www.tempe.gov/home/showpublisheddocument/15701/639119482922800000) (2013, still linked by the city); Mesa [Residential Construction](https://www.mesaaz.gov/business/development-services/residential-construction) and [2024 IRC checklist](https://www.mesaaz.gov/files/assets/public/v/4/business-development/devsvcs/checklists/residential-construction-checklist.pdf); Chandler [Home Construction](https://www.chandleraz.gov/node/18407); Gilbert [New Residential Project Checklist](https://www.gilbertaz.gov/home/showpublisheddocument/19297/638212323502800000) (1/2020); Scottsdale [SFR Minimum Submittal Requirements](https://ww2.scottsdaleaz.gov/Assets/ScottsdaleAZ/Building/SFR+Minimum+Submittals+Requirements+Checklist.pdf) | Condensed in December 2026. Several are dated, and Chandler's posted list is written for homeowner permits; the city's current documents control |
| Entitlement path | Phoenix [Rezoning Process Packet](https://www.phoenix.gov/content/dam/phoenix/pddsite/documents/planning-zoning-zoning-rezoning/rezoning-process-packet.pdf) (eff. 3/13/2026), [PUD Procedures Outline](https://www.phoenix.gov/content/dam/phoenix/pddsite/documents/planning-zoning-zoning-rezoning/pud-procedures-outline.pdf) (rev. 7/2026), [2026](https://www.phoenix.gov/content/dam/phoenix/pddsite/documents/planning-zoning-pz/2026-rezoning-schedule.pdf) and [2027](https://www.phoenix.gov/content/dam/phoenix/pddsite/documents/planning-zoning-pz/2027-rezoning-schedule.pdf) hearing schedules, [Village Planning Committee schedule](https://www.phoenix.gov/content/dam/phoenix/pddsite/documents/planning-zoning-pz/vpc-meeting-schedule.pdf); live data from the city's Planning_Permit map service and [SHAPE PHX application points](https://maps.phoenix.gov/pds/rest/services/ShapePHX/ShapePHX_Application_Points/MapServer/0) | Condensed in December 2026. Projected dates assume a complete first submittal and no continuances; staff set the real dates |
| Permit fee estimate | Phoenix [City Code Appendix A.2](https://phoenix.municipal.codes/CC/A.2) PDD fee schedule (Ord. G-7465, eff. 1/20/2026), [Building Valuation Table](https://www.phoenix.gov/content/dam/phoenix/pddsite/documents/impact-fees/building-valuation-table.pdf) (ICC, Aug 2025), [Fire Prevention Fee Schedule](https://www.phoenix.gov/content/dam/phoenix/firesite/documents/Fire%20Prevention%20Fee%20Schedule%20Effective%201-20-2026.pdf) (eff. 1/20/2026), [impact fee schedules](https://web-prod.phoenix.gov/content/dam/phoenix/pddsite/documents/impact-fees/2025-if-update/fee-schedules-by-land-use.pdf) (eff. 6/23/2025), [water and sewer fees](https://www.phoenix.gov/administration/departments/pdd/site-development/site-planning/plats.html), [Maricopa County dust permit](https://www.maricopa.gov/6351) and [Environmental Health fee schedule](https://www.maricopa.gov/DocumentCenter/View/5500/Chapter-1---General-Provisions-PDF); live ImpactFees and InfillDevelopment layers | Estimates only. Sheet counts, earthwork and meter size are assumed; the water tap table is dated 2008; the WRAF On/Off-Project zone isn't checked; ADEQ's storm water permit fee isn't included |
| ADUs, lot splits | [A.R.S. 9-461.18](https://www.azleg.gov/ars/9/00461-18.htm) (ADUs), [A.R.S. 9-463.02](https://www.azleg.gov/ars/9/00463-02.htm) (subdivisions) | |
| Historic districts | [Phoenix historic properties](https://maps.phoenix.gov/pub/rest/services/public/Planning_Permit/MapServer/6), [Tempe](https://services.arcgis.com/lQySeXwbBg53XWDi/arcgis/rest/services/Historic_District/FeatureServer/0), [Mesa](https://gis.mesaaz.gov/mesaaz/rest/services/Planning/PlanningLayers/MapServer), [Gilbert Heritage District](https://maps.gilbertaz.gov/arcgis/rest/services/HeritageBoundary/MapServer/0) | |
| Airport and military zones | [Luke AFB vicinity map](https://maps.goodyearaz.gov/server/rest/services/Basemaps/Luke_Air_Force_Base_Vicinity_Map/MapServer) (City of Goodyear), [Mesa airport overflight areas](https://gis.mesaaz.gov/mesaaz/rest/services/Planning/PlanningLayers/MapServer/3), Phoenix planning overlays | The Luke vicinity is the territory where the state ADU law doesn't apply |
| Opportunity Zones | HUD [2018 map](https://services.arcgis.com/VTyQ9soqVukalItT/arcgis/rest/services/Opportunity_Zones/FeatureServer/13) (ends Dec 31, 2028) and [2027 map](https://services.arcgis.com/VTyQ9soqVukalItT/arcgis/rest/services/OpportunityZones2/FeatureServer/0) (in effect Jan 1, 2027) | |
| Earth fissures | [Arizona Geological Survey](https://azgs.arizona.edu/geohazards/arizona-geohazards-resources/earth-fissures-subsidence) mapped fissures and study areas | Continuous, discontinuous, reported and unsurveyed |
| Elevation and slope | [USGS 3D Elevation Program](https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer) | 1 m bare-earth elevation |
| Values and tax bills | Maricopa County Assessor (current and prior year), [Maricopa County Treasurer](https://treasurer.maricopa.gov/) | |
| Property tax estimate | Maricopa County [2026 Tax Rates](https://www.maricopa.gov/DocumentCenter/View/123385/Tax-Rate-2026-PDF) by tax area, [elementary school districts](https://services.arcgis.com/ykpntM6e3tHvzKRJ/arcgis/rest/services/Maricopa_County_Elementary_School_Districts/FeatureServer/0) (County Elections), assessment ratios from [A.R.S. 42-15001](https://www.azleg.gov/ars/42/15001.htm) to 42-15009, homeowner credit from [A.R.S. 15-972](https://www.azleg.gov/ars/15/00972.htm) | Rates typed into `js/tax.js` in December 2026; replace them each fall. Leaves out fire districts, street lighting and other special districts, and exemptions |
| SHAPE PHX address links | [SHAPE PHX sitemap](https://shapephx.phoenix.gov/s/sitemap.xml), stored in `data/shape/` | Refreshed weekly |

Glendale, Surprise, Buckeye, Goodyear and Avondale don't publish current, mappable permit or case data, so only Assessor information shows there.

## Good to know

- **Some Phoenix permits aren't on the map.** The city's map data only includes permits currently marked *Issued* from the last two years. Finaled, older and sub-record permits (for example `CTR-102410901-PBI`) are left out. Use the **SHAPE PHX** button on the parcel sheet to see them.
- **The app can't read SHAPE PHX itself.** The portal blocks requests from other websites and turns off search for guests. Instead, `data/shape/` maps each of about 570,000 Phoenix addresses to its SHAPE PHX page, built from the portal's public sitemap.
- **Use the https web address.** GPS and some city data only work at the `https://` address in Safari, not from a downloaded file or a preview.
- **Measurements come from the map lines, not a survey.** Combined areas and lot lines are measured from the Assessor's mapped parcel shapes, so they can differ from deeded lot sizes by a percent or so. The panel shows the Assessor's lot-size total alongside for comparison.
- **CAD exports are a starting point, not a survey.** The DXF uses the Assessor's lot lines in State Plane grid feet (about 0.02% shorter than ground around Phoenix). DXF files can't carry the aerial, so it comes as a separate JPEG; the README in the ZIP gives its corner coordinates, and the AERIAL-EXTENT rectangle in the drawing shows where it goes.
- **The middle housing overlay is a boundary, not an eligibility check.** Phoenix drew it around neighborhoods within a mile of downtown, and middle housing is allowed there on lots with single-family zoning. A lot inside the line with commercial or multifamily zoning follows its own zoning. The state law's other requirement, covering 20% of new developments over 10 acres, can't be mapped.
- **Setbacks and "What can I build" are a planning aid.** They come from each city's base district standards. Planned developments (PAD, PUD), Scottsdale's ESL and other overlays, and amended standards replace them; the app warns when the zoning name shows one. Chandler's front yard depends on the street's width, so it's drawn at the 20 ft minimum. Gilbert's table has no street-side setback. The lot-split check only compares the lot with the district minimums. Overlays, planned developments (PUD), stipulations from past rezoning cases, plats and building code requirements can change them, and the app can misjudge which line is the front on odd-shaped lots. Confirm with the city before designing to them.
- **The property tax estimate is the base bill.** Fire districts (in unincorporated areas), street lighting and other special districts are billed on top, and senior, widow, disability and nonprofit exemptions come off it. Government-owned land is flagged as usually exempt. The rates are the county's for 2026, so update `js/tax.js` when the county posts new ones each fall. The Treasurer's bill is the real amount.
- **"New" means not shown to you before.** Each saved parcel keeps a list of the items already seen around it, on this device. A sale the Assessor records weeks after closing still shows as new when it appears. The first check of a parcel only flags items dated in the last 30 days, and zoning cases have no single date, so existing ones are just noted then. Cities publish on their own schedules.
- **Sales are what the Assessor recorded.** Each parcel keeps only its most recent sale, prices include anything sold with the land, and some sales list no price.
- **Saved parcels and offline areas live in this browser on this device.** The home-screen app and Safari keep separate copies, and deleting website data in iPhone settings removes them. Export the CSV or ZIP now and then. Offline areas hold about 4,000 map tiles at most; zoom in further for a bigger area.
- **The AutoCAD 2000 DXF hasn't been opened in AutoCAD yet.** It was checked for structure but not in the program itself. If it won't open, use the other DXFs and attach the JPEG with IMAGEATTACH.
- **The lot finder is a starting point.** Owner types are guessed from the name, "vacant" is the Assessor's use code (which can lag behind new construction), and the deed date is the last recorded deed, not necessarily a sale. "Big enough to split" checks lot area and density only; the parcel sheet's **Lot split** line also checks frontage and depth, which can rule a lot out. Living area is the Assessor's figure and leaves out garages and outbuildings.
- **Checklists are summaries.** They condense each city's posted checklist and can fall behind it; the links open the originals, and plan reviewers can ask for more.
- **Record links copy the number.** Tapping a permit or case number copies it, so you can paste it if the city portal asks you to search again.

## Roadmap

Ideas for later, roughly in order of usefulness. None of these is built yet, and each data source still needs to be checked before it is.

- **Land share of value:** flag lots where the land is most of the value. The Assessor's public map services give only the total full cash value, not land and improvements separately, so this needs another source.
- **Plat and deed links:** link the recorded subdivision plat and the Recorder's documents, which often show easements and plat notes.
- **Districts:** school district, city council district, Phoenix village planning committee, and electric and water provider.
- **Local floodplains:** Flood Control District of Maricopa County maps, which include washes and studies FEMA's maps leave out.
- **Soils:** NRCS soil survey data for expansive soils, and septic suitability where there's no sewer.
- **3D massing view:** the sketch with its height, the setbacks and height limits, in 3D.
- **Shadow study:** the shadow a sketched building casts on its neighbors at the solstices.
- **Parking and open space check:** what the sketched units or floor area require, by city.
- **Field photos:** photos that record GPS position and compass direction, pinned on the map and included in exports.
- **Move saved parcels between devices:** a backup file to import on another phone or a computer.

## How it's built

There's no build step. [`index.html`](index.html) holds the page and its styles, and loads the code from `js/`, using [Leaflet](https://leafletjs.com/) from a CDN. GitHub Pages serves it straight from the `main` branch.

```
index.html                         the page, styles, and the list of code files to load
js/core.js                         shared helpers, ArcGIS queries, the map, aerials, server-drawn layers, parcel lines
js/permits.js                      permits and zoning cases from each city
js/lookups.js                      middle housing overlays, recent sales, flood zone wording
js/zoning.js                       zoning standards, setbacks, zoning at a parcel, what can be built
js/tax.js                          property tax estimate: tax area rates, assessment ratios, homeowner credit
js/overlays.js                     overlays and hazards at a parcel, overlay map layers, building footprints
js/ui.js                           layer switches, year compare, record links, self-update, offline areas, sheets
js/parcel.js                       selecting a parcel and filling in its sheet
js/tools.js                        multi-select, measure, sketch
js/search.js, saved.js             search; saved parcels with notes and photos
js/export.js, cad.js               image and PDF export; CAD export
js/location.js, mail.js            live location; owner mailing list
js/finder.js, checklist.js         lot finder; submittal checklists
js/news.js                         what's new near saved parcels
js/entitlement.js, fees.js         entitlement path; permits to build and fees (Phoenix)
js/start.js                        opens a shared parcel link (?apn=); runs last
sw.js                              offline support (service worker): keeps the app, map tiles and saved parcels
data/shape/*.json                  Phoenix address -> SHAPE PHX page lookup (one file per street-name prefix)
tools/build-shape-index.ps1        rebuilds data/shape/ from the SHAPE PHX sitemap
tools/serve.mjs, check.mjs         local web server; quick checks before a push (Node.js, development only)
tests/                             smoke tests in a real browser (Playwright, development only)
package.json                       the npm commands above; the app itself has no build step
.github/workflows/shape-index.yml  runs that script every Monday and commits any changes
docs/images/                       screenshots for this README
```

### Making changes

1. Edit the files in `js/` (or `index.html` for the page and styles), then open the app through a local web server (a plain file won't load city data): `npm run serve`, then http://localhost:8766/.
2. Bump the version in `<span id="vnum">…</span>` in `index.html`, for example `2026-12-09c` → `2026-12-10a`. Phones compare this value to decide whether to reload, so it has to sort higher than the old one. The code files are loaded with this version in their address, so a phone never mixes old and new files.
3. Run `npm test`. It needs Node.js, plus `npm install` and `npx playwright install chromium` once. It checks that every script parses and that the two file lists agree. Then it runs smoke tests in a real browser: the map loads, `?apn=` opens a parcel, the tax estimate matches two known Treasurer bills, and address search and the lot finder work. The smoke tests use the live county and city services, so a failure can mean a service is down. `npm run check` runs only the quick part.
4. Commit and push to `main`. GitHub Pages publishes within a few minutes.

The code files run in the order listed at the bottom of `index.html` and share one set of names, with no imports. At load time a file can only use what earlier files define; inside functions and event handlers it can use anything. A new file goes in that list and in the matching list at the top of `sw.js`, so it works offline.

### Rebuilding the SHAPE PHX lookup by hand

The weekly workflow normally handles this. To run it now, open the repo's **Actions** tab, pick **Refresh SHAPE PHX address index**, and click **Run workflow**. Or run it locally (Windows PowerShell 5.1 or PowerShell 7, about 2 minutes):

```powershell
./tools/build-shape-index.ps1
```

The script refuses to overwrite the lookup if it finds fewer than 100,000 addresses, so a portal outage can't wipe it.
