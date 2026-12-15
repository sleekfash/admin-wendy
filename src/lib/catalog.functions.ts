import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { directCakeSizes, startingPrice } from "./public-pricing";
import { isCakeCollection } from "./cake-only-catalog";
import { isCakeDesignProduct } from "./cake-designs";
import { CUSTOM_CAKE_PRODUCT_ID } from "./custom-cake-contract";
import type { AppDatabase } from "@/lib/database.types";

const PROFILE_CATALOG = process.env["PROFILE_CATALOG"] === "1";

function catalogProfile<T>(label: string, work: () => T): T {
  if (!PROFILE_CATALOG) return work();
  const started = performance.now();
  try {
    return work();
  } finally {
    const elapsed = Math.round(performance.now() - started);
    console.log(`[catalog:${label}] ${elapsed}ms`);
  }
}

function publicClient() {
  const key =
    process.env["SUPABASE_PUBLISHABLE_KEY"] || import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"] || import.meta.env["VITE_SUPABASE_URL"];

  // Fail with an actionable, non-secret diagnostic instead of allowing the
  // Supabase SDK to throw an opaque "URL/key required" error.
  const missing = [
    ...(!url ? ["SUPABASE_URL (or VITE_SUPABASE_URL)"] : []),
    ...(!key ? ["SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_PUBLISHABLE_KEY)"] : []),
  ];
  if (missing.length) {
    throw new Error(`[catalog:config] Missing Preview/server environment variable(s): ${missing.join(", ")}`);
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.hostname !== "localhost") {
      throw new Error("Supabase URL must use HTTPS");
    }
  } catch (error) {
    const reason = error instanceof Error ? error.message : "invalid URL";
    throw new Error(`[catalog:config] Invalid Supabase URL: ${reason}`);
  }

  return createClient<AppDatabase>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, {
          ...init,
          headers: h,
          signal: init?.signal
            ? AbortSignal.any([init.signal, AbortSignal.timeout(10_000)])
            : AbortSignal.timeout(10_000),
        });
      },
    },
  });
}

/** Public catalogue read: categories, available products and shop settings. */
export const getCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = publicClient();
  const totalStart = PROFILE_CATALOG ? performance.now() : 0;

  const result = await catalogProfile("fetch", async () => {
    // The settings row is admin-only in the Data API, so the one public field
    // (the WhatsApp number) is read server-side with the trusted client.
    const [cats, prods, settings, groups, choices] = await Promise.all([
      supabase.from("categories").select("*").eq("visible", true).order("sort_order"),
      supabase
        .from("products")
        .select("*")
        .eq("available", true)
        .eq("status", "available")
        .order("sort_order"),
      Promise.resolve({ data: null }),
      supabase
        .from("product_option_groups")
        .select("id, product_id, key, label, required, allow_multiple, available, sort_order")
        .eq("available", true)
        .order("sort_order"),
      supabase
        .from("product_option_choices")
        .select("id, group_id, key, label, price_delta_cents, available, sort_order")
        .eq("available", true)
        .order("sort_order"),
    ]);

    const failures = [
      ["categories", cats.error],
      ["products", prods.error],
      ["product_option_groups", groups.error],
      ["product_option_choices", choices.error],
    ] as const;
    for (const [table, error] of failures) {
      if (!error) continue;
      // Supabase errors are safe to log here: never include request headers,
      // API keys, service credentials, or customer/order data.
      const detail = [
        error.message,
        error.code ? `code=${error.code}` : undefined,
        error.details ? `details=${error.details}` : undefined,
        error.hint ? `hint=${error.hint}` : undefined,
      ].filter(Boolean).join("; ");
      console.error(`[catalog:query] ${table}: ${detail}`);
      throw new Error(`[catalog:query] ${table}: ${detail}`);
    }

    const categories = (cats.data ?? []).filter((c) => isCakeCollection(c.slug));
    const categoryIds = new Set(categories.map((c) => c.id));
    const listedProducts = (prods.data ?? []).filter(
      (p) => p.category_id && categoryIds.has(p.category_id),
    );
    const canonical = listedProducts.find((p) => p.id === CUSTOM_CAKE_PRODUCT_ID);
    const products = listedProducts.filter(
      (p) => !isCakeDesignProduct(p.id, p.category_id) || canonical,
    );
    const productIds = new Set(products.map((p) => p.id));
    const optionGroups = (groups.data ?? []).filter((g) => productIds.has(g.product_id));
    const groupIds = new Set(optionGroups.map((g) => g.id));

    const choicesByGroup = new Map<string, Array<{ key: string; label: string; price_delta_cents: number }>>();
    for (const choice of choices.data ?? []) {
      if (!groupIds.has(choice.group_id)) continue;
      const bucket = choicesByGroup.get(choice.group_id) ?? [];
      bucket.push({
        key: choice.key,
        label: choice.label,
        price_delta_cents: choice.price_delta_cents,
      });
      choicesByGroup.set(choice.group_id, bucket);
    }

    const groupsByProduct = new Map<string, Array<{ id: string; product_id: string; key: string; label: string; required: boolean; allow_multiple: boolean; choices: Array<{ key: string; label: string; price_delta_cents: number }> }>>();
    for (const group of optionGroups) {
      const bucket = groupsByProduct.get(group.product_id) ?? [];
      bucket.push({
        ...group,
        choices: choicesByGroup.get(group.id) ?? [],
      });
      groupsByProduct.set(group.product_id, bucket);
    }

    const canonicalGroups = canonical ? (groupsByProduct.get(canonical.id) ?? []) : [];
    const cakeSizes = canonical ? directCakeSizes(canonical, canonicalGroups) : [];
    const shapedProducts = products.map((p) => {
      const source = isCakeDesignProduct(p.id, p.category_id) ? canonical! : p;
      return {
        ...p,
        price_cents: source.price_cents,
        payment_rule: source.payment_rule,
        pricing_mode: source.pricing_mode,
        deposit_percent: source.deposit_percent,
        deposit_cents: source.deposit_cents,
        buttercream_minimum_cents: source.buttercream_minimum_cents,
        fondant_minimum_cents: source.fondant_minimum_cents,
        starting_price_cents: startingPrice(source, groupsByProduct.get(source.id) ?? []),
      };
    });

    return {
      categories,
      products: shapedProducts,
      settings: settings.data ?? null,
      cake_sizes: cakeSizes,
      option_groups: optionGroups,
      option_choices: (choices.data ?? []).filter((c) => groupIds.has(c.group_id)),
    };
  });

  if (PROFILE_CATALOG) {
    const totalMs = Math.round(performance.now() - totalStart);
    console.log(`[catalog:total] ${totalMs}ms`);
  }

  return result;
});

