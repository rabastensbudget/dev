/* ============================================================
   projects.js — Category filters, project cards & detail modal
   ============================================================ */

import {
    state,
    formatEuros,
    escapeHtml,
    getProjectById,
    saveSelection,
} from "./state.js?v=0c5cc7a5.c8451a8";
import { renderBudgetGauge } from "./budget.js?v=0c5cc7a5.c8451a8";
import { openModal } from "../global/modal.js?v=0c5cc7a5.c8451a8";

function getCategoryMeta(catId) {
    return state.categoryById.get(catId) || {
        id: catId,
        label: `Catégorie ${catId}`,
        icon: "category",
        color: "#0d2c87",
    };
}

export function renderCategoryChips() {
    const container = document.getElementById("category-chips");
    if (!container) return;

    const allActive = state.activeCategory === "all" ? "active" : "";
    const chips = [
        `<button type="button" class="cat-chip ${allActive}" data-action="filter-category" data-category="all">
            <span class="material-symbols-outlined">apps</span>
            <span>Tous (${state.projects.length})</span>
        </button>`,
    ];

    for (const cat of state.categories) {
        const count = state.projects.filter((p) => Array.isArray(p.category) && p.category.includes(cat.id)).length;
        if (count === 0) continue;
        const active = String(state.activeCategory) === String(cat.id) ? "active" : "";
        const color = escapeHtml(cat.color || "#0d2c87");
        const icon = escapeHtml(cat.icon || "label");
        chips.push(
            `<button type="button" class="cat-chip ${active}" style="--chip-color:${color}" data-action="filter-category" data-category="${cat.id}">
                <span class="material-symbols-outlined">${icon}</span>
                <span>${escapeHtml(cat.label)} (${count})</span>
            </button>`
        );
    }

    container.innerHTML = chips.join("");
}

function getFilteredProjects() {
    const q = state.searchQuery.trim().toLowerCase();
    let list = state.projects.filter((p) => {
        if (state.activeCategory !== "all") {
            const targetId = Number(state.activeCategory);
            if (!Array.isArray(p.category) || !p.category.includes(targetId)) return false;
        }
        if (q) {
            const haystack = [p.code, p.title, p.summary, p.description, p.location]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();
            if (!haystack.includes(q)) return false;
        }
        return true;
    });

    list = [...list];
    switch (state.sortBy) {
        case "cost-asc":
            list.sort((a, b) => (a.cost_annual || 0) - (b.cost_annual || 0));
            break;
        case "cost-desc":
            list.sort((a, b) => (b.cost_annual || 0) - (a.cost_annual || 0));
            break;
        case "selected":
            list.sort((a, b) => {
                const sa = state.selectedIds.has(a.id) ? 0 : 1;
                const sb = state.selectedIds.has(b.id) ? 0 : 1;
                return sa - sb || (a.display_order || 0) - (b.display_order || 0);
            });
            break;
        default:
            list.sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
    }
    return list;
}

function renderCardHtml(p) {
    const selected = state.selectedIds.has(p.id);
    const primaryCat = getCategoryMeta(Array.isArray(p.category) ? p.category[0] : null);
    const mediaHtml = p.image_url
        ? `<img class="project-card__img" src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.title)}" loading="lazy">`
        : `<div class="project-card__placeholder" style="background: linear-gradient(135deg, ${escapeHtml(primaryCat.color || "#0d2c87")}, #2447a8)">
               <span class="material-symbols-outlined">${escapeHtml(primaryCat.icon || "lightbulb")}</span>
           </div>`;

    const catTags = (Array.isArray(p.category) ? p.category : [])
        .map((cid) => {
            const c = getCategoryMeta(cid);
            return `<span class="project-cat-tag" style="background:${escapeHtml(c.color || "#0d2c87")}">
                <span class="material-symbols-outlined">${escapeHtml(c.icon || "label")}</span>
                <span>${escapeHtml(c.label)}</span>
            </span>`;
        })
        .join("");

    let costSub = "";
    if (p.duration_years > 1 && p.cost_total) {
        costSub = `${formatEuros(p.cost_total)} sur ${p.duration_years} ans`;
    } else if (p.is_recurring) {
        costSub = "Dépense annuelle récurrente";
    } else {
        costSub = "Investissement ponctuel";
    }

    const codeBadge = p.code ? `<span class="project-code-badge">${escapeHtml(p.code)}</span>` : "<span></span>";
    const subsidyBadge = p.subsidy_rate_max
        ? `<span class="project-subsidy-badge">Subvention jusqu'à ${p.subsidy_rate_max} %</span>`
        : "";
    const selectedRibbon = selected
        ? `<span class="project-selected-ribbon"><span class="material-symbols-outlined">check_circle</span>Choisi</span>`
        : "";

    const locationHtml = p.location
        ? `<div class="project-card__location"><span class="material-symbols-outlined">location_on</span><span>${escapeHtml(p.location)}</span></div>`
        : "";

    return `
    <article class="project-card ${selected ? "selected" : ""}" data-project-id="${escapeHtml(p.id)}">
        <div class="project-card__media" data-action="open-project-detail" data-project-id="${escapeHtml(p.id)}">
            ${mediaHtml}
            <div class="project-card__top-badges">${codeBadge}${subsidyBadge}</div>
            ${selectedRibbon}
        </div>
        <div class="project-card__body">
            <div class="project-card__cats">${catTags}</div>
            <h3 class="project-card__title" data-action="open-project-detail" data-project-id="${escapeHtml(p.id)}">${escapeHtml(p.title)}</h3>
            <p class="project-card__summary">${escapeHtml(p.summary || p.description || "")}</p>
            ${locationHtml}
        </div>
        <div class="project-card__footer">
            <div class="project-card__cost">
                <span class="project-card__cost-main">${formatEuros(p.cost_annual)}</span>
                <span class="project-card__cost-sub">${escapeHtml(costSub)}</span>
            </div>
            <div class="project-card__btns">
                <button type="button" class="card-detail-btn" data-action="open-project-detail" data-project-id="${escapeHtml(p.id)}" title="Voir la fiche complète" aria-label="Détails">
                    <span class="material-symbols-outlined">visibility</span>
                </button>
                <button type="button" class="card-toggle-btn ${selected ? "selected" : ""}" data-action="toggle-project" data-project-id="${escapeHtml(p.id)}">
                    <span class="material-symbols-outlined">${selected ? "check" : "add"}</span>
                    <span>${selected ? "Choisi" : "Choisir"}</span>
                </button>
            </div>
        </div>
    </article>`;
}

export function renderProjectsGrid() {
    const gridEl = document.getElementById("projects-grid");
    const emptyEl = document.getElementById("projects-empty");
    if (!gridEl || !emptyEl) return;

    const list = getFilteredProjects();
    if (list.length === 0) {
        gridEl.innerHTML = "";
        emptyEl.classList.remove("hidden");
        return;
    }
    emptyEl.classList.add("hidden");
    gridEl.innerHTML = list.map(renderCardHtml).join("");
}

function syncDetailToggleButton(projectId) {
    const btn = document.getElementById("detail-toggle-btn");
    const icon = document.getElementById("detail-toggle-icon");
    const label = document.getElementById("detail-toggle-label");
    if (!btn || !icon || !label) return;

    const selected = state.selectedIds.has(projectId);
    btn.classList.toggle("btn-danger", selected);
    btn.classList.toggle("btn-primary", !selected);
    icon.textContent = selected ? "remove_circle" : "add_circle";
    label.textContent = selected ? "Retirer de mon budget" : "Ajouter à mon budget";
}

export function openProjectDetail(projectId) {
    const p = getProjectById(projectId);
    if (!p) return;
    state.detailProjectId = projectId;

    const primaryCat = getCategoryMeta(Array.isArray(p.category) ? p.category[0] : null);
    const heroEl = document.getElementById("detail-hero");
    const badgesEl = document.getElementById("detail-badges");
    const titleEl = document.getElementById("detail-title");
    const costBoxEl = document.getElementById("detail-cost-box");
    const descEl = document.getElementById("detail-description");
    const metaEl = document.getElementById("detail-meta");
    const vigWrap = document.getElementById("detail-vigilance");
    const vigText = document.getElementById("detail-vigilance-text");

    if (heroEl) {
        heroEl.innerHTML = p.image_url
            ? `<img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.title)}">`
            : `<div class="project-card__placeholder" style="background: linear-gradient(135deg, ${escapeHtml(primaryCat.color || "#0d2c87")}, #2447a8)">
                   <span class="material-symbols-outlined">${escapeHtml(primaryCat.icon || "lightbulb")}</span>
               </div>`;
    }

    if (badgesEl) {
        const parts = [];
        if (p.code) parts.push(`<span class="project-code-badge">${escapeHtml(p.code)}</span>`);
        (Array.isArray(p.category) ? p.category : []).forEach((cid) => {
            const c = getCategoryMeta(cid);
            parts.push(`<span class="project-cat-tag" style="background:${escapeHtml(c.color || "#0d2c87")}">
                <span class="material-symbols-outlined">${escapeHtml(c.icon || "label")}</span>
                <span>${escapeHtml(c.label)}</span>
            </span>`);
        });
        badgesEl.innerHTML = parts.join("");
    }

    if (titleEl) titleEl.textContent = p.title;

    if (costBoxEl) {
        const items = [`<div><strong>Coût annuel :</strong> ${formatEuros(p.cost_annual)}</div>`];
        if (p.duration_years > 1 && p.cost_total) {
            items.push(`<div><strong>Total pluriannuel :</strong> ${formatEuros(p.cost_total)} (${p.duration_years} ans)</div>`);
        }
        if (p.is_recurring) {
            items.push(`<div><strong>Type :</strong> Dépense récurrente</div>`);
        }
        if (p.cost_details) {
            items.push(`<div><strong>Détail :</strong> ${escapeHtml(p.cost_details)}</div>`);
        }
        costBoxEl.innerHTML = items.join("");
    }

    if (descEl) descEl.textContent = p.description || p.summary || "";

    if (metaEl) {
        const rows = [];
        if (p.location) {
            rows.push(`<div class="detail-meta-row"><span class="material-symbols-outlined">location_on</span><span><strong>Lieu :</strong> ${escapeHtml(p.location)}</span></div>`);
        }
        if (p.subsidy_info || p.subsidy_rate_max) {
            const txt = p.subsidy_info || `Subventionnable jusqu'à ${p.subsidy_rate_max} %`;
            rows.push(`<div class="detail-meta-row"><span class="material-symbols-outlined">savings</span><span><strong>Subventions possibles :</strong> ${escapeHtml(txt)}</span></div>`);
        }
        metaEl.innerHTML = rows.join("");
    }

    if (vigWrap && vigText) {
        if (p.vigilance_notes) {
            vigText.textContent = p.vigilance_notes;
            vigWrap.classList.remove("hidden");
        } else {
            vigWrap.classList.add("hidden");
        }
    }

    syncDetailToggleButton(projectId);
    openModal("project-detail-modal");
}

export function toggleProjectSelection(projectId) {
    if (!projectId) return;
    if (state.selectedIds.has(projectId)) {
        state.selectedIds.delete(projectId);
    } else {
        state.selectedIds.add(projectId);
    }
    saveSelection();
    renderBudgetGauge();
    renderProjectsGrid();
    if (state.detailProjectId === projectId) {
        syncDetailToggleButton(projectId);
    }
}

export function toggleProjectFromModal() {
    if (state.detailProjectId) {
        toggleProjectSelection(state.detailProjectId);
    }
}

export function clearSelection() {
    state.selectedIds.clear();
    saveSelection();
    renderBudgetGauge();
    renderProjectsGrid();
}

export function setCategoryFilter(category) {
    state.activeCategory = category;
    renderCategoryChips();
    renderProjectsGrid();
}

export function setSearchQuery(query) {
    state.searchQuery = query;
    renderProjectsGrid();
}

export function setSortBy(sortBy) {
    state.sortBy = sortBy;
    renderProjectsGrid();
}

export function resetFilters() {
    state.activeCategory = "all";
    state.searchQuery = "";
    state.sortBy = "order";
    const searchInput = document.getElementById("project-search");
    const sortSelect = document.getElementById("project-sort");
    if (searchInput) searchInput.value = "";
    if (sortSelect) sortSelect.value = "order";
    renderCategoryChips();
    renderProjectsGrid();
}
