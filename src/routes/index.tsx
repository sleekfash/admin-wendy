import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Clock, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { BUSINESS } from "@/data/catalog";
import { CatalogNotice } from "@/components/site/CatalogNotice";
import { HeroImageSlider } from "@/components/site/HeroImageSlider";
import { TestimonialSlider } from "@/components/site/TestimonialSlider";
import {
  CtaBand,
  Eyebrow,
  ProductCard,
  ProductCardSkeleton,
  Section,
} from "@/components/site/Bits";
import { catalogQueryOptions } from "@/lib/shop";
import { useShopContact } from "@/lib/use-shop-contact";

const TITLE = "Wendy's Bakehouse — Custom cakes and pastries, Etobicoke, Toronto";
const DESC =
  "Custom buttercream cakes and Nigerian pastries, made to order in Etobicoke. Order a cake or send us your own design.";

export const Route = createFileRoute("/")({
  // A catalogue outage must not replace the original hero with an error page.
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(catalogQueryOptions).catch(() => undefined),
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
  component: Index,
});

const STEPS = [
  {
    n: "01",
    t: "Pick a cake",
    d: "Pick a cake or cupcakes and see the price.",
  },
  {
    n: "02",
    t: "Choose your date",
    d: "Choose your date, then pickup near Kipling and Eglinton West or delivery to a covered GTA area.",
  },
  {
    n: "03",
    t: "Pay",
    d: "Pay by card or Interac e-Transfer, or message us on WhatsApp. Payment confirms your booking. You can pay 70% now or pay in full at checkout.",
  },
];

function Index() {
  const contact = useShopContact();
  const { data, isPending, isError, isFetching, refetch } = useQuery(catalogQueryOptions);
  const products = data?.products ?? [];
  const signature = products.slice(0, 4);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-[#201619] text-white">
        <HeroImageSlider />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_20%,rgba(32,22,25,0.4)_42%,#201619_75%)] md:bg-[linear-gradient(90deg,#201619_19%,#201619_31%,rgba(32,22,25,0.86)_43%,transparent_69%)]"
        />
        <div className="mx-auto flex min-h-[720px] max-w-[1200px] items-end px-5 pb-12 pt-24 md:min-h-[680px] md:items-center md:py-20 xl:min-h-[760px]">
          <div className="w-full md:max-w-[49%] md:pr-8">
            <p className="eyebrow text-[#ffc4d5]">
              Now booking {BUSINESS.bookingMonth} · Custom cakes and pastries
            </p>
            <h1 className="mt-4 text-3xl font-bold leading-[1.12] text-white md:text-[2.625rem]">
              <span className="text-[#ffc4d5]">Wendy&rsquo;s Bakehouse</span>
            </h1>
            <p className="mt-4 max-w-[48ch] text-sm text-white/90 md:text-base">
              Custom buttercream cakes and Nigerian pastries, made to order in Etobicoke.
            </p>
            <p className="mt-3 max-w-[48ch] text-sm text-white/80 md:text-base">
              Every tier is real cake, with no Styrofoam. Prices are shown on each cake, and there
              are no other fees except delivery.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/menu"
                className="rounded-sm bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Order a cake
              </Link>
              <Link
                to="/build-your-cake"
                className="rounded-sm border border-white/50 bg-black/20 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
              >
                Send us your own design
              </Link>
            </div>
            <ul className="mt-10 grid gap-4 border-t border-white/25 pt-6 text-sm text-white/85 sm:grid-cols-3">
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#ffc4d5]" aria-hidden="true" /> Certified food
                handler
              </li>
              <li className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#ffc4d5]" aria-hidden="true" /> Real cake in every
                tier
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#ffc4d5]" aria-hidden="true" /> Pickup in Etobicoke
              </li>
            </ul>
          </div>
        </div>
      </section>

      <Section tone="sand">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow>Pick your cake</Eyebrow>
            <h2 className="mt-4 text-3xl md:text-4xl">Pick your cake.</h2>
          </div>
          <Link to="/menu" className="border-b-2 border-gold pb-1 text-sm font-semibold">
            See more cakes
          </Link>
        </div>
        <p className="mt-5 max-w-[65ch] text-sm text-muted-foreground">
          All cakes are buttercream. For fondant or your own design,{" "}
          <a
            href={contact.whatsapp}
            target="_blank"
            rel="noreferrer noopener"
            className="font-semibold text-foreground underline decoration-gold underline-offset-4"
          >
            ask on WhatsApp
          </a>
          . Tap the cake you like.
        </p>
        {(isError || (!isPending && products.length === 0)) && (
          <CatalogNotice
            retry={() => void refetch()}
            busy={isFetching}
            cached={products.length > 0}
            empty={!isError}
          />
        )}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-busy={isPending}>
          {isPending
            ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : signature.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
        <p className="mt-10 max-w-[70ch] text-sm text-muted-foreground">
          There are no other fees except delivery. Photos are for reference, so your cake may differ
          a little. Some designs need more notice, and it shows on the cake.
        </p>
      </Section>

      <Section>
        <Eyebrow>How to order</Eyebrow>
        <h2 className="mt-4 text-3xl md:text-4xl">Pick a cake. Choose a date. Pay.</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="border-t-2 border-gold/50 pt-5">
              <span className="font-display text-3xl text-gold">{s.n}</span>
              <h3 className="mt-3 font-display text-xl">{s.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section>
        <div className="grid items-center gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Eyebrow>Real feedback</Eyebrow>
            <h2 className="mt-4 text-3xl md:text-4xl">What customers say.</h2>
            <p className="mt-5 text-muted-foreground">
              Real messages from customers after their cakes arrived. Tap the arrows to read more.
            </p>
            <ul className="mt-8 grid gap-3 text-sm text-muted-foreground sm:grid-cols-3">
              <li className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-gold" aria-hidden="true" /> Rich flavour
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-gold" aria-hidden="true" /> Just-right
                sweetness
              </li>
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-gold" aria-hidden="true" /> Ready on your date
              </li>
            </ul>
          </div>
          <div className="md:col-span-7">
            <TestimonialSlider />
          </div>
        </div>
      </Section>

      <Section tone="cocoa">
        <Eyebrow>Meet Ola</Eyebrow>
        <h2 className="mt-4 max-w-3xl text-3xl md:text-4xl">
          Hi, I&rsquo;m Ola of Wendy&rsquo;s Bakehouse.
        </h2>
        <p className="mt-5 max-w-[64ch] text-cocoa-foreground/75">
          I bake custom buttercream cakes and Nigerian pastries in Etobicoke. I am a certified food
          handler, and every tier is real cake, with no Styrofoam. I love bringing your colours,
          theme and message to life, especially for the little ones.
        </p>
        <div className="mt-10 grid gap-10 md:grid-cols-3">
          <div>
            <ShieldCheck className="h-6 w-6 text-gold" aria-hidden="true" />
            <h3 className="mt-4 font-display text-2xl">Certified food handler</h3>
            <p className="mt-3 text-cocoa-foreground/70">
              Everything is baked to order for your date. Our kitchen handles wheat, dairy, eggs and
              nuts.
            </p>
          </div>
          <div>
            <Sparkles className="h-6 w-6 text-gold" aria-hidden="true" />
            <h3 className="mt-4 font-display text-2xl">Real cake in every tier</h3>
            <p className="mt-3 text-cocoa-foreground/70">
              No Styrofoam. Every tier is real cake, baked to order in Etobicoke.
            </p>
          </div>
          <div>
            <Clock className="h-6 w-6 text-gold" aria-hidden="true" />
            <h3 className="mt-4 font-display text-2xl">Payment confirms your booking</h3>
            <p className="mt-3 text-cocoa-foreground/70">
              Pay 70% now or pay in full at checkout. Without payment, the cake is not made.
            </p>
          </div>
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
