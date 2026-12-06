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
    const { data, error } = await client()
        .from("projects")
        .select("id, campaign_id, code, title, summary, description, category, cost_annual, cost_total, duration_years, is_recurring, cost_details, subsidy_info, subsidy_rate_max, location, image_url, vigilance_notes, status, display_order")
        .eq("campaign_id", campaignId)
        .eq("status", "published")
        .eq("is_test", false)
        .order("display_order", { ascending: true });

    if (error) throw error;
    return data || [];
}
