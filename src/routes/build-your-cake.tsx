import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PageHeader, Section } from "@/components/site/Bits";
import { AddToBasket } from "@/components/site/AddToBasket";
import { catalogQueryOptions, imageSrc } from "@/lib/shop";
import { CUSTOM_CAKE_PRODUCT_SLUG } from "@/lib/custom-cake-contract";

export const Route = createFileRoute("/build-your-cake")({
  loader: async ({ context }) => {
    const catalog = await context.queryClient.ensureQueryData(catalogQueryOptions);
    const product = catalog.products.find((item) => item.slug === CUSTOM_CAKE_PRODUCT_SLUG);
    if (!product) throw notFound();
    return { product };
  },
  head: () => ({
    meta: [
      { title: "Send us your own design — Wendy's Bakehouse" },
      {
        name: "description",
        content:
          "Build your cake or send us your own design. Choose size and layers, then add colours and design details. Pickup near Kipling and Eglinton West in Etobicoke.",
      },
    ],
  }),
  component: BuildYourCakePage,
});

function BuildYourCakePage() {
  const { product } = Route.useLoaderData();
  return (
    <>
      <PageHeader
        eyebrow="Something different?"
        title="Send us your own design."
        lead="Pick your size and layers, then tell us your colours, theme and design details. Add one inspiration photo if you have one. You see the price before you add the cake to your order."
      />
      <Section>
        <div className="grid items-start gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="overflow-hidden rounded-[1.75rem] bg-[#e8e2e5]">
              <img
                src={imageSrc(product)}
                alt="Custom buttercream cake example"
                className="aspect-[4/5] w-full object-contain"
                loading="eager"
              />
            </div>
            <div className="mt-5">
              <h2 className="font-display text-2xl">Need inspiration?</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Pick a cake you like from our previous designs and choose Recreate to make it yours.
              </p>
              <Link
                to="/menu"
                search={{}}
                className="mt-4 inline-block rounded-sm border border-input px-5 py-3 text-sm font-semibold"
              >
                See more cakes
              </Link>
            </div>
          </div>
          <div className="md:col-span-7">
            <AddToBasket product={product} mode="build" />
          </div>
        </div>
      </Section>
    </>
  );
}
