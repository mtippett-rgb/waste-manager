/**
 * js/trends.js
 *
 * Builds the Trends & Predictions page and initialises Chart.js charts.
 * Charts are lazy-initialised (only when the Trends tab is opened).
 * Reads from WM.trends (defined in data.js).
 */

let _chartsInit = false;

// ── Render the trends page HTML ─────────────────────────────────────────────
function renderTrends() {
  const t = WM.trends;

  // Choose bar colors based on fill level
  const locationColors = t.locationFill.map((v) =>
    v >= 80 ? "#ef4444" : v >= 55 ? "#f59e0b" : "#22c55e"
  );

  document.getElementById("page-trends").innerHTML = `
    <!-- Header -->
    <div class="page-header">
      <div>
        <h2>Trends &amp; Predictions</h2>
        <p>Analyze patterns and optimize collection routes</p>
      </div>
    </div>

    <!-- Top stat cards -->
    <div class="trends-top-grid">
      <div class="trend-stat-card blue">
        <div class="ts-icon">📈</div>
        <div class="ts-label">Peak Usage</div>
        <div class="ts-val">${t.peakDay}</div>
        <div class="ts-sub">${t.peakHours}</div>
      </div>
      <div class="trend-stat-card purple">
        <div class="ts-icon">📊</div>
        <div class="ts-label">Avg Fill Rate</div>
        <div class="ts-val">${t.avgFillRate}</div>
        <div class="ts-sub">${t.avgFillChange}</div>
      </div>
      <div class="trend-stat-card green">
        <div class="ts-icon">📅</div>
        <div class="ts-label">Collections</div>
        <div class="ts-val">${t.collectionsThisWeek}</div>
        <div class="ts-sub">This week</div>
      </div>
    </div>

    <!-- Weekly fill trend (line chart) -->
    <div class="chart-card">
      <h3>Weekly Fill Trend</h3>
      <p>Average and peak fill levels with predictions</p>
      <div class="chart-area">
        <canvas id="chart-weekly"></canvas>
      </div>
      <div class="chart-legend">
        <div class="chart-legend-item">
          <div class="chart-legend-dot" style="background:#6366f1"></div> Average Fill
        </div>
        <div class="chart-legend-item">
          <div class="chart-legend-dot" style="background:#ef4444"></div> Peak Fill
        </div>
        <div class="chart-legend-item">
          <div class="chart-legend-dot" style="background:#a855f7"></div> Predicted
        </div>
      </div>
    </div>

    <!-- Bottom row: Location performance + Daily pattern -->
    <div class="bottom-grid">
      <div class="chart-card">
        <h3>Location Performance</h3>
        <p>Fill rate by building area</p>
        <div class="chart-area">
          <canvas id="chart-location"></canvas>
        </div>
      </div>
      <div class="chart-card">
        <h3>Daily Pattern</h3>
        <p>Average fill by hour of day</p>
        <div class="chart-area">
          <canvas id="chart-daily"></canvas>
        </div>
      </div>
    </div>`;
}

// ── Shared Chart.js axis / grid style ───────────────────────────────────────
const AXIS_STYLE = {
  grid:  { color: "#f1f5f9" },
  ticks: { font: { family: "DM Sans", size: 12 }, color: "#6b7a92" },
};

// ── Initialise charts (called once when Trends tab opens) ───────────────────
function initTrendCharts() {
  if (_chartsInit) return;
  _chartsInit = true;

  const t = WM.trends;

  // ---------- Weekly line chart ----------
  new Chart(document.getElementById("chart-weekly"), {
    type: "line",
    data: {
      labels: t.weeklyLabels,
      datasets: [
        {
          label: "Average Fill",
          data: t.avgFill,
          borderColor: "#6366f1",
          backgroundColor: "rgba(99,102,241,0.08)",
          fill: true,
          borderWidth: 2,
          pointBackgroundColor: "#6366f1",
          tension: 0.4,
        },
        {
          label: "Peak Fill",
          data: t.peakFill,
          borderColor: "#ef4444",
          backgroundColor: "transparent",
          borderWidth: 2,
          borderDash: [4, 4],
          pointBackgroundColor: "#ef4444",
          tension: 0.4,
        },
        {
          label: "Predicted",
          data: t.predicted,
          borderColor: "#a855f7",
          backgroundColor: "transparent",
          borderWidth: 2,
          borderDash: [2, 2],
          pointBackgroundColor: "#a855f7",
          tension: 0.4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ...AXIS_STYLE },
        y: { ...AXIS_STYLE, min: 0, max: 100 },
      },
      elements: { point: { radius: 5, hoverRadius: 7 } },
    },
  });

  // ---------- Location bar chart ----------
  const locationColors = t.locationFill.map((v) =>
    v >= 80 ? "#ef4444" : v >= 55 ? "#f59e0b" : "#22c55e"
  );

  new Chart(document.getElementById("chart-location"), {
    type: "bar",
    data: {
      labels: t.locationLabels,
      datasets: [
        {
          data: t.locationFill,
          backgroundColor: locationColors,
          borderRadius: 6,
          borderSkipped: false,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { font: { family: "DM Sans", size: 11 }, color: "#6b7a92" } },
        y: { ...AXIS_STYLE, min: 0, max: 100 },
      },
    },
  });

  // ---------- Hourly line chart ----------
  new Chart(document.getElementById("chart-daily"), {
    type: "line",
    data: {
      labels: t.hourlyLabels,
      datasets: [
        {
          data: t.hourlyFill,
          borderColor: "#3b82f6",
          backgroundColor: "rgba(59,130,246,0.10)",
          fill: true,
          borderWidth: 2,
          pointBackgroundColor: "#3b82f6",
          tension: 0.4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { font: { family: "DM Sans", size: 11 }, color: "#6b7a92" } },
        y: { ...AXIS_STYLE, min: 0, max: 100 },
      },
      elements: { point: { radius: 4, hoverRadius: 6 } },
    },
  });
}

// ── Init ─────────────────────────────────────────────────────────────────────
renderTrends();
// Note: initTrendCharts() is called by nav.js when the Trends tab is clicked.
