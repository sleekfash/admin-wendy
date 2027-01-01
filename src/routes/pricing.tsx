import { CatalogRouteError } from "@/components/site/CatalogNotice";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { CtaBand, PageHeader, Section } from "@/components/site/Bits";
import { isCakeDesignProduct } from "@/lib/cake-designs";
import { isCustomCakeProduct } from "@/lib/custom-cake-contract";
import {
  catalogQueryOptions,
  formatMoney,
  priceLabel,
  packLabel,
  type ShopProduct,
} from "@/lib/shop";

const TITLE = "Price list — Wendy's Bakehouse, Etobicoke";
const DESC =
  "Prices for custom buttercream cakes and cupcakes in Etobicoke. Pay by card or Interac e-Transfer. Pickup near Kipling and Eglinton West.";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  errorComponent: CatalogRouteError,
  notFoundComponent: () => (
    <Section>
      <p className="text-muted-foreground">That page does not exist.</p>
    </Section>
  ),
  component: PricingPage,
});

/** Upgrades that genuinely change the price, shown so the total is never a surprise. */
function upgrades(product: ShopProduct) {
  if (isCakeDesignProduct(product.id, product.category_id)) return [];
  return product.options
    .filter((group) => !(product.slug === "tiered-celebration-cake" && group.key === "size-layers"))
    .flatMap((group) =>
    group.choices
      .filter((choice) => choice.price_delta_cents !== 0)
      .map((choice) => ({
        label: `${product.name} — ${choice.label}`,
        delta: choice.price_delta_cents,
      })),
  );
}

function PricingPage() {
  const { products, categories } = useSuspenseQuery(catalogQueryOptions).data;

  const cake = products.find((p) => p.slug === "tiered-celebration-cake");
  const cakeSizes = cake?.direct_cake_sizes ?? [];
  const listed = products
    .filter((p) => p.available && p.price_cents != null)
    .sort((a, b) => a.sort_order - b.sort_order);

  const grouped = categories
    .map((category) => ({
      category,
      items: listed.filter((p) => p.category_id === category.id),
    }))
    .filter((g) => g.items.length > 0);

  const uncategorised = listed.filter((p) => !p.category_id);
  if (uncategorised.length > 0) {
    grouped.push({
      category: { ...categories[0]!, id: "other", name: "More from the bakehouse" },
      items: uncategorised,
    });
  }

  const allUpgrades = listed.flatMap(upgrades);
  const leadTimes = [...new Set(listed.map((p) => p.lead_time).filter(Boolean))];

  return (
    <>
      <PageHeader
        eyebrow="Price list"
        title="What everything costs, in plain numbers."
        lead="Prices are shown before you pay. All cakes are buttercream. For fondant or your own design, ask on WhatsApp. There are no other fees except delivery."
      />

      <Section>
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-7">
            {grouped.map(({ category, items }) => (
              <section key={category.id} className="mb-12">
                <h2 className="text-3xl">{category.name}</h2>
                <dl className="mt-6 divide-y divide-border border-y border-border">
                  {items.map((p) => {
                    const pack = packLabel(p);
                    return (
                      <div key={p.slug} className="flex items-baseline justify-between gap-6 py-4">
                        <dt>
                          <Link
                            to="/menu/$slug"
                            params={{ slug: p.slug }}
                            className="font-medium hover:text-primary"
                          >
                            {p.name}
                          </Link>
                          {pack && (
                            <span className="block text-sm text-muted-foreground">{pack}</span>
                          )}
                          {p.payment_rule === "deposit" && (
                            <span className="block text-sm text-muted-foreground">
                              {isCustomCakeProduct(p.id)
                                ? "70% deposit or pay in full at checkout"
                                : p.deposit_percent != null
                                  ? `${p.deposit_percent}% deposit or pay in full at checkout`
                                  : `${formatMoney(p.deposit_cents)} deposit or pay in full at checkout`}
                            </span>
                          )}
                        </dt>
                        <dd className="shrink-0 text-right">
                          <span className="font-display text-lg text-gold">{priceLabel(p)}</span>
                          {p.lead_time && (
                            <span className="block text-xs text-muted-foreground">
                              {p.lead_time} notice
                            </span>
                          )}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </section>
            ))}

            {cakeSizes.length > 0 && (
              <section className="mb-12">
                <h2 className="text-3xl">Pick the width, then the layers</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  These are complete starting prices for the size and layers you choose, before
                  extras and finishes.
                </p>
                <dl className="mt-6 divide-y divide-border border-y border-border">
                  {cakeSizes.map((size) => (
                    <div key={size.key} className="flex justify-between gap-6 py-3">
                      <dt>{size.key.replaceAll("-", " ").replace("inch", "inch ·")}</dt>
                      <dd className="font-display text-lg text-gold">{formatMoney(size.price_cents)}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {allUpgrades.length > 0 && (
              <>
                <h2 className="text-3xl">Extras that add to the price</h2>
                <dl className="mt-6 divide-y divide-border border-y border-border">
                  {allUpgrades.map((u) => (
                    <div key={u.label} className="flex items-baseline justify-between gap-6 py-4">
                      <dt className="text-sm md:text-base">{u.label}</dt>
                      <dd className="shrink-0 font-display text-lg text-gold">
                        {u.delta > 0 ? "+" : "−"}
                        {formatMoney(Math.abs(u.delta))}
                      </dd>
                    </div>
                  ))}
                </dl>
              </>
            )}

            {leadTimes.length > 0 && (
              <>
                <h2 className="mt-14 text-3xl">Some designs need more notice</h2>
                <ul className="mt-6 flex flex-wrap gap-3">
                  {leadTimes.map((lead) => (
                    <li
                      key={lead}
                      className="rounded-sm border border-border px-4 py-2 text-sm text-muted-foreground"
                    >
                      {lead}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <aside className="md:col-span-5">
            <div className="rounded-lg border border-border bg-secondary p-6">
              <h2 className="font-display text-2xl">Payment and pickup</h2>
              <ul className="mt-5 space-y-4 text-sm text-muted-foreground">
                <li>
                  <strong className="text-foreground">Payment confirms your booking.</strong> You can
                  pay 70% now or pay in full at checkout. Delivery is charged in full. The remaining
                  30% of product costs is due before pickup or delivery.
                </li>
                <li>
                  <strong className="text-foreground">Pickup is near Kipling and Eglinton West</strong>{" "}
                  in Etobicoke. You get the full address after payment. We deliver to covered GTA
                  areas and work out the fee from the driving distance.
                </li>
                <li>
                  <strong className="text-foreground">Every tier is real cake</strong>, with no
                  Styrofoam. Fondant covering is a priced extra; fondant, custom design, tiers or a
                  wedding cake are custom orders — ask on WhatsApp.
                </li>
                <li>
                  <strong className="text-foreground">All cakes are buttercream.</strong> Photos are
                  for reference, so colours, toppers and decorations may differ from the picture.
                </li>
              </ul>
              <Link
                to="/build-your-cake"
                className="mt-7 inline-block rounded-sm bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
              >
                Send us your own design
              </Link>
            </div>
          </aside>
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
