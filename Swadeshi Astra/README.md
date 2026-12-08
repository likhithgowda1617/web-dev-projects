# Swadeshi Asthra

Interactive dark-themed portal showcasing Indian defence platforms, indigenous DRDO systems, and joint ventures from public MoD/DRDO records.

Built with vanilla HTML, CSS, and JavaScript, the portal organizes unclassified data from Ministry of Defence, DRDO, and PIB releases into a unified tactical dashboard.

## Features

- **Command Overview Dashboard:** Displays live inventory counts across four operational categories, an overall **Portal Indigenisation Ratio** (`Made in India & JV share`), a stacked origin breakdown bar (`Indigenous`, `Joint Venture`, `Imported`), and a historical **DRDO & Indigenisation Timeline** (`1958 — Present`).
- **Sector Navigation:** Dedicated views for **Small Arms**, **Armoured Vehicles**, **Missiles**, **Air Defence & C-UAS**, **Made in India**, and **Imported** platforms.
- **Instant Search & Origin Filtering:** Filter equipment cards in real time by platform name, origin, developer agency, induction status, description, or source label, alongside origin filter pills.
- **Side-by-Side Comparison Engine:** Stage up to 3 platforms in the floating comparison tray and inspect specifications (`Origin`, `Developer / Agency`, `Induction Status`, `Range`, `Caliber / Weight`, `Speed / Role`, `Platform Summary`, and `Research Source`) in a comparison modal.
- **Verified Public Sources:** Each equipment card includes a direct **Research Source** link to official PIB / MoD public releases.

## Catalog Summary

| Category | Count | Examples |
| :--- | :---: | :--- |
| Small Arms | 5 | INSAS Rifle, ASMI, Ghatak (MCIWS), AK-203, SIG716 G2 |
| Armoured Vehicles & Artillery | 9 | Arjun MBT (Mk-1 / Mk-1A), Zorawar Light Tank, ATAGS, Dhanush, Pinaka MBRL, K9 Vajra-T, BMP-2 Sarath, T-90S Bhishma |
| Missile Systems | 16 | Prithvi-II, Agni-I / III / 4 / 5 / P, Pralay, BrahMos, Nirbhay, RudraM, Nag ATGM, Helina / Dhruvastra, MPATGM, NASM-SR, Astra (Mk-1), Meteor |
| Air Defence & Counter-UAS | 5 | Akash SAM, QRSAM, VSHORADS, DRDO Anti-Drone System (D4), S-400 Triumf |
| **Total** | **35** | **27 Indigenous · 4 Joint Venture · 4 Imported** |

## Project Structure

```text
Swadeshi Astra/
├── .vscode/
│   └── launch.json   # VS Code Chrome launch configuration (http://localhost:8080)
├── index.html        # Semantic layout, sidebar navigation, dashboard, and comparison modal
├── style.css         # Tactical dark command-center styling and responsive layout
├── data.js           # Unclassified equipment dataset (window.SWADESHI_EQUIPMENT)
├── script.js         # Page routing, search/origin filtering, dashboard telemetry, and comparison engine
└── README.md         # Project documentation
```

## Running Locally

No build tools or external dependencies are required.

1. Open `index.html` directly in a browser, **or**
2. Serve the folder over a local HTTP server (for example, `python -m http.server 8080` from `Swadeshi Astra/` and visit `http://localhost:8080`), **or**
3. Use VS Code's **Launch Chrome against localhost** configuration in `.vscode/launch.json` alongside a local server on port `8080`.
