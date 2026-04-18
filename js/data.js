/**
 * js/data.js
 *
 * Central data store for the Waste Manager dashboard.
 * Edit this file to update bin info, chart data, and quick stats.
 */

const WM = {

  // ── Bin data (used by Overview & Map) ──────────────────────────────────
  bins: [
    {
      id: "bin-1",
      location: "SCDI 1st Floor",
      fill: 85,
      updatedAgo: "2 min ago",
      priority: "high",        // "high" | "moderate" | "low"
      colorClass: "red",
      statusLabel: "High Priority",
      mapX: "62%",             // CSS left position on floor map
      mapY: "23%",             // CSS top position on floor map
      highTraffic: true,
    },
    {
      id: "bin-2",
      location: "SCDI 2nd Floor",
      fill: 62,
      updatedAgo: "5 min ago",
      priority: "moderate",
      colorClass: "amber",
      statusLabel: "Moderate",
      mapX: "50%",
      mapY: "52%",
      highTraffic: false,
    },
    {
      id: "bin-3",
      location: "SCDI 3rd Floor",
      fill: 38,
      updatedAgo: "3 min ago",
      priority: "low",
      colorClass: "green",
      statusLabel: "Low Fill",
      mapX: "28%",
      mapY: "72%",
      highTraffic: true,
    },
  ],

  // ── Map quick stats ─────────────────────────────────────────────────────
  mapStats: {
    total:        5,
    highPriority: 1,
    moderate:     2,
    lowFill:      2,
  },

  // ── Trends page ─────────────────────────────────────────────────────────
  trends: {
    peakDay:       "Thursday",
    peakHours:     "12pm – 2pm high traffic",
    avgFillRate:   "68%",
    avgFillChange: "+5% from last week",
    collectionsThisWeek: 142,

    weeklyLabels:  ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    avgFill:       [60, 63, 65, 68, 73, 46, 38],
    peakFill:      [68, 70, 72, 75, 80, 52, 42],
    predicted:     [60, 63, 65, 68, 73, 46, 38],

    locationLabels: ["1st Fl.", "2nd Fl.", "3rd Fl.", "Benson", "Library"],
    locationFill:   [85, 62, 38, 91, 45],

    hourlyLabels:  ["8am", "10am", "12pm", "2pm", "4pm", "6pm", "8pm"],
    hourlyFill:    [22, 35, 71, 75, 55, 40, 25],
  },
};
