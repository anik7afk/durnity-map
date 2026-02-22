Product Requirements Document: Map Visualization Module
Project: Durniti Map (Corruption Map) Module: MapComponent Target Aesthetic: High-Contrast Monochrome ("The Blueprint") Tools: Mapbox Studio, Mapbox GL JS

1. Visual Objective
To create a stark, high-contrast map of Bangladesh that resembles a technical drawing or a printed police report. The background must be #FFFFFF (White) to maximize the visibility of colored corruption data points.

Reference Image Analysis:

Background: Pure white.

Roads: distinct black lines of varying thickness.

Water: White (invisible) or lightly outlined.

Noise: Zero. No green parks, no 3D buildings, no terrain shading.

2. Mapbox Studio Configuration
The developer must create a new style in Mapbox Studio with the following layer rules:

2.1 Base Layers

Background:

Color: #FFFFFF (Pure White).

Water:

Fill Color: #F9F9F9 (Very faint gray to distinguish from land) OR #FFFFFF (Invisible).

Stroke/Outline: #000000 (Black), Width: 0.5px.

Landuse / Hillshade / Building:

Action: Set opacity: 0 or delete layers entirely. We do not want to see green parks, hospitals, or 3D structures.

2.2 Road Network (The Skeleton)

Major Highways (Motorways/Trunk):

Color: #000000 (Pure Black).

Width: 1.5px to 3px (depending on zoom).

Opacity: 1.0.

Secondary Roads:

Color: #000000.

Width: 1px.

Local Streets:

Color: #333333 (Dark Gray).

Width: 0.5px.

Crucial: Disable "fade out" at low zoom levels. Lines must remain sharp.

2.3 Administrative Boundaries

International Borders (Bangladesh border):

Color: #000000.

Style: Dashed Line ( -- -- -- ).

Width: 2px.

District Borders:

Color: #888888.

Style: Dotted Line.

Width: 0.5px.

2.4 Typography (Labels)

Font Family: Roboto Mono, Merriweather, or Courier New (System font).

Color: #444444 (Dark Gray) - Never use pure black for text, it clashes with roads.

Halo: White (#FFFFFF), Width: 2px (To break road lines behind text).

Density: Low. Only show District names at Zoom 6-8, and Area names at Zoom 12+.

3. Frontend Implementation (Next.js)
3.1 Dependencies

Bash
npm install mapbox-gl
3.2 Map Initialization

The map must be constrained to Bangladesh to prevent users from panning to empty white space.

JavaScript
const bounds = [
  [88.084422, 20.758248], // Southwest coordinates (Bay of Bengal)
  [92.673636, 26.634513]  // Northeast coordinates (Sylhet/Assam border)
];

const map = new mapboxgl.Map({
  container: 'map-container',
  style: 'mapbox://styles/YOUR_USER/YOUR_STYLE_ID', // The "Blueprint" Style
  center: [90.3563, 23.6850], // Centered on Bangladesh
  zoom: 6.5,
  maxBounds: bounds, // Locks view to BD
  attributionControl: false 
});
3.3 The "Paper Texture" Effect (CSS)

To match the reference image's "ink on paper" feel, apply this CSS filter to the canvas.

CSS
/* global.css */
.mapboxgl-canvas {
    /* Slightly increases contrast to make lines look like "ink" */
    filter: contrast(110%) grayscale(100%);
}
4. Data Layer Visualization (The Dots)
Since the map is black & white, these colors will be the only "signal."

4.1 Color Palette (High Visibility)

These hex codes are tested for maximum contrast against white:

🔴 BNP (Ruling): #D90429 (Vivid Red)

🟢 jamat-e-islam (Opposition): #008000 (Office Green)

🔵 NCP: #3A86FF (Azure Blue)

🟤 National party: #6D4C41 (Brown)

⚫ Unknown/Other: #666666 (Gray)

4.2 Layer Logic (Mapbox Expression)

Use a Circle Layer with data-driven styling.

JavaScript
map.addLayer({
  id: 'corruption-points',
  type: 'circle',
  source: 'incidents', // Your Supabase GeoJSON source
  paint: {
    // Dynamic Size: Small at high zoom, larger when zoomed in
    'circle-radius': [
      'interpolate', ['linear'], ['zoom'],
      6, 3,   // 3px radius at zoom 6 (Overview)
      14, 8   // 8px radius at zoom 14 (Street View)
    ],
    // Dynamic Color based on 'party' property in DB
    'circle-color': [
      'match',
      ['get', 'party_affiliation'],
      'PartyA', '#D90429',
      'PartyB', '#008000',
      'Police', '#3A86FF',
      'Land', '#6D4C41',
      '#666666' // Default fallback
    ],
    'circle-opacity': 0.8,
    'circle-stroke-width': 1,
    'circle-stroke-color': '#FFFFFF' // White border makes dots distinct
  }
});
5. Interaction Design
Hover: Cursor changes to pointer. The dot expands slightly (circle-radius * 1.2).

Click:

Map centers on the dot.

A side-drawer (Modal) slides in from the right with the Incident Report.

Do not use standard Mapbox popups; they look too generic.

6. Success Criteria for Developer
Map loads in under 2 seconds on 3G network (due to minimal vector tiles).

At Zoom Level 0-6, Bangladesh looks like a singular white shape with black administrative borders.

At Zoom Level 12+, street layout is clearly visible as black lines on white.

Red/Green dots are distinguishable by colorblind users (verify contrast ratio).