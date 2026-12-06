/* ============================================================
   main.js — Page bootstrap & campaign switching orchestrator
   ============================================================ */

import { fetchActiveCampaigns, fetchCategories, fetchProjects } from "./api.js?v=062d0dc0.203d912";
import { state, loadSelectionForCampaign } from "./state.js?v=062d0dc0.203d912";
import { renderCampaignHero, renderBudgetGauge } from "./budget.js?v=062d0dc0.203d912";
import { renderCategoryChips, renderProjectsGrid } from "./projects.js?v=062d0dc0.203d912";
import { refreshAdminSession } from "./adminAuth.js?v=062d0dc0.203d912";
import { showError } from "../global/modal.js?v=062d0dc0.203d912";

let initialized = false;

function setLoading(visible) {
    const loader = document.getElementById("loading-screen");
    if (!loader) return;
    loader.classList.toggle("hidden", !visible);
}

async function loadCampaignProjects(campaignId) {
    state.activeCampaignId = campaignId;
    state.activeCategory = "all";
    state.searchQuery = "";
    state.sortBy = "order";

    const searchInput = document.getElementById("project-search");
    const sortSelect = document.getElementById("project-sort");
    if (searchInput) searchInput.value = "";
    if (sortSelect) sortSelect.value = "order";

    if (!campaignId) {
        state.projects = [];
        state.selectedIds = new Set();
    } else {
        state.projects = await fetchProjects(campaignId);
        loadSelectionForCampaign(campaignId);
    }

    renderCampaignHero();
    renderBudgetGauge();
    renderCategoryChips();
    renderProjectsGrid();
}

export async function switchCampaign(campaignId) {
    if (!campaignId || campaignId === state.activeCampaignId) return;
    setLoading(true);
    try {
        await loadCampaignProjects(campaignId);
    } catch (err) {
        console.error("switchCampaign failed:", err);
        showError("Impossible de charger cette campagne.", err.message || String(err));
    } finally {
        setLoading(false);
    }
}

export async function initApp() {
    if (initialized) return;
    initialized = true;
    setLoading(true);

    try {
        if (window.supabaseReady) {
            await window.supabaseReady;
        }

        const [campaigns, categories] = await Promise.all([
            fetchActiveCampaigns(),
            fetchCategories(),
            refreshAdminSession(),
        ]);

        state.campaigns = campaigns;
        state.categories = categories;
        state.categoryById = new Map(categories.map((c) => [c.id, c]));

        const firstId = campaigns[0]?.id || null;
        await loadCampaignProjects(firstId);
    } catch (err) {
        console.error("initApp failed:", err);
        renderCampaignHero();
        renderBudgetGauge();
        showError("Impossible de charger les projets.", err.message || String(err));
    } finally {
        setLoading(false);
    }
}
