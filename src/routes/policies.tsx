import { useShopContact } from "@/lib/use-shop-contact";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AtSign,
  CalendarClock,
  Facebook,
  Instagram,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Music2,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { BUSINESS, FAQS } from "@/data/catalog";
import { CtaBand, PageHeader, Section } from "@/components/site/Bits";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const TITLE = "Order policy — Wendy's Bakehouse, Etobicoke";
const DESC =
  "Read the order policy for Wendy's Bakehouse in Etobicoke: payment, pickup, delivery, changes and allergies.";

export const Route = createFileRoute("/policies")({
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
  component: PoliciesPage,
});

const SOCIALS = [
  { href: BUSINESS.instagram, label: "Instagram", handle: "@wendys.bakehouse", Icon: Instagram },
  { href: BUSINESS.tiktok, label: "TikTok", handle: "@wendys.bakehouse", Icon: Music2 },
  { href: BUSINESS.threads, label: "Threads", handle: "@wendys.bakehouse", Icon: AtSign },
  { href: BUSINESS.facebook, label: "Facebook", handle: "Wendy's Bakehouse", Icon: Facebook },
];

function PoliciesPage() {
  const contact = useShopContact();
  return (
    <>
      <PageHeader
        eyebrow="Order policy"
        title="Read the order policy."
        lead="Payment confirms your booking. Here is how payment, pickup, delivery, changes and allergies work at Wendy's Bakehouse."
      />

      <Section>
        <div className="grid gap-12 md:grid-cols-12">
          <div className="space-y-10 md:col-span-7">
            <section>
              <div className="flex items-start gap-3">
                <Landmark className="mt-1 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <h2 className="text-3xl">Payment and booking</h2>
                  <ul className="mt-5 space-y-3 text-sm leading-relaxed text-muted-foreground">
                    <li>Payment confirms your booking. Without payment, the cake is not made.</li>
                    <li>
                      You can pay 70% now or pay in full at checkout. Delivery is charged in full.
                      The remaining 30% of product costs is due before pickup or delivery.
                    </li>
                    <li>The minimum custom-cake order is $130 for buttercream and $280 for fondant.</li>
                    <li>
                      Custom cakes need at least two weeks&rsquo; notice. Some designs need more
                      notice, and it shows on the cake.
                    </li>
                    <li>
                      Pay by card, or by Interac e-Transfer. The payment page shows the exact
                      e-Transfer email, amount and reference code.
                    </li>
                    <li>
                      Card payments are confirmed automatically. Bank transfers and WhatsApp orders
                      remain unpaid until Wendy verifies the payment.
                    </li>
                    <li>
                      A bank-transfer payment link is valid for three hours. Save the private link so
                      you can return to the bank details and receipt upload page. If it expires
                      before you send your receipt, message us on WhatsApp for a fresh link. Do not
                      place the order again.
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="border-t border-border pt-10">
              <div className="flex items-start gap-3">
                <CalendarClock className="mt-1 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <h2 className="text-3xl">Changes and cancellations</h2>
                  <ul className="mt-5 space-y-3 text-sm leading-relaxed text-muted-foreground">
                    <li>No refund after payment is confirmed.</li>
                    <li>
                      To change size, design, flavour or extras, tell us at least one week before
                      your date.
                    </li>
                    <li>
                      To change pickup or delivery time, tell us at least 12 hours before and we will
                      check availability.
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="border-t border-border pt-10">
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <h2 className="text-3xl">Pickup and delivery</h2>
                  <ul className="mt-5 space-y-3 text-sm leading-relaxed text-muted-foreground">
                    <li>
                      Pickup is near Kipling and Eglinton West in Etobicoke. You get the full address
                      after payment.
                    </li>
                    <li>
                      Pickup is a set appointment with a 30-minute grace period. After that, a $15
                      late fee is charged for every 30 minutes or part of it, paid at pickup.
                    </li>
                    <li>
                      For delivery, we wait 10 minutes. Redelivery costs the same as the first
                      delivery.
                    </li>
                    <li>
                      We work out the delivery fee from the driving distance. Further than 50 km? Ask
                      us on WhatsApp.
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="border-t border-border pt-10">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <h2 className="text-3xl">Cake care and allergies</h2>
                  <ul className="mt-5 space-y-3 text-sm leading-relaxed text-muted-foreground">
                    <li>Keep your cake refrigerated. It keeps for 5 days.</li>
                    <li>Our kitchen handles wheat, dairy, eggs and nuts.</li>
                    <li>
                      Cake photos are for reference. Every cake is handmade, so colours, toppers and
                      decorations may differ from the picture. The same applies to designs you send
                      us.
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="border-t border-border pt-10">
              <h2 className="text-3xl">Frequently asked questions</h2>
              <Accordion type="single" collapsible className="mt-4">
                {FAQS.map((faq) => (
                  <AccordionItem key={faq.q} value={faq.q}>
                    <AccordionTrigger className="text-left">{faq.q}</AccordionTrigger>
                    <AccordionContent>{faq.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
          </div>

          <aside className="md:col-span-5">
            <div className="rounded-[1.5rem] border border-border bg-secondary p-6 md:sticky md:top-28">
              <h2 className="text-3xl">Talk to us</h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Questions about a date or an existing order? Send us a message. We usually reply
                within 24 hours.
              </p>
              <div className="mt-6 grid gap-3">
                <a
                  href={`tel:+${contact.phoneE164}`}
                  className="flex items-center gap-3 rounded-sm border border-border bg-card p-4 text-sm font-semibold"
                >
                  <Phone className="h-4 w-4 text-gold" aria-hidden="true" />
                  {contact.phoneDisplay}
                </a>
                <a
                  href={contact.whatsapp}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center gap-3 rounded-sm border border-border bg-card p-4 text-sm font-semibold"
                >
                  <MessageCircle className="h-4 w-4 text-gold" aria-hidden="true" />
                  Message us on WhatsApp
                </a>
                <a
                  href={`mailto:${BUSINESS.email}`}
                  className="flex items-center gap-3 rounded-sm border border-border bg-card p-4 text-sm font-semibold"
                >
                  <Mail className="h-4 w-4 text-gold" aria-hidden="true" />
                  {BUSINESS.email}
                </a>
              </div>

              <h3 className="eyebrow mt-8 text-muted-foreground">Follow the bakes</h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-1">
                {SOCIALS.map(({ href, label, handle, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="flex items-center gap-3 rounded-sm border border-border bg-card p-3 text-sm"
                    >
                      <Icon className="h-4 w-4 text-gold" aria-hidden="true" />
                      <span>
                        <span className="block font-semibold">{label}</span>
                        <span className="text-xs text-muted-foreground">{handle}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>

              <Link
                to="/menu"
                search={{}}
                className="mt-7 block rounded-sm bg-primary px-5 py-3 text-center text-sm font-semibold text-primary-foreground"
              >
                Order a cake
              </Link>
            </div>
          </aside>
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
