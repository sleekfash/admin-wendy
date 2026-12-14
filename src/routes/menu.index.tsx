import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  CtaBand,
  PageHeader,
  ProductCard,
  ProductCardSkeleton,
  Section,
} from "@/components/site/Bits";
import { CatalogNotice } from "@/components/site/CatalogNotice";
import { catalogQueryOptions } from "@/lib/shop";

const TITLE = "Cake Designs — Wendy's Bakehouse, Toronto";
const DESC =
  "Explore custom cake designs from past celebrations. Request a recreation or customize a design for your own occasion. Pickup in Etobicoke, Toronto.";

type Search = { category?: string };

export const Route = createFileRoute("/menu/")({
  validateSearch: (search: Record<string, unknown>): Search => {
    const c = search["category"];
    return typeof c === "string" && c.length > 0 && c.length < 80 ? { category: c } : {};
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions).catch(() => undefined),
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
  component: MenuPage,
});

function MenuPage() {
  const { category } = Route.useSearch();
  const { data, isPending, isError, isFetching, refetch } = useQuery(catalogQueryOptions);

  const categories = data?.categories ?? [];
  const active = categories.find((c) => c.slug === category);
  const items = (data?.products ?? []).filter((p) => !active || p.category_id === active.id);

  return (
    <>
      <PageHeader
        eyebrow="Cake Designs"
        title="Find a design for your celebration."
        lead="Explore cakes designs for past celebrations. Choose a design you love and let us recreate and modify it to make it uniquely yours."
      />

      <Section>
        <div className="mb-8 grid gap-4 rounded-[1.5rem] border border-border bg-secondary p-6 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="eyebrow text-muted-foreground">Make it yours</p>
            <h2 className="mt-2 font-display text-2xl">Build your own cake</h2>
            <p className="mt-2 max-w-[60ch] text-sm text-muted-foreground">
              Choose your cake size and layers, then personalise its finishes and design details. Your price is calculated before checkout.
            </p>
          </div>
          <Link
            to="/build-your-cake"
            className="inline-flex items-center justify-center rounded-sm bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
          >
            Build your cake
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/menu"
            search={{}}
            className={`rounded-sm border px-4 py-2 text-sm font-medium ${
              category ? "border-input" : "border-primary bg-primary text-primary-foreground"
            }`}
          >
            All
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              to="/menu"
              search={{ category: c.slug }}
              className={`rounded-sm border px-4 py-2 text-sm font-medium ${
                category === c.slug
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input"
              }`}
            >
              {c.name}
            </Link>
          ))}
          {!isPending && (
            <span className="ml-auto text-sm text-muted-foreground">{items.length} items</span>
          )}
        </div>

        {isError && <CatalogNotice retry={() => void refetch()} busy={isFetching} cached={!!data} />}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {isPending
            ? Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : items.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>

        {!isPending && !isError && items.length === 0 && (
          <p className="mt-10 text-sm text-muted-foreground">
            Nothing in this collection yet — check back soon.
          </p>
        )}

        <p className="mt-10 max-w-[70ch] text-sm text-muted-foreground">
          These photographs are examples of cakes previously created for customers. Open a design
          to request a recreation or personalize it. Every size and selected option is itemized
          before checkout, so you can confirm the final total for your order.
        </p>
      </Section>

      <CtaBand />
    </>
  );
}
