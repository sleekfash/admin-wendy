import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { PageHeader, Section } from "@/components/site/Bits";
import { getOrderPaymentState } from "@/lib/orders.functions";
import { formatMoney } from "@/lib/shop";

const TITLE = "Order payment — Wendy's Bakehouse";
const DESC = "Payment confirms your booking. Here is the status of your payment and pickup.";

export const Route = createFileRoute("/order-confirmed")({
  validateSearch: z.object({ ref: z.string().trim().max(40).optional() }),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrderConfirmedPage,
});

function OrderConfirmedPage() {
  const { ref } = Route.useSearch();
  const lookup = useServerFn(getOrderPaymentState);

  const { data } = useQuery({
    queryKey: ["order-payment-state", ref],
    enabled: Boolean(ref),
    queryFn: () => lookup({ data: { reference: ref! } }),
    // Stripe's confirmation usually lands within a second or two of the return trip.
    refetchInterval: (query) =>
      query.state.data?.found && query.state.data.payment_status === "pending" ? 2000 : false,
  });

  const paid = data?.found && data.payment_status === "paid";
  const partiallyPaid = data?.found && data.payment_status === "partially_paid";
  const failed = data?.found && data.payment_status === "failed";
  const refunded = data?.found && data.payment_status === "refunded";
  const waiting = !data || (data.found && data.payment_status === "pending");

  return (
    <>
      <PageHeader
        eyebrow={ref ? `Order ${ref}` : "Order"}
        title={
          paid
            ? "Payment received. Thank you."
            : partiallyPaid
              ? "Deposit received. Thank you."
            : failed
              ? "Payment unsuccessful."
              : refunded
                ? "Payment refunded."
                : "Confirming your payment…"
        }
        lead={
          paid
            ? "Payment confirms your booking. Your order is with us and Wendy has been notified."
            : partiallyPaid
              ? "Your deposit is confirmed. The remaining balance is due before pickup or delivery."
            : failed
              ? "Card payment did not go through and nothing was taken. You can try again at checkout."
              : refunded
                ? "Your payment was returned. If that looks wrong, message us on WhatsApp."
                : "This page updates itself as soon as your bank confirms the payment."
        }
      />
      <Section>
        <div className="max-w-[70ch] space-y-6">
          {(paid || partiallyPaid) && data.found && (
            <div className="border-t border-border pt-5">
              <h2 className="font-display text-xl">Paid so far {formatMoney(data.amount_paid_cents)}</h2>
              {data.balance_cents > 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  The remaining {formatMoney(data.balance_cents)} is
                  due before pickup or delivery.
                </p>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  Your order is paid in full. Nothing more to pay.
                </p>
              )}
            </div>
          )}

          {waiting && (
            <p className="text-sm text-muted-foreground">
              Please wait a moment. You can leave this page — your payment is recorded either way,
              and we will be in touch about your date.
            </p>
          )}

          {data?.found && data.payment_status === "expired" && (
            <p className="text-sm text-muted-foreground">
              That payment page timed out and nothing was charged. You can place the order again.
            </p>
          )}

          {data && !data.found && (
            <p className="text-sm text-muted-foreground">
              We could not find that order reference. If you were charged, message us on WhatsApp
              with your reference and we will sort it out.
            </p>
          )}

          <div className="border-t border-border pt-5">
            <h2 className="font-display text-xl">Pickup near Kipling and Eglinton West</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              You get the full address after payment.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/menu"
            search={{}}
            className="rounded-sm bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
          >
            See more cakes
          </Link>
          <Link
            to="/policies"
            className="rounded-sm border border-input px-5 py-3 text-sm font-semibold"
          >
            Read the order policy
          </Link>
        </div>
      </Section>
    </>
  );
}
