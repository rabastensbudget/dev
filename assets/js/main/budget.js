/* ============================================================
   budget.js — Campaign hero, sticky budget gauge & vote recap
   ============================================================ */

import {
    state,
    formatEuros,
    escapeHtml,
    getActiveCampaign,
    getSelectedProjects,
    getBudgetState,
} from "./state.js?v=b5689739.c2f9c3e";
import { openModal, showSuccess, showError } from "../global/modal.js?v=b5689739.c2f9c3e";

function formatDeadline(iso) {
    if (!iso) return null;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

export function renderCampaignHero() {
    const switcherEl = document.getElementById("campaign-switcher");
    const titleEl = document.getElementById("campaign-title");
    const descEl = document.getElementById("campaign-desc");
    const metaEl = document.getElementById("campaign-meta");
    if (!titleEl || !descEl || !metaEl) return;

    const campaign = getActiveCampaign();
    if (!campaign) {
        if (switcherEl) switcherEl.innerHTML = "";
        titleEl.textContent = "Aucune campagne active pour le moment";
        descEl.textContent = "Revenez bientôt pour découvrir les projets proposés au budget participatif.";
        metaEl.innerHTML = "";
        return;
    }

    if (switcherEl) {
        switcherEl.innerHTML = state.campaigns
            .map((c) => {
                const active = c.id === campaign.id ? "active" : "";
                return `<button type="button" class="campaign-pill ${active}" role="tab" aria-selected="${c.id === campaign.id}" data-action="select-campaign" data-campaign-id="${escapeHtml(c.id)}">
                    <span class="material-symbols-outlined" style="font-size:0.95rem">calendar_month</span>
                    <span>Budget ${escapeHtml(c.year)}</span>
                </button>`;
            })
            .join("");
    }

    titleEl.textContent = campaign.title;
    descEl.textContent = campaign.description
        || `Sélectionnez vos projets prioritaires dans la limite de l'enveloppe annuelle (${formatEuros(campaign.budget_min)} à ${formatEuros(campaign.budget_max)}).`;

    const chips = [
        `<span class="campaign-meta-chip"><span class="material-symbols-outlined">account_balance_wallet</span>Enveloppe : ${formatEuros(campaign.budget_max)}</span>`,
        `<span class="campaign-meta-chip"><span class="material-symbols-outlined">ballot</span>${state.projects.length} projets proposés</span>`,
    ];
    if (campaign.overrun_margin_pct > 0) {
        chips.push(`<span class="campaign-meta-chip"><span class="material-symbols-outlined">tune</span>Marge de tolérance : +${campaign.overrun_margin_pct} %</span>`);
    }
    const deadline = formatDeadline(campaign.ends_at);
    if (deadline) {
        chips.push(`<span class="campaign-meta-chip"><span class="material-symbols-outlined">schedule</span>Clôture le ${escapeHtml(deadline)}</span>`);
    }
    metaEl.innerHTML = chips.join("");
}

export function renderBudgetGauge() {
    const gaugeCard = document.querySelector(".budget-gauge");
    const spentEl = document.getElementById("gauge-spent");
    const maxEl = document.getElementById("gauge-max");
    const marginEl = document.getElementById("gauge-margin");
    const countEl = document.getElementById("gauge-count");
    const fillEl = document.getElementById("gauge-fill");
    const tickEl = document.getElementById("gauge-limit-tick");
    const trackEl = document.getElementById("gauge-track");
    const statusEl = document.getElementById("gauge-status");
    const resetBtn = document.getElementById("gauge-reset-btn");
    const validateBtn = document.getElementById("gauge-validate-btn");
    if (!gaugeCard || !spentEl || !maxEl) return;

    const campaign = getActiveCampaign();
    if (!campaign) {
        spentEl.textContent = "0 €";
        maxEl.textContent = "— €";
        if (fillEl) fillEl.style.width = "0%";
        if (resetBtn) resetBtn.disabled = true;
        if (validateBtn) validateBtn.disabled = true;
        return;
    }

    const { status, total, max, maxWithMargin } = getBudgetState();
    const count = state.selectedIds.size;

    spentEl.textContent = formatEuros(total);
    maxEl.textContent = formatEuros(max);
    if (marginEl) {
        marginEl.textContent = campaign.overrun_margin_pct > 0
            ? `(max ${formatEuros(maxWithMargin)} avec +${campaign.overrun_margin_pct}%)`
            : "";
    }
    if (countEl) {
        countEl.textContent = count <= 1 ? `${count} projet` : `${count} projets`;
    }

    const scaleMax = Math.max(maxWithMargin, max, 1);
    const fillPct = Math.min(100, (total / scaleMax) * 100);
    const tickPct = Math.min(100, (max / scaleMax) * 100);

    if (fillEl) fillEl.style.width = `${fillPct.toFixed(1)}%`;
    if (tickEl) {
        tickEl.style.left = `${tickPct.toFixed(1)}%`;
        tickEl.style.display = campaign.overrun_margin_pct > 0 ? "block" : "none";
    }
    if (trackEl) {
        trackEl.setAttribute("aria-valuenow", String(Math.round(fillPct)));
    }

    gaugeCard.classList.remove("state-ok", "state-margin", "state-over");
    if (status === "ok") {
        gaugeCard.classList.add("state-ok");
        const remaining = max - total;
        if (statusEl) statusEl.textContent = `Il vous reste ${formatEuros(remaining)} disponibles dans l'enveloppe.`;
    } else if (status === "margin") {
        gaugeCard.classList.add("state-margin");
        const over = total - max;
        if (statusEl) statusEl.textContent = `Dépassement de ${formatEuros(over)} (dans la marge de tolérance de +${campaign.overrun_margin_pct} %).`;
    } else if (status === "over") {
        gaugeCard.classList.add("state-over");
        const excess = total - maxWithMargin;
        if (statusEl) statusEl.textContent = `Plafond dépassé de ${formatEuros(excess)} : retirez un projet pour valider.`;
    } else {
        if (statusEl) statusEl.textContent = "Sélectionnez vos projets prioritaires ci-dessous.";
    }

    if (resetBtn) resetBtn.disabled = count === 0;
    if (validateBtn) validateBtn.disabled = count === 0 || status === "over";
}

export function openVoteModal() {
    const campaign = getActiveCampaign();
    const selected = getSelectedProjects();
    const { status, total, max, maxWithMargin } = getBudgetState();
    if (!campaign || selected.length === 0 || status === "over") return;

    const bannerEl = document.getElementById("vote-summary-banner");
    const listEl = document.getElementById("vote-summary-list");
    if (bannerEl) {
        const marginNote = status === "margin" ? ` (dans la marge +${campaign.overrun_margin_pct} % jusqu'à ${formatEuros(maxWithMargin)})` : "";
        bannerEl.textContent = `${selected.length} projet(s) sélectionné(s) — Total : ${formatEuros(total)} / ${formatEuros(max)}${marginNote}`;
    }
    if (listEl) {
        listEl.innerHTML = selected
            .map((p) => {
                const code = p.code ? `<strong>${escapeHtml(p.code)}</strong> — ` : "";
                return `<li class="vote-modal__item">
                    <span>${code}${escapeHtml(p.title)}</span>
                    <span class="vote-modal__item-cost">${formatEuros(p.cost_annual)}</span>
                </li>`;
            })
            .join("");
    }
    openModal("vote-modal");
}

export async function copySelectionSummary() {
    const campaign = getActiveCampaign();
    const selected = getSelectedProjects();
    if (!campaign || selected.length === 0) return;

    const { total, max } = getBudgetState();
    const lines = [
        `${campaign.title}`,
        `Total : ${formatEuros(total)} / ${formatEuros(max)} (${selected.length} projets)`,
        "",
        ...selected.map((p) => `- ${p.code ? `[${p.code}] ` : ""}${p.title} : ${formatEuros(p.cost_annual)}`),
    ];
    try {
        await navigator.clipboard.writeText(lines.join("\n"));
        showSuccess("Récapitulatif copié dans le presse-papiers !");
    } catch (err) {
        showError("Impossible de copier le récapitulatif.", err.message || "");
    }
}
