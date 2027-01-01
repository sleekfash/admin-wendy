import { createFileRoute } from "@tanstack/react-router";
import { MessageCircle, ShieldCheck } from "lucide-react";
import { CUSTOM_CAKE_GALLERY } from "@/lib/custom-cake-contract";
import { imageSrc } from "@/lib/shop";
import { useShopContact } from "@/lib/use-shop-contact";
import { CtaBand, Eyebrow, PageHeader, Section } from "@/components/site/Bits";

const TITLE = "Meet Ola — Wendy's Bakehouse, Etobicoke";
const DESC =
  "Hi, I'm Ola of Wendy's Bakehouse. I bake custom buttercream cakes and Nigerian pastries in Etobicoke. Every tier is real cake, with no Styrofoam.";

export const Route = createFileRoute("/about")({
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
  component: AboutPage,
});

function AboutPage() {
  const contact = useShopContact();
  return (
    <>
      <PageHeader
        eyebrow="Meet Ola"
        title="Hi, I'm Ola of Wendy's Bakehouse."
        lead="I bake custom buttercream cakes and Nigerian pastries in Etobicoke."
      />

      <Section>
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="text-lg leading-relaxed">
              I am a certified food handler, and every tier is real cake, with no Styrofoam. I love
              bringing your colours, theme and message to life, especially for the little ones.
            </p>
            <p className="mt-5 leading-relaxed text-muted-foreground">
              Everything is baked to order for your date — nothing is made ahead and frozen.
            </p>
            <p className="mt-5 leading-relaxed text-muted-foreground">
              Fondant cakes are custom orders. Pickup is near Kipling and Eglinton West in
              Etobicoke, and you get the full address after payment. We also deliver to covered GTA
              areas.
            </p>

            <div className="mt-10 flex items-start gap-4 rounded-lg border border-border bg-secondary p-6">
              <ShieldCheck className="mt-1 h-6 w-6 shrink-0 text-gold" aria-hidden="true" />
              <p className="text-sm">
                <strong className="block font-display text-lg">Certified food handler</strong>
                Our kitchen handles wheat, dairy, eggs and nuts. Tell us about allergies when you
                order, and we will confirm if we can make your cake safely.
              </p>
            </div>

            <a
              href={contact.whatsapp}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-8 inline-flex items-center gap-2 rounded-sm border border-input px-5 py-3 text-sm font-semibold"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Ask Wendy on WhatsApp
            </a>
          </div>

          <div className="grid gap-6 md:col-span-5">
            <img
              src={imageSrc({ image_url: CUSTOM_CAKE_GALLERY[2]! })}
              alt="Custom buttercream cake made by Wendy's Bakehouse"
              loading="lazy"
              className="w-full rounded-[1.5rem] object-cover"
            />
            <img
              src={imageSrc({ image_url: CUSTOM_CAKE_GALLERY[3]! })}
              alt="Celebration cake made by Ola at Wendy's Bakehouse"
              loading="lazy"
              className="w-full rounded-[1.5rem] object-cover"
            />
          </div>
        </div>
      </Section>

      <Section tone="cocoa">
        <Eyebrow>What are you celebrating?</Eyebrow>
        <h2 className="mt-4 max-w-3xl text-3xl md:text-4xl">
          Kids, birthdays, weddings, hearts, cupcakes and every occasion in between.
        </h2>
        <p className="mt-5 max-w-[64ch] text-cocoa-foreground/75">
          Tell us the occasion and we will help you choose the cake, colours and message. For
          fondant or your own design, ask on WhatsApp.
        </p>
      </Section>

      <CtaBand />
    </>
  );
}
