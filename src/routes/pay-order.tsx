import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { CreditCard, Copy, Check, Landmark } from "lucide-react";
import { PageHeader, Section } from "@/components/site/Bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { getTransferPayment, markEtransferSent, submitTransferReceipt, prepareTransferReceipt } from "@/lib/orders.functions";
import { formatMoney } from "@/lib/shop";

export const Route = createFileRoute("/pay-order")({
  validateSearch: (search: Record<string, unknown>) => {
    const raw = search["reference"];
    return { reference: typeof raw === "string" ? raw : undefined };
  },
  head: () => ({
    meta: [{ title: "Pay for your order — Wendy's Bakehouse" }, { name: "robots", content: "noindex" }],
  }),
  component: PayOrderPage,
  errorComponent: () => (
    <Section>
      <p className="text-destructive">
        We could not open this payment link. Open the payment link from your order confirmation,
        or message us on WhatsApp for a new link.
      </p>
    </Section>
  ),
});

function PayOrderPage() {
  const { reference } = Route.useSearch();
  const trimmedReference = typeof reference === "string" ? reference.trim() : "";
  const invalidLink =
    typeof reference === "string" &&
    (trimmedReference.length === 0 || trimmedReference.length > 40);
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

  const [receiptFile, setReceiptFile] = useState<File | null>(null);

  // Read the bearer access capability from the hash fragment (never in query).
  if (typeof window !== "undefined" && !access) {
    const hash = window.location.hash.replace(/^#/, "");
    const params = new URLSearchParams(hash);
    const a = params.get("access");
    if (a) setAccess(a);
  }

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
      toast.success("Thank you. We will check your payment shortly.");
      void query.refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update.");
    }
  };

  const onUploadReceipt = async () => {
    if (!access || !data || !receiptFile) return;
    const file = receiptFile;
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
          payer_name: receiptForm.payer_name || data.reference,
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

  if (invalidLink) {
    return (
      <Section>
        <p className="text-destructive">
          We could not open this payment link. Open the payment link from your order confirmation,
          or message us on WhatsApp for a new link.
        </p>
      </Section>
    );
  }

  if (!access) {
    return (
      <Section>
        <p className="text-muted-foreground">
          Open the payment link from your order confirmation to continue.
        </p>
      </Section>
    );
  }

  if (query.isLoading) {
    return (
      <Section>
        <p className="text-muted-foreground">Loading payment details…</p>
      </Section>
    );
  }

  if (query.isError || !data) {
    return (
      <Section>
        <p className="text-destructive">
          We could not open this payment link. Open the payment link from your order confirmation,
          or message us on WhatsApp for a new link.
        </p>
      </Section>
    );
  }

  const expired = data.expired;
  const cancelled = data.cancelled;
  const paid = data.paymentStatus === "paid";
  const pendingVerification = data.paymentStatus === "pending_verification";

  return (
    <>
      <PageHeader
        eyebrow={`Order ${reference}`}
        title={isInterac ? "Pay by Interac e-Transfer" : "Pay by bank transfer"}
        lead="Send the payment, then tell us below so we can match it to your order."
      />
      <Section>
        <Card className="mb-6 max-w-xl space-y-3 p-6">
          <h2 className="font-display text-xl">Payment summary</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt>Total</dt>
              <dd>{formatMoney(data.totalCents)}</dd>
            </div>
            <div className="flex justify-between gap-4 font-medium">
              <dt>Due now</dt>
              <dd>{formatMoney(data.dueNowCents)}</dd>
            </div>
            {data.balanceCents > 0 && (
              <div className="flex justify-between gap-4 text-muted-foreground">
                <dt>Balance later</dt>
                <dd>{formatMoney(data.balanceCents)}</dd>
              </div>
            )}
          </dl>
        </Card>

        {cancelled && (
          <p className="text-destructive">This order has been cancelled.</p>
        )}

        {paid && (
          <p className="text-emerald-700">Payment received. Thank you.</p>
        )}

        {!cancelled && !paid && (
          <>
            {expired && (
              <p className="text-destructive">
                This payment link has expired. Message us on WhatsApp with your order reference for a
                new link.
              </p>
            )}

            {!expired && isInterac && data.etransfer && (
              <Card className="max-w-xl space-y-4 p-6">
                <h2 className="font-display text-xl">Interac e-Transfer details</h2>
                <p className="text-sm text-muted-foreground">
                  Send an e-Transfer for the amount shown. Use the reference code as the security
                  answer or message. We will check it and mark the order paid.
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
                    value={data.etransfer.recipientName ?? "Wendy's Bakehouse"}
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
                      We recorded that you sent it. We will check it and mark the order paid.
                    </p>
                  ) : (
                    <Button onClick={onMarkSent} disabled={uploading}>
                      I have sent the e-Transfer
                    </Button>
                  )}
                </div>
              </Card>
            )}

            {!expired && !isInterac && data.bank && (
              <Card className="max-w-xl space-y-4 p-6">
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
              </Card>
            )}

            {!expired && !isInterac && !paid && (
              <Card className="mt-6 max-w-xl space-y-4 p-6">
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
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/heic"
                  onChange={(e) => setReceiptFile(e.target.files?.[0] ?? null)}
                />
                <Button onClick={onUploadReceipt} disabled={uploading || !receiptFile}>
                  {uploading ? "Uploading…" : "Submit receipt"}
                </Button>
                {data.slipUploaded && (
                  <p className="text-sm text-muted-foreground">Receipt already submitted.</p>
                )}
              </Card>
            )}
          </>
        )}
      </Section>
    </>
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
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </Button>
      )}
    </div>
  );
}
