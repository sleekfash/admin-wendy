import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  adminListOrders,
  adminUpdateOrder,
  adminRecordOrderPayment,
  adminListPendingEtransfers,
  adminMarkEtransferPaid,
  adminCancelEtransfer,
  adminRenewTransferPaymentLink,
  adminCreateBalanceStripeLink,
} from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney } from "@/lib/money";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/order-status";
import { CheckCircle2, RefreshCw, CreditCard, Banknote, XCircle } from "lucide-react";

const statusColour: Record<string, string> = {
  new: "bg-blue-100 text-blue-800",
  confirmed: "bg-indigo-100 text-indigo-800",
  baking: "bg-amber-100 text-amber-800",
  ready: "bg-emerald-100 text-emerald-800",
  completed: "bg-zinc-100 text-zinc-800",
  cancelled: "bg-red-100 text-red-800",
};

const paymentColour: Record<string, string> = {
  not_paid: "bg-red-100 text-red-800",
  pending: "bg-amber-100 text-amber-800",
  pending_verification: "bg-amber-100 text-amber-800",
  partially_paid: "bg-orange-100 text-orange-800",
  paid: "bg-emerald-100 text-emerald-800",
  refunded: "bg-zinc-100 text-zinc-800",
};

export function AdminOrders() {
  const queryClient = useQueryClient();
  const listOrders = useServerFn(adminListOrders);
  const updateOrder = useServerFn(adminUpdateOrder);
  const recordPayment = useServerFn(adminRecordOrderPayment);
  const listPending = useServerFn(adminListPendingEtransfers);
  const markPaid = useServerFn(adminMarkEtransferPaid);
  const cancelEt = useServerFn(adminCancelEtransfer);
  const renewLink = useServerFn(adminRenewTransferPaymentLink);
  const createBalanceLink = useServerFn(adminCreateBalanceStripeLink);

  const { data: orders, isPending } = useQuery({
    queryKey: ["admin", "orders"],
    queryFn: () => listOrders(),
  });

  const { data: pendingEtransfers } = useQuery({
    queryKey: ["admin", "pending-etransfers"],
    queryFn: () => listPending(),
  });

  const [selected, setSelected] = useState<any>(null);
  const [paymentDialog, setPaymentDialog] = useState<any>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentProvider, setPaymentProvider] = useState("manual");
  const [paymentReference, setPaymentReference] = useState("");
  const [renewing, setRenewing] = useState<string | null>(null);
  const [balanceLinking, setBalanceLinking] = useState<string | null>(null);

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
    void queryClient.invalidateQueries({ queryKey: ["admin", "pending-etransfers"] });
  };

  const updateMutation = useMutation({
    mutationFn: (patch: { id: string; status?: string; payment_status?: string }) =>
      updateOrder({ data: patch }),
    onSuccess: () => {
      toast.success("Order updated.");
      invalidate();
      setSelected(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const recordMutation = useMutation({
    mutationFn: (input: {
      id: string;
      amount_cents: number;
      provider: "bank_transfer" | "interac_etransfer" | "manual" | "cash";
      provider_reference: string;
    }) => recordPayment({ data: input }),
    onSuccess: () => {
      toast.success("Payment recorded.");
      invalidate();
      setPaymentDialog(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isPending) return <Skeleton className="h-80 w-full rounded-[1rem]" />;

  const list = orders ?? [];

  return (
    <div className="space-y-6">
      {pendingEtransfers && pendingEtransfers.length > 0 && (
        <div className="rounded-[1rem] border border-amber-200 bg-amber-50 p-4">
          <h3 className="mb-3 font-display text-lg">Pending e-Transfers</h3>
          <ul className="space-y-2">
            {pendingEtransfers.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded border bg-white p-3"
              >
                <div className="space-y-1 text-sm">
                  <p className="font-medium">{p.orders?.customer_name ?? "—"}</p>
                  <p className="text-muted-foreground">
                    Ref {p.reference_code} · {formatMoney(p.expected_amount_cents)} ·{" "}
                    <Badge className={paymentColour[p.status] ?? ""}>{p.status}</Badge>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Expires{" "}
                    {p.hold_expires_at ? new Date(p.hold_expires_at).toLocaleString() : "—"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => {
                      const bankRef = window.prompt("Bank/e-Transfer reference (optional)") ?? "";
                      const sender = window.prompt("Sender name (optional)") ?? "";
                      void markPaid({
                        data: {
                          id: p.order_id,
                          bank_reference: bankRef || undefined,
                          sender_name: sender || undefined,
                        },
                      })
                        .then(() => {
                          toast.success("Marked as paid.");
                          invalidate();
                        })
                        .catch((e: Error) => toast.error(e.message));
                    }}
                  >
                    Mark as paid
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      const note = window.prompt("Reason for cancelling this e-Transfer?");
                      if (!note) return;
                      void cancelEt({ data: { id: p.order_id, note } })
                        .then(() => {
                          toast.success("Cancelled.");
                          invalidate();
                        })
                        .catch((e: Error) => toast.error(e.message));
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-muted-foreground">
            <tr>
              <th className="py-2">Reference</th>
              <th className="py-2">Customer</th>
              <th className="py-2">Status</th>
              <th className="py-2">Payment</th>
              <th className="py-2">Total</th>
              <th className="py-2">Due now</th>
              <th className="py-2">Paid</th>
              <th className="py-2">Balance</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map((o) => (
              <tr key={o.id} className="border-t">
                <td className="py-2 font-mono text-xs">{o.reference}</td>
                <td className="py-2">{o.customer_name}</td>
                <td className="py-2">
                  <Badge className={statusColour[o.status] ?? ""}>{o.status}</Badge>
                </td>
                <td className="py-2">
                  <Badge className={paymentColour[o.payment_status] ?? ""}>{o.payment_status}</Badge>
                </td>
                <td className="py-2">{formatMoney(o.total_cents)}</td>
                <td className="py-2">{formatMoney(o.due_now_cents)}</td>
                <td className="py-2">{formatMoney(o.amount_paid_cents)}</td>
                <td className="py-2">{formatMoney(o.balance_cents)}</td>
                <td className="py-2">
                  <div className="flex flex-wrap gap-1">
                    <Button size="sm" variant="outline" onClick={() => setSelected(o)}>
                      Manage
                    </Button>
                    {o.checkout_method === "bank_transfer" ||
                    o.checkout_method === "interac_etransfer" ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={renewing === o.id}
                        onClick={async () => {
                          setRenewing(o.id);
                          try {
                            const r = await renewLink({ data: { id: o.id } });
                            await navigator.clipboard.writeText(r.url);
                            toast.success("New payment link copied to clipboard.");
                          } catch (e) {
                            toast.error(e instanceof Error ? e.message : "Could not renew.");
                          } finally {
                            setRenewing(null);
                          }
                        }}
                      >
                        {renewing === o.id ? (
                          <RefreshCw className="h-4 w-4 animate-spin" />
                        ) : (
                          "Renew link"
                        )}
                      </Button>
                    ) : null}
                    {o.payment_status === "partially_paid" && o.balance_cents > 0 ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={balanceLinking === o.id}
                        onClick={async () => {
                          setBalanceLinking(o.id);
                          try {
                            const r = await createBalanceLink({ data: { id: o.id } });
                            await navigator.clipboard.writeText(r.url);
                            toast.success("Balance payment link copied.");
                          } catch (e) {
                            toast.error(e instanceof Error ? e.message : "Could not create link.");
                          } finally {
                            setBalanceLinking(null);
                          }
                        }}
                      >
                        {balanceLinking === o.id ? (
                          <RefreshCw className="h-4 w-4 animate-spin" />
                        ) : (
                          "Balance link"
                        )}
                      </Button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Manage order {selected?.reference}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <Label>Status</Label>
                  <Select
                    value={selected.status}
                    onValueChange={(v) =>
                      updateMutation.mutate({ id: selected.id, status: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ORDER_STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Payment</Label>
                  <Select
                    value={selected.payment_status}
                    onValueChange={(v) =>
                      updateMutation.mutate({ id: selected.id, payment_status: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PAYMENT_STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button
                variant="outline"
                onClick={() => setPaymentDialog(selected)}
                className="w-full"
              >
                <Banknote className="mr-2 h-4 w-4" />
                Record payment
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!paymentDialog} onOpenChange={(o) => !o && setPaymentDialog(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Record payment</DialogTitle>
          </DialogHeader>
          {paymentDialog && (
            <div className="space-y-3">
              <div className="space-y-2">
                <Label>Amount (CAD cents)</Label>
                <Input
                  inputMode="numeric"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Provider</Label>
                <Select value={paymentProvider} onValueChange={setPaymentProvider}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="manual">Manual</SelectItem>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="bank_transfer">Bank transfer</SelectItem>
                    <SelectItem value="interac_etransfer">Interac e-Transfer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Reference</Label>
                <Input
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                />
              </div>
              <Button
                className="w-full"
                disabled={recordMutation.isPending}
                onClick={() =>
                  recordMutation.mutate({
                    id: paymentDialog.id,
                    amount_cents: Number(paymentAmount),
                    provider: paymentProvider as any,
                    provider_reference: paymentReference,
                  })
                }
              >
                {recordMutation.isPending ? "Recording…" : "Record"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}