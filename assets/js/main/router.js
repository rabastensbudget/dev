/* ============================================================
   router.js — Single event listener hub for the entire page
   ============================================================ */

import { openModal, closeModal, closeAllModals } from "../global/modal.js?v=f3e89e62.d08a1e6";
import { initApp, switchCampaign } from "./main.js?v=f3e89e62.d08a1e6";
import { openVoteModal, copySelectionSummary } from "./budget.js?v=f3e89e62.d08a1e6";
import {
    openProjectDetail,
    toggleProjectSelection,
    toggleProjectFromModal,
    clearSelection,
    setCategoryFilter,
    setSearchQuery,
    setSortBy,
    resetFilters,
} from "./projects.js?v=f3e89e62.d08a1e6";
import {
    openAdminLoginModal,
    handleAdminLogin,
    handleAdminLogout,
} from "./adminAuth.js?v=f3e89e62.d08a1e6";

/* === DISPATCHERS === */
async function handleClick(el) {
    switch (el.dataset.action) {
        case "select-campaign":
            await switchCampaign(el.dataset.campaignId);
            break;

        case "filter-category":
            setCategoryFilter(el.dataset.category);
            break;

        case "reset-filters":
            resetFilters();
            break;

        case "open-project-detail":
            openProjectDetail(el.dataset.projectId);
            break;

        case "toggle-project":
            toggleProjectSelection(el.dataset.projectId);
            break;

        case "toggle-project-from-modal":
            toggleProjectFromModal();
            break;

        case "clear-selection":
            clearSelection();
            break;

        case "open-vote-modal":
            openVoteModal();
            break;

        case "copy-selection-summary":
            await copySelectionSummary();
            break;

        case "open-help-modal":
            openModal("help-modal");
            break;

        case "open-admin-login":
            await openAdminLoginModal();
            break;

        case "admin-logout":
            await handleAdminLogout();
            break;

        case "close-modal":
            closeModal(el);
            break;

        default:
            console.warn("unknown 'click' action:", el.dataset.action);
    }
}

function handleInput(el) {
    switch (el.dataset.inputType) {
        case "project-search":
            setSearchQuery(el.value);
            break;

        default:
            console.warn("unknown 'input' type:", el.dataset.inputType);
    }
}

function handleChange(el) {
    switch (el.dataset.changeType) {
        case "project-sort":
            setSortBy(el.value);
            break;

        default:
            console.warn("unknown 'change' type:", el.dataset.changeType);
    }
}

async function handleSubmit(formEl) {
    switch (formEl.dataset.submitAction) {
        case "admin-login":
            await handleAdminLogin(formEl);
            break;

        default:
            console.warn("unknown 'submit' action:", formEl.dataset.submitAction);
    }
}

/* === ALL DOM EVENT LISTENERS === */
document.addEventListener("click", async (event) => {
    if (!event.target.closest("[data-allow-action]") && event.target.closest("[data-no-action]")) return;
    const el = event.target.closest("[data-action]");
    if (!el) return;
    event.preventDefault();
    await handleClick(el);
});

document.addEventListener("input", (event) => {
    const el = event.target.closest("[data-input-type]");
    if (!el) return;
    handleInput(el);
});

document.addEventListener("change", (event) => {
    const el = event.target.closest("[data-change-type]");
    if (!el) return;
    handleChange(el);
});

document.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formEl = event.target.closest("[data-submit-action]");
    if (!formEl) return;
    await handleSubmit(formEl);
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeAllModals();
    }
});

function onReady() {
    document.documentElement.classList.add("ready");
    initApp();
}

if (document.readyState === "complete") {
    onReady();
} else {
    window.addEventListener("load", onReady);
}

