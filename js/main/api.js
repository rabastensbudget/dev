/* ============================================================
   api.js — Read-only Supabase queries for campaigns & projects
   ============================================================ */

function client() {
    if (!window.supabaseClient) {
        throw new Error("Client Supabase non initialisé.");
    }
    return window.supabaseClient;
}

export async function fetchActiveCampaigns() {
    const { data, error } = await client()
        .from("campaigns")
        .select("id, year, slug, title, description, budget_min, budget_max, overrun_margin_pct, starts_at, ends_at, is_active, results_public")
        .eq("is_active", true)
        .order("year", { ascending: false });

    if (error) throw error;
    return data || [];
}

export async function fetchCategories() {
    const { data, error } = await client()
        .from("categories")
        .select("id, slug, label, icon, color, display_order")
        .order("display_order", { ascending: true });

    if (error) throw error;
    return data || [];
}

export async function fetchProjects(campaignId) {
    let query = client()
        .from("valid_projects")
        .select("*")
        .eq("campaign_id", campaignId)
        .eq("status", "published")

    // test are only visible when developing locally
    if (!APP_CONFIG.DEV) {
        query = query.not("is_test", "is", true);
    } 

    const { data, error } = await query
        .order("display_order", { ascending: true });

    console.log("Fetched projects data:", data);

    if (error) throw error;
    return data || [];
}
