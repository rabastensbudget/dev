/* ============================================================
   modal.js — Shared modal helpers (no event listeners here)
   ============================================================ */

export function openModal(modalId) {
    const el = document.getElementById(modalId);
    if (!el) return;
    el.classList.remove("hidden");
    document.body.style.overflow = "hidden";
}

export function closeModal(triggerEl) {
    const overlay = triggerEl?.closest?.(".modal-overlay")
        || (typeof triggerEl === "string" ? document.getElementById(triggerEl) : null);
    if (!overlay) return;
    overlay.classList.add("hidden");
    const anyOpen = document.querySelector(".modal-overlay:not(.hidden)");
    if (!anyOpen) {
        document.body.style.overflow = "";
    }
}

export function closeAllModals() {
    document.querySelectorAll(".modal-overlay:not(.hidden)").forEach((m) => {
        m.classList.add("hidden");
    });
    document.body.style.overflow = "";
}

export function showSuccess(message) {
    const modal = document.getElementById("success-modal");
    if (!modal) return;
    const textEl = modal.querySelector("#text");
    if (textEl) textEl.textContent = message;
    openModal("success-modal");
}

export function showError(title, details = "") {
    const modal = document.getElementById("error-modal");
    if (!modal) return;
    const textEl = modal.querySelector("#text");
    const msgEl = modal.querySelector("#message");
    if (textEl) textEl.textContent = title;
    if (msgEl) msgEl.textContent = details;
    openModal("error-modal");
}
