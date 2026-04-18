# Waste Manager – Campus Dashboard

Smart Waste Management System dashboard for Santa Clara University.
Senior Design Project – Clare Epolite, Mia Tippett, William Yancey, Willem McCarthy.

---

## Project Structure

```
waste-manager/
├── index.html          ← Entry point (open this in a browser)
│
├── css/
│   ├── base.css        ← CSS variables, reset, shared layout
│   ├── sidebar.css     ← Sidebar / navigation styles
│   ├── overview.css    ← Live Overview page styles
│   ├── map.css         ← Map View page styles
│   └── trends.css      ← Trends & Predictions page styles
│
└── js/
    ├── data.js         ← ★ All bin data & chart values live here
    ├── overview.js     ← Live Overview page logic
    ├── map.js          ← Map View page logic
    ├── trends.js       ← Trends page logic + Chart.js init
    └── nav.js          ← Page switching & live clock
```

---

## Running Locally

### Option 1 – Just open the file
Double-click `index.html` — works in any modern browser with no server needed.

### Option 2 – VS Code Live Server (recommended)
1. Install the **Live Server** extension in VS Code.
2. Right-click `index.html` → **Open with Live Server**.
3. The browser auto-reloads whenever you save a file.

### Option 3 – Python simple server
```bash
cd waste-manager
python3 -m http.server 8080
# then open http://localhost:8080
```

---

## Updating Data

All sensor readings and chart values are centralised in **`js/data.js`**.
You do not need to touch any other file to change what the dashboard shows.

### Update a bin's fill level
```js
// js/data.js
bins: [
  {
    id: "bin-1",
    location: "SCDI 1st Floor",
    fill: 85,               // ← change this (0–100)
    priority: "high",       // "high" | "moderate" | "low"
    colorClass: "red",      // "red"  | "amber"    | "green"
    statusLabel: "High Priority",
    ...
  },
```

### Add a new bin
Copy an existing bin object in the `bins` array, give it a new `id`,
set its `mapX` / `mapY` percentages to position it on the floor plan, and save.

### Update chart data (Trends page)
Edit the arrays inside the `trends` object:
```js
trends: {
  avgFill:  [60, 63, 65, 68, 73, 46, 38],   // Mon–Sun average
  peakFill: [68, 70, 72, 75, 80, 52, 42],   // Mon–Sun peak
  ...
}
```

---

## Connecting to a Real Back-End

When you're ready to pull live sensor data, replace the static values in
`js/data.js` with a `fetch()` call to your API:

```js
// Example: fetch from your Firebase / REST endpoint
async function loadBins() {
  const res  = await fetch("https://your-api.com/bins");
  const data = await res.json();
  WM.bins = data;          // overwrite the static array
  renderOverview();        // re-render
  renderMap();
}

loadBins();
setInterval(loadBins, 30_000);  // refresh every 30 s
```

---

## Tech Stack

| Layer       | Technology                              |
|-------------|-----------------------------------------|
| Markup      | Plain HTML5                             |
| Styling     | Plain CSS3 (custom properties, grid)    |
| Charts      | Chart.js 4 (CDN)                        |
| Fonts       | Google Fonts – DM Sans + DM Mono        |
| No build step required                              |

---

## Pages

| Page              | File            | What it shows                                     |
|-------------------|-----------------|---------------------------------------------------|
| Live Overview     | js/overview.js  | Alert banner, stat cards, animated donut charts   |
| Map View          | js/map.js       | SVG floor plan with colour-coded bin markers      |
| Trends            | js/trends.js    | Line & bar charts, peak usage stats               |
