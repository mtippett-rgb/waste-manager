/**
 * js/map.js
 *
 * Builds the Map View page with an SVG floor plan and
 * interactive bin markers. Reads from WM.bins / WM.mapStats.
 */

// ── Floor-plan SVG ──────────────────────────────────────────────────────────
const FLOOR_SVG = `
<svg viewBox="0 0 800 380" xmlns="http://www.w3.org/2000/svg">
  <!-- Background -->
  <rect width="800" height="380" fill="#dce6f0"/>

  <!-- Floor title -->
  <text x="400" y="44" text-anchor="middle"
    font-family="DM Sans" font-size="24" font-weight="600"
    fill="#334155" opacity="0.5">First Floor</text>

  <!-- Main floor outline -->
  <rect x="80" y="60" width="640" height="280"
    rx="4" fill="#c8d8e8" stroke="#a0b4c8" stroke-width="1.5"/>

  <!-- Room blocks – top row -->
  <rect x="100" y="80"  width="100" height="80" rx="2" fill="#b8ccd8" stroke="#90a8bc" stroke-width="1"/>
  <rect x="210" y="80"  width="80"  height="80" rx="2" fill="#b8ccd8" stroke="#90a8bc" stroke-width="1"/>
  <rect x="300" y="80"  width="80"  height="80" rx="2" fill="#b8ccd8" stroke="#90a8bc" stroke-width="1"/>
  <rect x="500" y="70"  width="80"  height="100" rx="2" fill="#90a8bc" stroke="#708898" stroke-width="1"/>
  <rect x="590" y="70"  width="120" height="100" rx="2" fill="#b8ccd8" stroke="#90a8bc" stroke-width="1"/>

  <!-- Room blocks – lower section -->
  <rect x="100" y="200" width="120" height="120" rx="2" fill="#b8ccd8" stroke="#90a8bc" stroke-width="1"/>
  <rect x="240" y="200" width="100" height="70"  rx="2" fill="#b8ccd8" stroke="#90a8bc" stroke-width="1"/>
  <rect x="240" y="280" width="100" height="40"  rx="2" fill="#b8ccd8" stroke="#90a8bc" stroke-width="1"/>
  <rect x="500" y="200" width="80"  height="80"  rx="2" fill="#b8ccd8" stroke="#90a8bc" stroke-width="1"/>
  <rect x="590" y="200" width="120" height="80"  rx="2" fill="#90a8bc" stroke="#708898" stroke-width="1"/>
  <rect x="590" y="290" width="120" height="50"  rx="2" fill="#b8ccd8" stroke="#90a8bc" stroke-width="1"/>

  <!-- Hallway shading -->
  <rect x="100" y="170" width="200" height="25" fill="#d4e2ef"/>

  <!-- Dashed separator -->
  <line x1="100" y1="170" x2="300" y2="170"
    stroke="#90a8bc" stroke-width="1" stroke-dasharray="4,3"/>

  <!-- Room labels -->
  <text x="130" y="250" font-family="DM Mono" font-size="11" fill="#6a8098">1301</text>
  <text x="256" y="225" font-family="DM Mono" font-size="10" fill="#6a8098">1302</text>
  <text x="256" y="305" font-family="DM Mono" font-size="10" fill="#6a8098">1308</text>
  <text x="507" y="245" font-family="DM Mono" font-size="10" fill="#6a8098">1312</text>

  <!-- Area labels -->
  <text x="155" y="192" font-family="DM Sans" font-size="9" fill="#6a8098">Networking Area/Breakfast/Lunch</text>
  <text x="102" y="365" font-family="DM Sans" font-size="10" fill="#e53935" font-weight="600">Main</text>
  <text x="96"  y="376" font-family="DM Sans" font-size="10" fill="#e53935" font-weight="600">Entrance</text>
  <text x="100" y="355" font-family="DM Sans" font-size="9"  fill="#6a8098">Staircase</text>
</svg>`;

// ── Build a bin marker element ──────────────────────────────────────────────
function buildMarker(bin) {
  const div = document.createElement("div");
  div.className  = `bin-marker ${bin.colorClass}`;
  div.style.left = bin.mapX;
  div.style.top  = bin.mapY;
  div.textContent = "🗑️";

  if (bin.highTraffic) {
    const star = document.createElement("div");
    star.className   = "star-badge";
    star.textContent = "★";
    div.appendChild(star);
  }

  const batt = document.createElement("div");
  batt.className   = "batt-badge";
  batt.textContent = "🔋";
  div.appendChild(batt);

  // Tooltip hover
  div.addEventListener("mouseenter", (e) => {
    const tip   = document.getElementById("bin-tooltip");
    const color = { red: "#e53935", amber: "#f59e0b", green: "#22c55e" }[bin.colorClass];
    tip.innerHTML = `<strong>${bin.location}</strong><br>
      <span style="color:${color}">${bin.fill}% – ${bin.statusLabel}</span>`;
    tip.style.display = "block";
    tip.style.left    = `${div.offsetLeft + 50}px`;
    tip.style.top     = `${div.offsetTop  - 10}px`;
  });

  div.addEventListener("mouseleave", () => {
    document.getElementById("bin-tooltip").style.display = "none";
  });

  return div;
}

// ── Render the map page ─────────────────────────────────────────────────────
function renderMap() {
  const s = WM.mapStats;

  document.getElementById("page-map").innerHTML = `
    <!-- Header -->
    <div class="page-header">
      <div>
        <h2>Smart Bin Management</h2>
        <p>Real-time monitoring of waste bin locations, fill levels, and battery status</p>
      </div>
    </div>

    <!-- Status legend -->
    <div class="legend">
      <span class="legend-label">Status Indicators:</span>
      <div class="legend-item">
        <div class="legend-dot" style="background:var(--green)"></div> Optimal
      </div>
      <div class="legend-item">
        <div class="legend-dot" style="background:var(--amber)"></div> Moderate
      </div>
      <div class="legend-item">
        <div class="legend-dot" style="background:var(--red)"></div> Critical
      </div>
      <div class="legend-item">
        <div class="legend-ring">★</div> High Traffic Area
      </div>
    </div>

    <!-- Map + sidebar -->
    <div class="map-layout">

      <!-- Floor plan card -->
      <div class="map-container">
        <div class="map-toolbar">
          <div>
            <label>Floor Selection:</label>
            <select class="floor-select">
              <option>1st Floor (Active)</option>
              <option>2nd Floor</option>
              <option>3rd Floor</option>
            </select>
          </div>
          <div class="map-zoom">
            <button title="Zoom out">🔍−</button>
            <button title="Zoom in">🔍+</button>
            <button title="Fullscreen">⛶</button>
          </div>
        </div>

        <div class="floor-map" id="floor-map">
          ${FLOOR_SVG}
          <div class="tooltip-popup" id="bin-tooltip"></div>
        </div>
      </div>

      <!-- Right sidebar -->
      <div class="map-sidebar-panel">
        <div class="detail-panel">
          <div class="empty-icon">🗑️</div>
          <div class="empty-text">Select a bin marker on the map<br>to view details</div>
        </div>

        <div class="quick-stats-panel">
          <h4>Quick Stats</h4>
          <div class="qs-row">
            <span>Total Bins</span>
            <span class="qs-val">${s.total}</span>
          </div>
          <div class="qs-row">
            <span>High Priority</span>
            <span class="qs-val red">${s.highPriority}</span>
          </div>
          <div class="qs-row">
            <span>Moderate</span>
            <span class="qs-val amber">${s.moderate}</span>
          </div>
          <div class="qs-row">
            <span>Low Fill</span>
            <span class="qs-val green">${s.lowFill}</span>
          </div>
        </div>
      </div>

    </div>`;

  // Inject bin markers after the DOM is ready
  const floorMap = document.getElementById("floor-map");
  WM.bins.forEach((bin) => floorMap.appendChild(buildMarker(bin)));
}

renderMap();
