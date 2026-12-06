/* ============================================================
   state.js — Central client state, budget math & formatting
   ============================================================ */

export const state = {
    campaigns: [],
    activeCampaignId: null,
    categories: [],
    categoryById: new Map(),
    projects: [],
    selectedIds: new Set(),
    activeCategory: "all",
    searchQuery: "",
    sortBy: "order",
    detailProjectId: null,
};

const STORAGE_PREFIX = "rabastens_budget_selection_";

export function formatEuros(amount) {
    if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
        return "— €";
    }
    return `${Math.round(Number(amount)).toLocaleString("fr-FR")} €`;
}

export function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

export function getActiveCampaign() {
    return state.campaigns.find((c) => c.id === state.activeCampaignId) || null;
}

export function getProjectById(projectId) {
    return state.projects.find((p) => p.id === projectId) || null;
}

export function getSelectedProjects() {
    return state.projects.filter((p) => state.selectedIds.has(p.id));
}

export function getTotalCost() {
    return getSelectedProjects().reduce((sum, p) => sum + (Number(p.cost_annual) || 0), 0);
}

export function getMaxWithMargin(campaign = getActiveCampaign()) {
    if (!campaign) return 0;
    const base = Number(campaign.budget_max) || 0;
    const pct = Number(campaign.overrun_margin_pct) || 0;
    return Math.round(base * (1 + pct / 100));
}

export function getBudgetState() {
    const campaign = getActiveCampaign();
    if (!campaign) return { status: "empty", total: 0, max: 0, maxWithMargin: 0 };
    const total = getTotalCost();
    const max = Number(campaign.budget_max) || 0;
    const maxWithMargin = getMaxWithMargin(campaign);
    if (total === 0) return { status: "empty", total, max, maxWithMargin };
    if (total <= max) return { status: "ok", total, max, maxWithMargin };
    if (total <= maxWithMargin) return { status: "margin", total, max, maxWithMargin };
    return { status: "over", total, max, maxWithMargin };
}

export function loadSelectionForCampaign(campaignId) {
    state.selectedIds = new Set();
    if (!campaignId) return;
    try {
        const raw = localStorage.getItem(STORAGE_PREFIX + campaignId);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return;
        const validIds = new Set(state.projects.map((p) => p.id));
        parsed.forEach((id) => {
            if (validIds.has(id)) state.selectedIds.add(id);
        });
    } catch (err) {
        console.warn("Could not restore saved selection:", err);
    }
}

export function saveSelection() {
    if (!state.activeCampaignId) return;
    try {
        localStorage.setItem(
            STORAGE_PREFIX + state.activeCampaignId,
            JSON.stringify(Array.from(state.selectedIds))
        );
    } catch (err) {
        console.warn("Could not persist selection:", err);
    }
}
