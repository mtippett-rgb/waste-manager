/**
 * js/nav.js
 *
 * Handles sidebar navigation (page switching) and the live clock.
 * Must be loaded AFTER all page scripts so pages are already rendered.
 */

// ── Page switching ──────────────────────────────────────────────────────────
document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    // Update active nav item
    document.querySelectorAll(".nav-item").forEach((n) => n.classList.remove("active"));
    item.classList.add("active");

    // Show the correct page
    const pageId = "page-" + item.dataset.page;
    document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
    document.getElementById(pageId).classList.add("active");

    // Lazy-init charts when Trends tab is first opened
    if (item.dataset.page === "trends") {
      initTrendCharts();
    }
  });
});

// ── Live clock (updates every minute) ──────────────────────────────────────
function updateClock() {
  const now  = new Date();
  let h      = now.getHours();
  const m    = now.getMinutes();
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;

  const el = document.getElementById("live-time");
  if (el) {
    el.textContent = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
  }
}

updateClock();
setInterval(updateClock, 60_000);
