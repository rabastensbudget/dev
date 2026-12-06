console.log("executing:", "config.js");

SITE_URL = "https://rabastensbudget.github.io/dev"

APP_CONFIG = {
    DEV: true,
    SUPABASE_URL: "https://eruwwvrhnrterbjschzl.supabase.co",
    SUPABASE_ANON_KEY: "sb_publishable_dJxmH9k78M14gRvbVHArJw_RYyZJTFk",
    EMAIL_ADDRESS: "rabastens.budget@proton.me",
    EMAIL_NAME: "Rabastens Budget Dev",
    API_TIMEOUT_MS: 5000
};

/* mobile debug console, never loaded in release builds */
if (APP_CONFIG.DEV) {
    const erudaScript = document.createElement("script");
    erudaScript.src = "https://cdn.jsdelivr.net/npm/eruda@3";
    erudaScript.onload = () => eruda.init();
    document.head.appendChild(erudaScript);
}

