import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { FileText, Loader2, Search } from "lucide-react";
import { adminListOrders, adminSlipUrl, adminCakeReferenceUrl, adminUpdateOrder, adminRenewTransferPaymentLink, adminRecordOrderPayment, adminCreateBalanceStripeLink } from "@/lib/admin.functions";
import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  nextOrderStatuses,
  nextPaymentStatuses,
  statusLabel,
  type OrderStatus,
  type PaymentStatus,
} from "@/lib/order-status";
import { CUSTOM_CAKE_RULE_GROUPS } from "@/lib/custom-cake-contract";
import { formatMoney } from "@/lib/shop";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type OrderRow = Awaited<ReturnType<typeof adminListOrders>>[number];

function paymentTone(status: string) {
  if (status === "paid") return "default" as const;
  if (status === "refunded") return "outline" as const;
  if (status === "partially_paid") return "secondary" as const;
  if (status === "pending_verification") return "secondary" as const;
  return "destructive" as const;
}

function designSpecificationSummary(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const spec = value as {
    mode?: string;
    design_reference_slug?: string;
    colour_specification?: string;
    decoration_character?: string;
    occasion_theme?: string;
    design_description?: string;
    reference_image_path?: string;
  };
  const parts = [
    spec.mode === "recreate" ? "Recreate" : spec.mode === "build" ? "Build" : "",
    spec.design_reference_slug ? "Reference: " + spec.design_reference_slug : "",
    spec.colour_specification ? "Colours: " + spec.colour_specification : "",
    spec.decoration_character ? "Character: " + spec.decoration_character : "",
    spec.occasion_theme ? "Theme: " + spec.occasion_theme : "",
    spec.design_description ? "Design: " + spec.design_description : "",
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : null;
}

export function AdminOrders({ paymentsOnly = false }: { paymentsOnly?: boolean }) {
  const listOrders = useServerFn(adminListOrders);
  const updateOrder = useServerFn(adminUpdateOrder);
  const slipUrl = useServerFn(adminSlipUrl);
  const cakeReferenceUrl = useServerFn(adminCakeReferenceUrl);
  const renewTransferLink = useServerFn(adminRenewTransferPaymentLink);
  const recordOrderPayment = useServerFn(adminRecordOrderPayment);
  const createBalanceStripeLink = useServerFn(adminCreateBalanceStripeLink);
  const queryClient = useQueryClient();

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["admin", "orders"],
    queryFn: () => listOrders(),
  });

  const [selected, setSelected] = useState<OrderRow | null>(null);
  const [slips, setSlips] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [paymentFilter, setPaymentFilter] = useState<PaymentStatus | "all">("all");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [recordAmount, setRecordAmount] = useState("");
  const [recordProvider, setRecordProvider] = useState<"bank_transfer" | "manual" | "cash">("bank_transfer");
  const [recordReference, setRecordReference] = useState("");

  const mutate = useMutation({
    mutationFn: (input: { id: string; status?: OrderStatus; payment_status?: PaymentStatus }) => {
      setPendingId(input.id);
      return updateOrder({ data: input });
    },
    onSuccess: () => {
      toast.success("Order updated.");
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (e: Error) => toast.error(e.message),
    onSettled: () => setPendingId(null),
  });

  const recordPaymentMutation = useMutation({
    mutationFn: (input: { id: string; amount_cents: number; provider: "bank_transfer" | "manual" | "cash"; provider_reference?: string }) =>
      recordOrderPayment({ data: input }),
    onSuccess: () => {
      toast.success("Payment recorded and order balance recalculated.");
      setRecordAmount("");
      setRecordReference("");
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  async function issueBalanceCardLink(order: OrderRow) {
    try {
      const result = await createBalanceStripeLink({ data: { id: order.id } });
      await navigator.clipboard.writeText(result.url);
      toast.success(`Balance payment link copied: ${formatMoney(result.amountCents)} outstanding.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create a balance payment link.");
    }
  }

  async function openSlip(order: OrderRow) {
    if (!order.slip_path) return;
    try {
      const cached = slips[order.id];
      const url = cached ?? (await slipUrl({ data: { path: order.slip_path } })).url;
      setSlips((s) => ({ ...s, [order.id]: url }));
      window.open(url, "_blank", "noopener");
    } catch {
      toast.error("Could not open that slip.");
    }
  }
  async function issueFreshPaymentLink(order: OrderRow) {
    try {
      const { url, expiresAt } = await renewTransferLink({ data: { id: order.id } });
      await navigator.clipboard.writeText(url);
      toast.success(
        `New three-hour payment link copied. Expires ${new Date(expiresAt).toLocaleString()}.`,
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not issue or copy the new payment link.",
      );
    }
  }

  const scoped = useMemo(
    () =>
      (data ?? []).filter((o) =>
        paymentsOnly ? o.checkout_method === "bank_transfer" || o.payment_status !== "paid" : true,
      ),
    [data, paymentsOnly],
  );

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return scoped.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (paymentFilter !== "all" && o.payment_status !== paymentFilter) return false;
      if (!term) return true;
      return `${o.reference} ${o.customer_name} ${o.phone} ${o.email ?? ""}`
        .toLowerCase()
        .includes(term);
    });
  }, [scoped, search, statusFilter, paymentFilter]);

  const filtersActive = search.trim() !== "" || statusFilter !== "all" || paymentFilter !== "all";

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
    setPaymentFilter("all");
  }

  if (isPending) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-[1rem] border border-border p-6">
        <p className="text-sm text-muted-foreground">
          {(error as Error)?.message ?? "Could not load orders."}
        </p>
        <Button className="mt-3" size="sm" variant="outline" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            className="pl-9"
            placeholder="Search reference, name, phone or email"
            aria-label="Search orders"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as OrderStatus | "all")}
        >
          <SelectTrigger className="w-40" aria-label="Filter by order status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {ORDER_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {statusLabel(s)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={paymentFilter}
          onValueChange={(v) => setPaymentFilter(v as PaymentStatus | "all")}
        >
          <SelectTrigger className="w-44" aria-label="Filter by payment status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All payments</SelectItem>
            {PAYMENT_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {statusLabel(s)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {filtersActive && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear
          </Button>
        )}
      </div>

      {scoped.length === 0 ? (
        <p className="text-sm text-muted-foreground">No orders yet.</p>
      ) : visible.length === 0 ? (
        <p className="text-sm text-muted-foreground">No orders match those filters.</p>
      ) : (
        <div className="overflow-x-auto rounded-[1rem] border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead className="hidden md:table-cell">Needed</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead className="hidden lg:table-cell">Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((o) => {
                const busy = mutate.isPending && pendingId === o.id;
                const stripeManaged =
                  o.payment_provider === "stripe" || o.stripe_session_id != null;
                const statusMoves =
                  stripeManaged && o.payment_status === "pending"
                    ? []
                    : nextOrderStatuses(o.status).filter(
                        (status) => status !== "confirmed" || ["paid", "partially_paid"].includes(o.payment_status),
                      );
                const paymentMoves: PaymentStatus[] = stripeManaged
                  ? []
                  : nextPaymentStatuses(o.payment_status).filter((status) => status !== "partially_paid" && status !== "paid" && status !== "refunded");
                return (
                  <TableRow key={o.id} className={busy ? "opacity-60" : undefined}>
                    <TableCell className="font-medium">{o.reference}</TableCell>
                    <TableCell>
                      <div className="min-w-0">
                        <p className="truncate">{o.customer_name}</p>
                        <p className="truncate text-xs text-muted-foreground">{o.phone}</p>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                      {o.pickup_date ?? "—"}
                    </TableCell>
                    <TableCell>
                      <div className="min-w-0">
                        <p>{formatMoney(o.total_cents)}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatMoney(o.due_now_cents)} due now
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant={paymentTone(o.payment_status)}>
                          {statusLabel(o.payment_status)}
                        </Badge>
                        {o.slip_path && (
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => openSlip(o)}
                            title="View slip"
                          >
                            <FileText className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <Select
                        value={o.status}
                        disabled={busy || statusMoves.length === 0}
                        onValueChange={(v) => mutate.mutate({ id: o.id, status: v as OrderStatus })}
                      >
                        <SelectTrigger className="h-8 w-36" aria-label="Order status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={o.status}>{statusLabel(o.status)}</SelectItem>
                          {statusMoves.map((s) => (
                            <SelectItem key={s} value={s}>
                              {statusLabel(s)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Select
                          value={o.payment_status}
                          disabled={busy || paymentMoves.length === 0}
                          onValueChange={(v) =>
                            mutate.mutate({ id: o.id, payment_status: v as PaymentStatus })
                          }
                        >
                          <SelectTrigger className="h-8 w-40" aria-label="Payment status">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={o.payment_status}>
                              {statusLabel(o.payment_status)}
                            </SelectItem>
                            {paymentMoves.map((s) => (
                              <SelectItem key={s} value={s}>
                                {s === "not_paid" && o.payment_status === "pending_verification"
                                  ? "Reject receipt & request replacement"
                                  : statusLabel(s)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button size="sm" variant="outline" onClick={() => setSelected(o)}>
                          View
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {mutate.isPending && (
        <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" /> Saving…
        </p>
      )}

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-2xl">{selected.reference}</DialogTitle>
                <DialogDescription>
                  Placed {new Date(selected.created_at).toLocaleString()} ·{" "}
                  {selected.checkout_method === "bank_transfer"
                    ? "Bank transfer"
                    : selected.checkout_method === "card"
                      ? "Card (Stripe)"
                      : "WhatsApp"}
                </DialogDescription>
              </DialogHeader>

              <dl className="grid grid-cols-2 gap-3 text-sm">
                <Detail label="Customer" value={selected.customer_name} />
                <Detail label="Phone" value={selected.phone} />
                <Detail label="Email" value={selected.email ?? "—"} />
                <Detail label="Needed" value={selected.pickup_date ?? "—"} />
                <Detail label="Window" value={selected.pickup_window ?? "—"} />
                <Detail
                  label="Fulfilment"
                  value={
                    selected.fulfilment === "delivery"
                      ? `Delivery — ${selected.delivery_area ?? "area TBC"}`
                      : "Pickup"
                  }
                />
                <Detail label="Occasion" value={selected.occasion ?? "—"} />
                <Detail label="Allergies" value={selected.allergies ?? "—"} />
              </dl>

              {selected.notes && (
                <p className="rounded-[0.75rem] bg-secondary p-3 text-sm">{selected.notes}</p>
              )}

              <div>
                <h3 className="eyebrow text-muted-foreground">Items</h3>
                <ul className="mt-2 space-y-2 text-sm">
                  {(selected.order_items ?? []).map((item) => (
                    <li
                      key={item.id}
                      className="flex justify-between gap-4 border-b border-border pb-2"
                    >
                      <span>
                        {item.quantity} × {item.name}
                        {item.notes && (
                          <span className="block text-xs text-muted-foreground">{item.notes}</span>
                        )}
                        {designSpecificationSummary(item.design_specification) && (
                          <span className="block text-xs text-muted-foreground">
                            {designSpecificationSummary(item.design_specification)}
                          </span>
                        )}
                        {item.design_specification && typeof item.design_specification === "object" &&
                          typeof (item.design_specification as { reference_image_path?: unknown }).reference_image_path === "string" && (
                            <button type="button" className="mt-1 block text-xs font-semibold underline"
                              onClick={async () => {
                                try {
                                  const result = await cakeReferenceUrl({ data: { path: (item.design_specification as { reference_image_path: string }).reference_image_path } });
                                  window.open(result.url, "_blank", "noopener,noreferrer");
                                } catch {
                                  toast.error("Could not open the cake inspiration image.");
                                }
                              }}>
                              View customer inspiration image
                            </button>
                          )}
                        {Array.isArray(item.options_snapshot) &&
                          item.options_snapshot.length > 0 && (
                            <span className="block text-xs text-muted-foreground">
                              {(
                                item.options_snapshot as {
                                  group_key?: string;
                                  group_label: string;
                                  choice_label: string;
                                  price_delta_cents?: number;
                                }[]
                              )
                                .map((option) => {
                                  const label = `${option.group_label}: ${option.choice_label}`;
                                  return option.group_key === CUSTOM_CAKE_RULE_GROUPS.tieringFee.key &&
                                    typeof option.price_delta_cents === "number"
                                    ? `${label} (${formatMoney(option.price_delta_cents)} each)`
                                    : label;
                                })
                                .join(" · ")}
                            </span>
                          )}
                      </span>
                      <span className="shrink-0">{formatMoney(item.line_total_cents)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 space-y-1 text-sm">
                  <p className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatMoney(selected.subtotal_cents)}</span>
                  </p>
                  {selected.delivery_fee_cents > 0 && (
                    <p className="flex justify-between">
                      <span>
                        Delivery
                        {selected.delivery_postal_code ? ` · ${selected.delivery_postal_code}` : ""}
                      </span>
                      <span>{formatMoney(selected.delivery_fee_cents)}</span>
                    </p>
                  )}
                  <p className="flex justify-between font-display text-lg">
                    <span>Total</span>
                    <span>{formatMoney(selected.total_cents)}</span>
                  </p>
                  <p className="flex justify-between">
                    <span>Paid to date</span>
                    <span>{formatMoney(selected.amount_paid_cents)}</span>
                  </p>
                  {selected.amount_paid_cents === 0 && selected.payment_status !== "paid" && (
                    <p className="flex justify-between text-muted-foreground">
                      <span>Initial amount due now</span>
                      <span>{formatMoney(selected.due_now_cents)}</span>
                    </p>
                  )}
                  {selected.total_cents > selected.amount_paid_cents && (
                    <p className="flex justify-between text-muted-foreground">
                      <span>Outstanding now</span>
                      <span>{formatMoney(selected.total_cents - selected.amount_paid_cents)}</span>
                    </p>
                  )}
                  {selected.payment_status === "partially_paid" && selected.total_cents > selected.amount_paid_cents && (
                    <Button size="sm" variant="outline" className="mt-2 w-full" onClick={() => issueBalanceCardLink(selected)}>
                      Create Stripe balance payment link
                    </Button>
                  )}
                  {selected.total_cents > selected.amount_paid_cents &&
                    selected.status !== "cancelled" &&
                    selected.payment_status !== "pending" && (
                      <div className="mt-4 space-y-3 rounded-lg border border-border p-3">
                        <h4 className="font-semibold">Record a verified payment</h4>
                        <label className="block text-xs font-medium">
                          Amount received (CAD)
                          <Input
                            className="mt-1"
                            type="number"
                            min="0.01"
                            max={((selected.total_cents - selected.amount_paid_cents) / 100).toFixed(2)}
                            step="0.01"
                            value={recordAmount}
                            onChange={(event) => setRecordAmount(event.target.value)}
                            placeholder="e.g. 60.00"
                          />
                        </label>
                        <label className="block text-xs font-medium">
                          Payment method
                          <select
                            value={recordProvider}
                            onChange={(event) => setRecordProvider(event.target.value as "bank_transfer" | "manual" | "cash")}
                            className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                          >
                            <option value="bank_transfer">Bank transfer</option>
                            <option value="cash">Cash</option>
                            <option value="manual">Other verified payment</option>
                          </select>
                        </label>
                        <label className="block text-xs font-medium">
                          Payment reference / receipt ID
                          <Input
                            className="mt-1"
                            required
                            value={recordReference}
                            maxLength={120}
                            onChange={(event) => setRecordReference(event.target.value)}
                            placeholder="Bank transfer reference or staff receipt ID"
                          />
                        </label>
                        <Button
                          size="sm"
                          disabled={recordPaymentMutation.isPending || !recordReference.trim() || !Number.isFinite(Number(recordAmount)) || Number(recordAmount) <= 0 || Math.round(Number(recordAmount) * 100) > (selected.total_cents - selected.amount_paid_cents)}
                          onClick={() => recordPaymentMutation.mutate({
                            id: selected.id,
                            amount_cents: Math.round(Number(recordAmount) * 100),
                            provider: recordProvider,
                            ...(recordReference.trim()
                              ? { provider_reference: recordReference.trim() }
                              : {}),
                          })}
                        >
                          {recordPaymentMutation.isPending ? "Recording…" : "Record payment"}
                        </Button>
                      </div>
                    )}
                </div>
              </div>

              {selected.checkout_method === "card" && (
                <div className="rounded-[0.75rem] border border-border p-3 text-sm">
                  <h3 className="eyebrow text-muted-foreground">Card payment</h3>
                  <p className="mt-2">Stripe reference: {selected.payment_reference ?? "—"}</p>
                  <p>
                    Paid at: {selected.paid_at ? new Date(selected.paid_at).toLocaleString() : "—"}
                  </p>
                  <p className="mt-2 text-muted-foreground">
                    Refunds are handled in your Stripe dashboard.
                  </p>
                </div>
              )}

              {selected.checkout_method === "bank_transfer" && (
                <div className="rounded-[0.75rem] border border-border p-3 text-sm">
                  <h3 className="eyebrow text-muted-foreground">Transfer details</h3>
                  <p className="mt-2">Payer: {selected.payer_name ?? "—"}</p>
                  <p>Reference: {selected.transfer_reference ?? "—"}</p>
                  <p>Date sent: {selected.transfer_date ?? "—"}</p>
                  {selected.slip_path ? (
                    <Button className="mt-3" size="sm" onClick={() => openSlip(selected)}>
                      Open payment slip
                    </Button>
                  ) : (
                    <p className="mt-2 text-muted-foreground">No slip uploaded.</p>
                  )}
                  {selected.payment_status === "not_paid" &&
                    selected.status !== "cancelled" &&
                    !selected.slip_path && (
                      <Button
                        className="mt-3"
                        size="sm"
                        variant="outline"
                        onClick={() => issueFreshPaymentLink(selected)}
                      >
                        Issue / renew 3-hour payment link
                      </Button>
                    )}
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="break-words">{value}</dd>
    </div>
  );
}
