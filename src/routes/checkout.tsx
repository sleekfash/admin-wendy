import { createFileRoute, redirect } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ShoppingBag, CheckCircle2, Loader2, AlertTriangle } from "lucide-react";
import { z } from "zod";
import { placeOrder, previewCart } from "@/lib/orders.functions";
import { prepareCakeReferenceUpload } from "@/lib/orders.functions";
import { useCart } from "@/lib/cart-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { ORDERING_POLICIES } from "@/lib/ordering-policies";
import { formatMoney } from "@/lib/money";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { useShopContact } from "@/lib/shop-contact";
import { PaymentChoiceNotice } from "@/components/PaymentChoiceNotice";
import { useProducts } from "@/lib/products";
import { CheckoutCakeReferenceUpload } from "@/components/CheckoutCakeReferenceUpload";
import { DesignSpecificationBuilder } from "@/components/DesignSpecificationBuilder";
import { BankTransferInstructions } from "@/components/BankTransferInstructions";
import { InteracEtransferInstructions } from "@/components/InteracEtransferInstructions";

export const Route = createFileRoute("/checkout")({
  validateSearch: z.object({
    tab: z.enum(["card", "whatsapp", "bank", "interac"]).optional(),
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { tab } = Route.useSearch();
  const cart = useCart();
  const shop = useShopContact();
  const preview = useServerFn(previewCart);
  const place = useServerFn(placeOrder);
  const prepareUpload = useServerFn(prepareCakeReferenceUpload);

  const [method, setMethod] = useState<"card" | "whatsapp" | "bank" | "interac">(
    tab ?? "interac",
  );
  const [fulfilment, setFulfilment] = useState<"pickup" | "delivery">("pickup");
  const [paymentChoice, setPaymentChoice] = useState<"full" | "deposit">("deposit");
  const [customer, setCustomer] = useState({
    customer_name: "",
    email: "",
    phone: "",
    pickup_date: "",
    pickup_window: "",
    delivery_area: "",
    delivery_postal_code: "",
    occasion: "",
    notes: "",
    allergies: "",
    heard_from: "",
  });
  const [policiesAccepted, setPoliciesAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [designSpecs, setDesignSpecs] = useState<Record<number, any>>({});
  const [referencePaths, setReferencePaths] = useState<Record<number, string>>({});
  const [referenceErrors, setReferenceErrors] = useState<Record<number, string>>({});

  const items = cart.lines.map((l, i) => ({
    slug: l.slug,
    quantity: l.quantity,
    options: l.options,
    choices: l.choices,
    notes: l.notes,
    design_specification: designSpecs[i],
  }));

  const previewMutation = useMutation({
    mutationFn: () =>
      preview({
        data: {
          fulfilment,
          payment_choice: paymentChoice,
          delivery_postal_code: customer.delivery_postal_code || undefined,
          items,
        },
      }),
  });

  useEffect(() => {
    if (items.length === 0) return;
    const t = setTimeout(() => previewMutation.mutate(), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    fulfilment,
    paymentChoice,
    customer.delivery_postal_code,
    JSON.stringify(items),
  ]);

  const priced = previewMutation.data?.ok ? previewMutation.data.cart : null;
  const previewError = previewMutation.data && !previewMutation.data.ok ? previewMutation.data.message : null;

  const delivery = priced?.delivery;
  const isDelivery = fulfilment === "delivery";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!policiesAccepted) {
      toast.error("Accept the ordering policies before placing your order.");
      return;
    }
    setSubmitting(true);
    try {
      const checkoutMethod =
        method === "card"
          ? "whatsapp"
          : method === "bank"
            ? "bank_transfer"
            : method === "interac"
              ? "interac_etransfer"
              : "whatsapp";
      const res = await place({
        data: {
          ...customer,
          checkout_method: checkoutMethod,
          payment_choice: paymentChoice,
          policies_accepted: true,
          fulfilment,
          delivery_area: customer.delivery_area || undefined,
          delivery_postal_code: customer.delivery_postal_code || undefined,
          occasion: customer.occasion || undefined,
          notes: customer.notes || undefined,
          allergies: customer.allergies || undefined,
          heard_from: customer.heard_from || undefined,
          items: items.map((it, i) => ({
            ...it,
            design_specification: it.design_specification
              ? {
                  ...it.design_specification,
                  reference_image_path: referencePaths[i],
                }
              : undefined,
          })),
        },
      });
      setResult(res);
      cart.clear();
      toast.success("Order placed!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not place order.");
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    // Card path is currently WhatsApp-assisted; for transfer methods, redirect
    // to the pay-order page with the bearer access key in the hash.
    if (result.paymentLinkExpiresAt && result.paymentAccess) {
      const url = `/pay-order?reference=${encodeURIComponent(result.reference)}#access=${result.paymentAccess}`;
      window.location.href = url;
      return <p className="p-8 text-center">Redirecting to payment…</p>;
    }
    return (
      <div className="mx-auto max-w-lg space-y-4 p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
        <h1 className="font-display text-2xl">Order placed</h1>
        <p className="text-muted-foreground">Reference: {result.reference}</p>
        <Button onClick={() => (window.location.href = "/menu")}>Back to menu</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl">Checkout</h1>
      {items.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <ShoppingBag className="h-10 w-10 text-muted-foreground" />
            <p className="text-muted-foreground">Your basket is empty.</p>
            <Button onClick={() => (window.location.href = "/menu")}>Browse menu</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <form onSubmit={submit} className="space-y-6">
            <Card>
              <CardContent className="space-y-4 p-6">
                <h2 className="font-display text-xl">Your details</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input
                      required
                      value={customer.customer_name}
                      onChange={(e) =>
                        setCustomer({ ...customer, customer_name: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input
                      required
                      value={customer.phone}
                      onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label>Email (optional)</Label>
                    <Input
                      type="email"
                      value={customer.email}
                      onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-4 p-6">
                <h2 className="font-display text-xl">Fulfilment</h2>
                <RadioGroup
                  value={fulfilment}
                  onValueChange={(v) => setFulfilment(v as "pickup" | "delivery")}
                  className="flex gap-4"
                >
                  <label className="flex items-center gap-2">
                    <RadioGroupItem value="pickup" /> Pickup
                  </label>
                  <label className="flex items-center gap-2">
                    <RadioGroupItem value="delivery" /> Delivery
                  </label>
                </RadioGroup>
                {isDelivery && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2 sm:col-span-2">
                      <Label>Delivery address</Label>
                      <Input
                        value={customer.delivery_area}
                        onChange={(e) =>
                          setCustomer({ ...customer, delivery_area: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Postal code</Label>
                      <Input
                        value={customer.delivery_postal_code}
                        onChange={(e) =>
                          setCustomer({ ...customer, delivery_postal_code: e.target.value })
                        }
                      />
                    </div>
                  </div>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Date</Label>
                    <Input
                      type="date"
                      value={customer.pickup_date}
                      onChange={(e) => setCustomer({ ...customer, pickup_date: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Time window</Label>
                    <Input
                      value={customer.pickup_window}
                      onChange={(e) =>
                        setCustomer({ ...customer, pickup_window: e.target.value })
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-4 p-6">
                <h2 className="font-display text-xl">Payment</h2>
                <Tabs value={method} onValueChange={(v) => setMethod(v as any)}>
                  <TabsList>
                    <TabsTrigger value="interac">Interac e-Transfer</TabsTrigger>
                    <TabsTrigger value="card">Card / WhatsApp</TabsTrigger>
                    <TabsTrigger value="bank">Bank transfer</TabsTrigger>
                  </TabsList>
                  <TabsContent value="interac" className="space-y-3 pt-3">
                    <InteracEtransferInstructions />
                  </TabsContent>
                  <TabsContent value="bank" className="space-y-3 pt-3">
                    <BankTransferInstructions />
                  </TabsContent>
                  <TabsContent value="card" className="space-y-3 pt-3">
                    <p className="text-sm text-muted-foreground">
                      Pay by card through WhatsApp-assisted checkout, or choose a bank
                      transfer above.
                    </p>
                  </TabsContent>
                </Tabs>
                <PaymentChoiceNotice value={paymentChoice} onChange={setPaymentChoice} />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-4 p-6">
                <h2 className="font-display text-xl">Order notes</h2>
                <div className="space-y-2">
                  <Label>Occasion</Label>
                  <Input
                    value={customer.occasion}
                    onChange={(e) => setCustomer({ ...customer, occasion: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Textarea
                    rows={3}
                    value={customer.notes}
                    onChange={(e) => setCustomer({ ...customer, notes: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Allergies</Label>
                  <Textarea
                    rows={2}
                    value={customer.allergies}
                    onChange={(e) => setCustomer({ ...customer, allergies: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>How did you hear about us?</Label>
                  <Input
                    value={customer.heard_from}
                    onChange={(e) => setCustomer({ ...customer, heard_from: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-4 p-6">
                <h2 className="font-display text-xl">Custom cake designs</h2>
                {cart.lines.map((line, i) =>
                  line.design_specification ? (
                    <div key={i} className="space-y-3 rounded border p-3">
                      <p className="font-medium">{line.name}</p>
                      <DesignSpecificationBuilder
                        value={designSpecs[i]}
                        onChange={(v) => setDesignSpecs({ ...designSpecs, [i]: v })}
                      />
                      <CheckoutCakeReferenceUpload
                        onPath={(p) => setReferencePaths({ ...referencePaths, [i]: p })}
                        onError={(m) => setReferenceErrors({ ...referenceErrors, [i]: m })}
                        prepareUpload={prepareUpload}
                      />
                      {referenceErrors[i] && (
                        <p className="text-sm text-destructive">{referenceErrors[i]}</p>
                      )}
                    </div>
                  ) : null,
                )}
              </CardContent>
            </Card>

            <label className="flex items-start gap-2 text-sm">
              <Checkbox
                checked={policiesAccepted}
                onCheckedChange={(v) => setPoliciesAccepted(Boolean(v))}
              />
              <span>
                I have read and accept the ordering policies: {ORDERING_POLICIES.map((p) => p.title).join(", ")}.
              </span>
            </label>

            {previewError && (
              <div className="flex items-center gap-2 text-sm text-destructive">
                <AlertTriangle className="h-4 w-4" />
                {previewError}
              </div>
            )}

            <Button type="submit" size="lg" disabled={submitting || items.length === 0}>
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Placing order…
                </>
              ) : (
                "Place order"
              )}
            </Button>
          </form>

          <aside className="space-y-4">
            <Card>
              <CardContent className="space-y-3 p-6">
                <h2 className="font-display text-xl">Order summary</h2>
                <ul className="space-y-2 text-sm">
                  {cart.lines.map((l, i) => (
                    <li key={i} className="flex justify-between gap-2">
                      <span>
                        {l.quantity}× {l.name}
                      </span>
                      <span>{formatMoney(l.line_total_cents)}</span>
                    </li>
                  ))}
                </ul>
                <Separator />
                {priced ? (
                  <>
                    <div className="flex justify-between text-sm">
                      <span>Subtotal</span>
                      <span>{formatMoney(priced.subtotal_cents)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Delivery</span>
                      <span>{formatMoney(priced.delivery.fee_cents)}</span>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span>Total</span>
                      <span>{formatMoney(priced.total_cents)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Due now</span>
                      <span>{formatMoney(priced.due_now_cents)}</span>
                    </div>
                  </>
                ) : (
                  <Skeleton className="h-24 w-full" />
                )}
              </CardContent>
            </Card>
          </aside>
        </div>
      )}
    </div>
  );
}