/**
 * js/overview.js
 *
 * Builds and animates the Live Overview page.
 * Reads from WM.bins (defined in data.js).
 */

// ── Helper: build a single donut SVG ───────────────────────────────────────
function buildDonut(id, color) {
  const r      = 48;
  const circum = 2 * Math.PI * r; // ≈ 301.6

  return `
    <svg class="donut-svg" width="120" height="120" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="${r}" fill="none" stroke="#e5e7eb" stroke-width="12"/>
      <circle
        id="${id}"
        cx="60" cy="60" r="${r}"
        fill="none"
        stroke="${color}"
        stroke-width="12"
        stroke-dasharray="${circum}"
        stroke-dashoffset="${circum}"
        stroke-linecap="round"
      />
      <text x="60" y="57"
        class="donut-text"
        fill="${color}"
        transform="rotate(90,60,60)">
        <!--pct-->
      </text>
      <text x="60" y="72" class="donut-sub" transform="rotate(90,60,60)">Full</text>
    </svg>`;
}

// stroke colors keyed by colorClass
const STROKE = { red: "#e53935", amber: "#f59e0b", green: "#22c55e" };

// ── Build a bin card ────────────────────────────────────────────────────────
function buildBinCard(bin) {
  const donutId = `donut-${bin.id}`;
  const color   = STROKE[bin.colorClass];

  return `
    <div class="bin-card ${bin.colorClass}-card" data-fill="${bin.fill}" data-donut="${donutId}" data-color="${color}">
      <div class="bin-card-top">
        <h4>${bin.location}</h4>
        <span class="bin-icon">🗑️</span>
      </div>
      <div class="updated">Updated ${bin.updatedAgo}</div>
      <div class="donut-wrap">
        ${buildDonut(donutId, color).replace("<!--pct-->", `${bin.fill}%`)}
      </div>
      <div class="bin-status ${bin.colorClass}">${bin.statusLabel}</div>
    </div>`;
}

// ── Count bins by priority ──────────────────────────────────────────────────
function countByPriority(priority) {
  return WM.bins.filter((b) => b.priority === priority).length;
}

// ── Render the overview page ────────────────────────────────────────────────
function renderOverview() {
  const highBin = WM.bins.find((b) => b.priority === "high");

  const alertHTML = highBin
    ? `
    <div class="alert-card">
      <div class="alert-header">
        <div class="alert-icon">⚠️</div>
        <div>
          <h3>High Priority Alerts</h3>
          <p>${countByPriority("high")} bin require immediate attention</p>
        </div>
      </div>
      <div class="alert-bin-row">
        <div class="alert-bin-top">
          <span>${highBin.location}</span>
          <span>${highBin.fill}%</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill red" style="width:${highBin.fill}%"></div>
        </div>
        <div class="alert-bin-time">Updated ${highBin.updatedAgo}</div>
      </div>
    </div>`
    : "";

  const page = document.getElementById("page-overview");

  page.innerHTML = `
    <!-- Header -->
    <div class="page-header">
      <div>
        <h2>Live Overview</h2>
        <p>Real-time bin status across campus</p>
      </div>
      <div class="time-badge">🕐 <span id="live-time">--:-- --</span></div>
    </div>

    <!-- Alert -->
    ${alertHTML}

    <!-- Summary stats -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="val dark">${WM.bins.length}</div>
        <div class="label">Total Bins</div>
      </div>
      <div class="stat-card">
        <div class="val red">${countByPriority("high")}</div>
        <div class="label">High Priority</div>
      </div>
      <div class="stat-card">
        <div class="val amber">${countByPriority("moderate")}</div>
        <div class="label">Medium Fill</div>
      </div>
      <div class="stat-card">
        <div class="val green">${countByPriority("low")}</div>
        <div class="label">Low Fill</div>
      </div>
    </div>

    <!-- Bin cards -->
    <div class="section-title">All Locations</div>
    <div class="bins-grid">
      ${WM.bins.map(buildBinCard).join("")}
    </div>`;
}

// ── Animate a donut ring ────────────────────────────────────────────────────
function animateDonut(circleId, pct) {
  const circum = 2 * Math.PI * 48;
  const el     = document.getElementById(circleId);
  if (!el) return;

  let start = null;

  function step(ts) {
    if (!start) start = ts;
    const progress = Math.min((ts - start) / 900, 1);
    el.setAttribute("stroke-dashoffset", circum - circum * (pct / 100) * progress);
    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

// ── Init ────────────────────────────────────────────────────────────────────
renderOverview();

// Trigger donut animations after the DOM is painted
setTimeout(() => {
  document.querySelectorAll(".bin-card[data-donut]").forEach((card) => {
    animateDonut(card.dataset.donut, Number(card.dataset.fill));
  });
}, 300);
