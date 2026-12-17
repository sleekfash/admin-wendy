import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { z } from "zod";
import { formatMoney } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  getTransferPayment,
  markEtransferSent,
  prepareTransferReceipt,
  submitTransferReceipt,
} from "@/lib/orders.functions";
import { CheckCircle2, Copy, Loader2, Upload, FileCheck } from "lucide-react";

export const Route = createFileRoute("/pay-order")({
  validateSearch: z.object({
    reference: z.string().trim().min(4).max(40),
  }),
  component: PayOrderPage,
});

function PayOrderPage() {
  const { reference } = Route.useSearch();
  const navigate = useNavigate();
  const getPayment = useServerFn(getTransferPayment);
  const markSent = useServerFn(markEtransferSent);
  const prepareReceipt = useServerFn(prepareTransferReceipt);
  const submitReceipt = useServerFn(submitTransferReceipt);

  const [access, setAccess] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [receiptForm, setReceiptForm] = useState({
    payer_name: "",
    transfer_reference: "",
    transfer_date: "",
  });

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    const params = new URLSearchParams(hash);
    const a = params.get("access");
    if (a) setAccess(a);
  }, []);

  const query = useQuery({
    queryKey: ["transfer-payment", reference, access],
    queryFn: () => getPayment({ data: { reference, access: access! } }),
    enabled: Boolean(access),
    retry: false,
  });

  const data = query.data;
  const isInterac = data?.etransfer != null;

  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      setTimeout(() => setCopied((c) => (c === label ? null : c)), 1500);
    } catch {
      toast.error("Could not copy. Please copy manually.");
    }
  };

  const onMarkSent = async () => {
    if (!access) return;
    try {
      await markSent({ data: { reference, access } });
      toast.success("Thanks — we’ll verify your payment shortly.");
      void query.refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update.");
    }
  };

  const onUploadReceipt = async (file: File) => {
    if (!access || !data) return;
    if (file.size > 15 * 1024 * 1024) {
      toast.error("Receipt must be under 15 MB.");
      return;
    }
    setUploading(true);
    try {
      const uploadId = crypto.randomUUID();
      const contentType = file.type as
        | "image/jpeg"
        | "image/png"
        | "image/webp"
        | "image/heic";
      const prep = await prepareReceipt({
        data: { reference, access, uploadId, contentType, size: file.size },
      });
      if (prep.state === "confirmed") {
        toast.success("Receipt already confirmed.");
        void query.refetch();
        return;
      }
      if (prep.state === "uploaded") {
        toast.success("Receipt already uploaded.");
        void query.refetch();
        return;
      }
      const { path, token } = prep;
      const bucket = (await import("@/integrations/supabase/client")).supabase.storage.from(
        "payment-slips",
      );
      const { error: upErr } = await bucket.uploadToSignedUrl(path, token, file);
      if (upErr) throw upErr;
      await submitReceipt({
        data: {
          reference,
          access,
          uploadId,
          contentType,
          payer_name: receiptForm.payer_name || customerName(),
          transfer_reference: receiptForm.transfer_reference || undefined,
          transfer_date: receiptForm.transfer_date || undefined,
        },
      });
      toast.success("Receipt submitted.");
      void query.refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const customerName = () => (data ? "" : "");

  if (!access) {
    return (
      <div className="mx-auto max-w-lg space-y-4 p-8 text-center">
        <p className="text-muted-foreground">
          Open the payment link from your order confirmation to continue.
        </p>
      </div>
    );
  }

  if (query.isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 p-8">
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (query.isError || !data) {
    return (
      <div className="mx-auto max-w-lg space-y-4 p-8 text-center">
        <p className="text-destructive">
          {query.error instanceof Error ? query.error.message : "Could not load payment."}
        </p>
        <Button onClick={() => navigate({ to: "/menu" })}>Back to menu</Button>
      </div>
    );
  }

  const expired = data.expired;
  const cancelled = data.cancelled;
  const paid = data.paymentStatus === "paid";
  const pendingVerification = data.paymentStatus === "pending_verification";

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-10">
      <h1 className="font-display text-3xl">
        {isInterac ? "Pay by Interac e-Transfer" : "Pay by bank transfer"}
      </h1>
      <p className="text-muted-foreground">
        Order reference: <span className="font-mono">{reference}</span>
      </p>

      {cancelled && (
        <Card>
          <CardContent className="p-6 text-center text-destructive">
            This order has been cancelled.
          </CardContent>
        </Card>
      )}

      {paid && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
            <CheckCircle2 className="h-10 w-10 text-primary" />
            <p className="font-medium">Payment received. Thank you!</p>
          </CardContent>
        </Card>
      )}

      {!cancelled && !paid && (
        <>
          {expired && (
            <Card>
              <CardContent className="p-6 text-center text-destructive">
                This payment link has expired. Contact Wendy with your order reference to
                request a new payment link.
              </CardContent>
            </Card>
          )}

          {!expired && isInterac && data.etransfer && (
            <Card>
              <CardContent className="space-y-4 p-6">
                <h2 className="font-display text-xl">Interac e-Transfer details</h2>
                <p className="text-sm text-muted-foreground">
                  Send an e-Transfer for the amount shown, using your order reference as
                  the security answer / message. We’ll verify and mark it paid.
                </p>
                <div className="space-y-3">
                  <DetailRow
                    label="Send to (email)"
                    value={data.etransfer.payoutEmail ?? "—"}
                    onCopy={() => copy("email", data.etransfer!.payoutEmail ?? "")}
                    copied={copied === "email"}
                  />
                  <DetailRow
                    label="Recipient"
                    value={data.etransfer.recipientName ?? "Wendy's Bakery"}
                  />
                  <DetailRow
                    label="Amount"
                    value={formatMoney(data.etransfer.expectedAmountCents)}
                    onCopy={() =>
                      copy("amount", (data.etransfer!.expectedAmountCents / 100).toFixed(2))
                    }
                    copied={copied === "amount"}
                  />
                  <DetailRow
                    label="Reference code (use as security answer)"
                    value={data.etransfer.referenceCode}
                    onCopy={() => copy("ref", data.etransfer!.referenceCode)}
                    copied={copied === "ref"}
                  />
                </div>
                <div className="pt-2">
                  {pendingVerification ? (
                    <p className="text-sm text-muted-foreground">
                      We’ve recorded that you sent it. We’ll verify and mark it paid.
                    </p>
                  ) : (
                    <Button onClick={onMarkSent} disabled={uploading}>
                      I have sent it
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {!expired && !isInterac && data.bank && (
            <Card>
              <CardContent className="space-y-4 p-6">
                <h2 className="font-display text-xl">Bank transfer details</h2>
                <div className="space-y-2 text-sm">
                  <p>
                    <span className="font-medium">Bank:</span> {data.bank.bank_name}
                  </p>
                  <p>
                    <span className="font-medium">Account name:</span> {data.bank.bank_account_name}
                  </p>
                  <p>
                    <span className="font-medium">Account number:</span> {data.bank.bank_account_number}
                  </p>
                  {data.bank.bank_note && <p className="text-muted-foreground">{data.bank.bank_note}</p>}
                </div>
              </CardContent>
            </Card>
          )}

          {!expired && !isInterac && !paid && (
            <Card>
              <CardContent className="space-y-4 p-6">
                <h2 className="font-display text-xl">Upload transfer receipt</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Payer name</Label>
                    <Input
                      value={receiptForm.payer_name}
                      onChange={(e) =>
                        setReceiptForm({ ...receiptForm, payer_name: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Transfer reference</Label>
                    <Input
                      value={receiptForm.transfer_reference}
                      onChange={(e) =>
                        setReceiptForm({ ...receiptForm, transfer_reference: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Transfer date</Label>
                    <Input
                      type="date"
                      value={receiptForm.transfer_date}
                      onChange={(e) =>
                        setReceiptForm({ ...receiptForm, transfer_date: e.target.value })
                      }
                    />
                  </div>
                </div>
                <label className="flex cursor-pointer items-center gap-2 rounded border border-dashed p-4 text-sm">
                  <Upload className="h-4 w-4" />
                  {uploading ? "Uploading…" : "Choose receipt image"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/heic"
                    className="hidden"
                    disabled={uploading || data.slipUploaded}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void onUploadReceipt(f);
                    }}
                  />
                </label>
                {data.slipUploaded && (
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <FileCheck className="h-4 w-4" /> Receipt already submitted.
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

function DetailRow({
  label,
  value,
  onCopy,
  copied,
}: {
  label: string;
  value: string;
  onCopy?: () => void;
  copied?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded border p-3">
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-mono text-sm">{value}</p>
      </div>
      {onCopy && (
        <Button size="sm" variant="outline" onClick={onCopy}>
          {copied ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </Button>
      )}
    </div>
  );
}