console.log("executing:", "config.js");

SITE_URL = "__SITE_URL__"

APP_CONFIG = {
    DEV: __DEPLOY_DEV__,
    SUPABASE_URL: "__SUPABASE_URL__",
    SUPABASE_ANON_KEY: "__SUPABASE_ANON_KEY__",
    EMAIL_ADDRESS: "__SUPABASE_EMAIL_ADDRESS__",
    EMAIL_NAME: "__SUPABASE_EMAIL_NAME__",
    API_TIMEOUT_MS: 5000
};

/* mobile debug console, never loaded in release builds */
if (APP_CONFIG.DEV) {
    const erudaScript = document.createElement("script");
    erudaScript.src = "https://cdn.jsdelivr.net/npm/eruda@3";
    erudaScript.onload = () => eruda.init();
    document.head.appendChild(erudaScript);
}

