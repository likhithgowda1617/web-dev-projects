// =========================================================
// SWADESHI ASTHRA — PORTAL CONTROLLER & COMPARISON ENGINE
// Dataset loaded from data.js (window.SWADESHI_EQUIPMENT).
// =========================================================

const equipment = Array.isArray(window.SWADESHI_EQUIPMENT)
    ? window.SWADESHI_EQUIPMENT
    : [];

const MAX_COMPARE = 3;
let selectedCompareIds = [];
const pageStates = {};

// =========================================================
// HELPERS
// =========================================================
function getCategoryLabel(category) {
    if (category === "small-arms") return "Small Arms";
    if (category === "armoured") return "Armoured Vehicles";
    if (category === "missiles") return "Missiles";
    if (category === "air-defence") return "Air Defence & C-UAS";
    return category;
}

function getCategorySvg(category) {
    if (category === "small-arms") {
        return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>`;
    }
    if (category === "armoured") {
        return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14h18l-2-4H7l-4 4z"/><rect x="2" y="14" width="20" height="5" rx="2.5"/><path d="M13 10V7h7"/></svg>`;
    }
    if (category === "air-defence") {
        return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4l2.5 2.5"/></svg>`;
    }
    return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 3.5c3.5.5 5.5 2.5 6 6-2 3-5.5 6.5-9.5 8.5l-4.5-4.5c2-4 5.5-7.5 8-10z"/><circle cx="15" cy="9" r="1.3"/></svg>`;
}

function getOriginTagClass(origin) {
    if (origin === "Indigenous") return "tag tag-indigenous";
    if (origin === "Joint Venture") return "tag tag-jv";
    return "tag tag-imported";
}

function getInductionStatus(item) {
    return item.induction_status || item.inductionStatus || "Documented";
}

function isMadeInIndia(item) {
    return item.origin === "Indigenous" || item.origin === "Joint Venture";
}

let toastTimer = null;
function showToast(message) {
    const toast = document.getElementById("toast-notice");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.hidden = true;
    }, 2800);
}

// =========================================================
// NAVIGATION FUNCTION
// =========================================================
function showPage(pageId) {
    const targetPage = document.getElementById(pageId);
    if (!targetPage) return;

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });
    targetPage.classList.add("active");

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.remove("active");
    });

    const selectedLink = document.querySelector(`.nav-link[data-page="${pageId}"]`);
    if (selectedLink) {
        selectedLink.classList.add("active");
    }

    const labelSpan = selectedLink ? selectedLink.querySelector(".nav-label") : null;
    document.getElementById("page-title").textContent =
        labelSpan ? labelSpan.textContent.trim() : "Dashboard";

    if (pageId !== "dashboard") {
        renderEquipment(pageId);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", function (event) {
        event.preventDefault();
        showPage(this.dataset.page);
    });
});

document.querySelectorAll("[data-nav-target]").forEach(card => {
    card.addEventListener("click", function () {
        showPage(this.dataset.navTarget);
    });
    card.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            showPage(this.dataset.navTarget);
        }
    });
});

// =========================================================
// RENDER EQUIPMENT CARDS WITH SEARCH & ORIGIN FILTERING
// =========================================================
function renderEquipment(pageId) {
    const containerMap = {
        "indigenous": "indigenous-list",
        "imported": "imported-list",
        "small-arms": "small-arms-list",
        "armoured": "armoured-list",
        "missiles": "missiles-list",
        "air-defence": "air-defence-list"
    };

    const container = document.getElementById(containerMap[pageId]);
    if (!container) return;

    const baseEquipment = equipment.filter(item => {
        if (pageId === "indigenous") return isMadeInIndia(item);
        if (pageId === "imported") return item.origin === "Imported";
        return item.category === pageId;
    });

    if (!pageStates[pageId]) {
        pageStates[pageId] = { search: "", originFilter: "ALL" };
    }
    const state = pageStates[pageId];

    // Origin filter pills applicable to this view
    let filterOptions = [];
    if (pageId === "indigenous") {
        filterOptions = [
            { value: "ALL", label: "All Made in India" },
            { value: "Indigenous", label: "Indigenous" },
            { value: "Joint Venture", label: "Joint Venture" }
        ];
    } else if (pageId !== "imported") {
        filterOptions = [
            { value: "ALL", label: "All Origins" },
            { value: "Indigenous", label: "Indigenous" },
            { value: "Joint Venture", label: "Joint Venture" },
            { value: "Imported", label: "Imported" }
        ];
    }

    const pillsHtml = filterOptions.length
        ? `<div class="filter-pills" role="group" aria-label="Filter by origin">
                ${filterOptions.map(opt => `
                    <button type="button"
                        class="filter-pill ${state.originFilter === opt.value ? "active" : ""}"
                        data-origin-filter="${opt.value}">
                        ${opt.label}
                    </button>
                `).join("")}
           </div>`
        : "";

    container.innerHTML = `
        <div class="search-area">
            <div class="search-input-wrap">
                <svg class="search-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="8"/>
                    <path d="M21 21l-4.35-4.35"/>
                </svg>
                <input
                    type="text"
                    class="equipment-search"
                    placeholder="Search by name, origin, developer, or source..."
                    aria-label="Search equipment by name, origin, developer, or source"
                    value="${state.search.replace(/"/g, "&quot;")}"
                >
            </div>
            ${pillsHtml}
            <p class="result-count"></p>
        </div>
        <div class="equipment-results"></div>
    `;

    const searchInput = container.querySelector(".equipment-search");
    const results = container.querySelector(".equipment-results");
    const resultCount = container.querySelector(".result-count");
    const filterButtons = container.querySelectorAll("[data-origin-filter]");

    function displayCards() {
        const query = state.search.trim().toLowerCase();

        const matchingItems = baseEquipment.filter(item => {
            const matchesOrigin =
                state.originFilter === "ALL" || item.origin === state.originFilter;

            if (!matchesOrigin) return false;
            if (!query) return true;

            const status = getInductionStatus(item).toLowerCase();
            const sourceLabel = (item.sourceLabel || "").toLowerCase();

            return (
                item.name.toLowerCase().includes(query) ||
                item.origin.toLowerCase().includes(query) ||
                item.developer.toLowerCase().includes(query) ||
                status.includes(query) ||
                item.description.toLowerCase().includes(query) ||
                sourceLabel.includes(query)
            );
        });

        resultCount.textContent =
            `${matchingItems.length} ${matchingItems.length === 1 ? "system" : "systems"} displayed`;

        if (matchingItems.length === 0) {
            results.innerHTML = `
                <div class="empty-state">
                    <p>No defence systems match your current search or origin filter.</p>
                </div>
            `;
            return;
        }

        results.innerHTML = matchingItems.map(item => {
            const isSelected = selectedCompareIds.includes(item.id);
            const status = getInductionStatus(item);
            const hasSource = Boolean(item.sourceUrl);
            const sourceLabel = item.sourceLabel || "Official Release";

            return `
                <article class="equipment-card ${isSelected ? "is-selected" : ""}" data-id="${item.id}">
                    <div class="card-top">
                        <div class="equipment-icon" aria-hidden="true">
                            ${getCategorySvg(item.category)}
                        </div>
                        <div class="card-badges">
                            <span class="${getOriginTagClass(item.origin)}">${item.origin}</span>
                            <span class="status-chip">${status}</span>
                        </div>
                    </div>

                    <h3>${item.name}</h3>
                    <div class="equipment-developer">${item.developer}</div>
                    <p class="equipment-desc">${item.description}</p>

                    <div class="specs-mini-grid">
                        <div class="spec-row">
                            <span class="spec-label">RANGE</span>
                            <span class="spec-val">${item.specs.range}</span>
                        </div>
                        <div class="spec-row">
                            <span class="spec-label">CALIBER / WT</span>
                            <span class="spec-val">${item.specs.caliberWeight}</span>
                        </div>
                        <div class="spec-row">
                            <span class="spec-label">SPEED / ROLE</span>
                            <span class="spec-val">${item.specs.speedRole}</span>
                        </div>
                    </div>

                    ${hasSource ? `
                        <div class="card-source-bar">
                            <span class="source-label-text" title="${sourceLabel}">${sourceLabel}</span>
                            <a
                                href="${item.sourceUrl}"
                                class="research-source-link"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Research Source for ${item.name}: ${sourceLabel}"
                            >Research Source &#8599;</a>
                        </div>
                    ` : ""}

                    <div class="card-actions">
                        <span class="category-label">${getCategoryLabel(item.category)}</span>
                        <button
                            type="button"
                            class="compare-toggle-btn ${isSelected ? "active" : ""}"
                            data-compare-id="${item.id}"
                            aria-pressed="${isSelected}"
                        >
                            ${isSelected ? "✓ Selected" : "+ Compare"}
                        </button>
                    </div>
                </article>
            `;
        }).join("");

        results.querySelectorAll("[data-compare-id]").forEach(btn => {
            btn.addEventListener("click", function () {
                toggleCompareSelection(this.dataset.compareId);
            });
        });
    }

    searchInput.addEventListener("input", function () {
        state.search = this.value;
        displayCards();
    });

    filterButtons.forEach(btn => {
        btn.addEventListener("click", function () {
            state.originFilter = this.dataset.originFilter;
            filterButtons.forEach(b => b.classList.remove("active"));
            this.classList.add("active");
            displayCards();
        });
    });

    displayCards();
}

// =========================================================
// SIDE-BY-SIDE COMPARISON LOGIC
// =========================================================
function toggleCompareSelection(itemId) {
    const existingIndex = selectedCompareIds.indexOf(itemId);

    if (existingIndex !== -1) {
        selectedCompareIds.splice(existingIndex, 1);
    } else {
        if (selectedCompareIds.length >= MAX_COMPARE) {
            showToast(`Maximum ${MAX_COMPARE} platforms can be compared at once.`);
            return;
        }
        selectedCompareIds.push(itemId);
    }

    syncCompareUI();
}

function removeCompareSelection(itemId) {
    selectedCompareIds = selectedCompareIds.filter(id => id !== itemId);
    syncCompareUI();

    const modal = document.getElementById("compare-modal");
    if (!modal.hidden) {
        if (selectedCompareIds.length < 2) {
            closeCompareModal();
        } else {
            renderCompareModalBody();
        }
    }
}

function clearCompareSelection() {
    selectedCompareIds = [];
    syncCompareUI();
    closeCompareModal();
}

function syncCompareUI() {
    document.querySelectorAll(".equipment-card[data-id]").forEach(card => {
        const id = card.dataset.id;
        const selected = selectedCompareIds.includes(id);
        card.classList.toggle("is-selected", selected);
        const btn = card.querySelector("[data-compare-id]");
        if (btn) {
            btn.classList.toggle("active", selected);
            btn.setAttribute("aria-pressed", String(selected));
            btn.textContent = selected ? "✓ Selected" : "+ Compare";
        }
    });

    const topCount = document.getElementById("topbar-compare-count");
    if (topCount) {
        topCount.textContent = `${selectedCompareIds.length}/${MAX_COMPARE}`;
    }

    const tray = document.getElementById("compare-tray");
    const chipsContainer = document.getElementById("compare-tray-chips");
    const hint = document.getElementById("compare-tray-hint");
    const openBtn = document.getElementById("compare-open-btn");

    if (selectedCompareIds.length === 0) {
        tray.hidden = true;
        return;
    }

    tray.hidden = false;
    const selectedItems = selectedCompareIds
        .map(id => equipment.find(e => e.id === id))
        .filter(Boolean);

    chipsContainer.innerHTML = selectedItems.map(item => `
        <span class="tray-chip">
            <span>${item.name}</span>
            <button type="button" aria-label="Remove ${item.name} from comparison" data-remove-chip="${item.id}">&times;</button>
        </span>
    `).join("");

    chipsContainer.querySelectorAll("[data-remove-chip]").forEach(btn => {
        btn.addEventListener("click", function () {
            removeCompareSelection(this.dataset.removeChip);
        });
    });

    if (selectedItems.length === 1) {
        hint.textContent = "Select 1 or 2 more platforms to compare side by side";
        openBtn.disabled = true;
        openBtn.textContent = "Compare (1/3)";
    } else {
        hint.textContent = `${selectedItems.length} platforms staged for tactical comparison`;
        openBtn.disabled = false;
        openBtn.textContent = `Compare Side-by-Side (${selectedItems.length})`;
    }
}

function renderCompareModalBody() {
    const body = document.getElementById("compare-modal-body");
    const items = selectedCompareIds
        .map(id => equipment.find(e => e.id === id))
        .filter(Boolean);

    if (items.length < 2) {
        body.innerHTML = `<p class="empty-state">Select at least 2 platforms to compare.</p>`;
        return;
    }

    const rows = [
        {
            label: "Origin",
            render: item => `<span class="${getOriginTagClass(item.origin)}">${item.origin}</span>`
        },
        {
            label: "Developer / Agency",
            render: item => `<strong>${item.developer}</strong>`
        },
        {
            label: "Induction Status",
            render: item => `<span class="status-chip">${getInductionStatus(item)}</span>`
        },
        {
            label: "Range",
            render: item => item.specs.range
        },
        {
            label: "Caliber / Weight",
            render: item => item.specs.caliberWeight
        },
        {
            label: "Speed / Role",
            render: item => item.specs.speedRole
        },
        {
            label: "Platform Summary",
            render: item => item.description
        },
        {
            label: "Research Source",
            render: item => item.sourceUrl
                ? `<div class="modal-source-cell">
                        <span class="modal-source-caption">${item.sourceLabel || "Official Source"}</span>
                        <a href="${item.sourceUrl}" class="research-source-link" target="_blank" rel="noopener noreferrer">
                            Research Source &#8599;
                        </a>
                   </div>`
                : "Public MoD/DRDO Record"
        }
    ];

    body.innerHTML = `
        <div class="compare-table-wrap">
            <table class="compare-table">
                <thead>
                    <tr>
                        <th class="attr-col">Specification</th>
                        ${items.map(item => `
                            <th>
                                <div class="compare-col-head">
                                    <div>
                                        <span class="compare-col-title">${item.name}</span>
                                        <span class="compare-col-cat">${getCategoryLabel(item.category)}</span>
                                    </div>
                                    <button type="button" class="compare-remove-btn" data-modal-remove="${item.id}" title="Remove from comparison">Remove</button>
                                </div>
                            </th>
                        `).join("")}
                    </tr>
                </thead>
                <tbody>
                    ${rows.map(row => `
                        <tr>
                            <th class="attr-col" scope="row">${row.label}</th>
                            ${items.map(item => `<td>${row.render(item)}</td>`).join("")}
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;

    body.querySelectorAll("[data-modal-remove]").forEach(btn => {
        btn.addEventListener("click", function () {
            removeCompareSelection(this.dataset.modalRemove);
        });
    });
}

function openCompareModal() {
    if (selectedCompareIds.length < 2) {
        showToast("Select at least 2 equipment cards using '+ Compare' first.");
        return;
    }
    renderCompareModalBody();
    const modal = document.getElementById("compare-modal");
    modal.hidden = false;
    document.getElementById("compare-close-btn").focus();
}

function closeCompareModal() {
    const modal = document.getElementById("compare-modal");
    modal.hidden = true;
}

document.getElementById("compare-open-btn").addEventListener("click", openCompareModal);
document.getElementById("topbar-compare-btn").addEventListener("click", openCompareModal);
document.getElementById("compare-clear-btn").addEventListener("click", clearCompareSelection);
document.getElementById("compare-close-btn").addEventListener("click", closeCompareModal);

document.getElementById("compare-modal").addEventListener("click", function (event) {
    if (event.target === this) {
        closeCompareModal();
    }
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        const modal = document.getElementById("compare-modal");
        if (!modal.hidden) {
            closeCompareModal();
        }
    }
});

// =========================================================
// DASHBOARD STATISTICS & INDIGENISATION TELEMETRY
// =========================================================
function updateDashboard() {
    const total = equipment.length;
    const smallCount = equipment.filter(item => item.category === "small-arms").length;
    const armouredCount = equipment.filter(item => item.category === "armoured").length;
    const missileCount = equipment.filter(item => item.category === "missiles").length;
    const airDefenceCount = equipment.filter(item => item.category === "air-defence").length;

    const indigenousCount = equipment.filter(item => item.origin === "Indigenous").length;
    const jvCount = equipment.filter(item => item.origin === "Joint Venture").length;
    const importedCount = equipment.filter(item => item.origin === "Imported").length;
    const madeInIndiaTotal = indigenousCount + jvCount;
    const madeInIndiaPct = total > 0 ? Math.round((madeInIndiaTotal / total) * 100) : 0;

    document.getElementById("small-count").textContent = smallCount;
    document.getElementById("armoured-count").textContent = armouredCount;
    document.getElementById("missile-count").textContent = missileCount;

    const airDefenceEl = document.getElementById("air-defence-count");
    if (airDefenceEl) {
        airDefenceEl.textContent = airDefenceCount;
    }

    document.getElementById("indigenous-count").textContent = madeInIndiaTotal;

    const breakdownEl = document.getElementById("indigenous-breakdown");
    if (breakdownEl) {
        breakdownEl.textContent = `${indigenousCount} Indigenous · ${jvCount} Joint Venture`;
    }

    const pctEl = document.getElementById("indigenisation-percent");
    const summaryEl = document.getElementById("indigenisation-summary");
    const fillEl = document.getElementById("indigenisation-fill");
    if (pctEl && summaryEl && fillEl) {
        pctEl.textContent = `${madeInIndiaPct}%`;
        summaryEl.textContent = `${madeInIndiaTotal} of ${total} systems Made in India / JV`;
        fillEl.style.width = `${madeInIndiaPct}%`;
    }

    const mixBar = document.getElementById("origin-mix-bar");
    const mixLegend = document.getElementById("origin-mix-legend");
    if (mixBar && mixLegend && total > 0) {
        const indPct = (indigenousCount / total) * 100;
        const jvPct = (jvCount / total) * 100;
        const impPct = (importedCount / total) * 100;

        mixBar.innerHTML = `
            <div class="mix-seg-indigenous" style="width: ${indPct}%" title="Indigenous: ${indigenousCount}"></div>
            <div class="mix-seg-jv" style="width: ${jvPct}%" title="Joint Venture: ${jvCount}"></div>
            <div class="mix-seg-imported" style="width: ${impPct}%" title="Imported: ${importedCount}"></div>
        `;
        mixLegend.textContent =
            `Indigenous: ${indigenousCount} · Joint Venture: ${jvCount} · Imported: ${importedCount}`;
    }
}

// INITIALIZE WEBSITE
updateDashboard();
syncCompareUI();
