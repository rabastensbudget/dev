/* ============================================================
   adminAuth.js — Top-right Admin Connect button & login modal
   ============================================================ */

import { openModal, closeModal, showSuccess } from "../global/modal.js?v=b5689739.c2f9c3e";

let currentUser = null;
let currentProfile = null;

function setHeaderButtonState() {
    const btn = document.getElementById("admin-connect-btn");
    const icon = document.getElementById("admin-connect-icon");
    const label = document.getElementById("admin-connect-label");
    if (!btn || !icon || !label) return;

    if (currentUser) {
        btn.classList.add("connected");
        icon.textContent = "verified_user";
        const displayName = currentProfile?.first_name || currentUser.email.split("@")[0];
        label.textContent = displayName;
        btn.title = `Connecté : ${currentUser.email}`;
    } else {
        btn.classList.remove("connected");
        icon.textContent = "admin_panel_settings";
        label.textContent = "Admin";
        btn.title = "Connexion administrateur";
    }
}

function syncModalState() {
    const form = document.getElementById("admin-login-form");
    const panel = document.getElementById("admin-connected-panel");
    const errEl = document.getElementById("admin-login-error");
    if (!form || !panel) return;

    if (errEl) {
        errEl.textContent = "";
        errEl.classList.add("hidden");
    }

    if (currentUser) {
        form.classList.add("hidden");
        panel.classList.remove("hidden");
        const nameEl = document.getElementById("admin-connected-name");
        const emailEl = document.getElementById("admin-connected-email");
        const fullName = [currentProfile?.first_name, currentProfile?.last_name].filter(Boolean).join(" ");
        if (nameEl) nameEl.textContent = fullName || "Administrateur";
        if (emailEl) emailEl.textContent = currentUser.email;
    } else {
        panel.classList.add("hidden");
        form.classList.remove("hidden");
    }
}

export async function refreshAdminSession() {
    try {
        const { data, error } = await window.supabaseClient.auth.getSession();
        if (error || !data?.session?.user) {
            currentUser = null;
            currentProfile = null;
            setHeaderButtonState();
            return;
        }
        currentUser = data.session.user;
        const { data: profile } = await window.supabaseClient
            .from("profiles")
            .select("first_name, last_name, role, email")
            .eq("id", currentUser.id)
            .maybeSingle();
        currentProfile = profile || null;
    } catch (err) {
        console.warn("refreshAdminSession failed:", err);
        currentUser = null;
        currentProfile = null;
    }
    setHeaderButtonState();
}

export async function openAdminLoginModal() {
    await refreshAdminSession();
    syncModalState();
    openModal("admin-login-modal");
    if (!currentUser) {
        document.getElementById("admin-email")?.focus();
    }
}

export async function handleAdminLogin(formEl) {
    const emailInput = formEl.querySelector("#admin-email");
    const passwordInput = formEl.querySelector("#admin-password");
    const errEl = document.getElementById("admin-login-error");
    const submitBtn = document.getElementById("admin-login-submit");

    const email = emailInput?.value.trim() || "";
    const password = passwordInput?.value || "";

    if (!email || !password) return;

    if (errEl) errEl.classList.add("hidden");
    if (submitBtn) submitBtn.disabled = true;

    try {
        const { error } = await window.supabaseClient.auth.signInWithPassword({ email, password });
        if (error) {
            if (errEl) {
                errEl.textContent = "Identifiants incorrects ou compte non autorisé.";
                errEl.classList.remove("hidden");
            }
            return;
        }
        if (passwordInput) passwordInput.value = "";
        await refreshAdminSession();
        syncModalState();
    } catch (err) {
        if (errEl) {
            errEl.textContent = `Erreur de connexion : ${err.message || err}`;
            errEl.classList.remove("hidden");
        }
    } finally {
        if (submitBtn) submitBtn.disabled = false;
    }
}

export async function handleAdminLogout() {
    await window.supabaseClient.auth.signOut();
    currentUser = null;
    currentProfile = null;
    setHeaderButtonState();
    closeModal("admin-login-modal");
    showSuccess("Vous êtes déconnecté.");
}
