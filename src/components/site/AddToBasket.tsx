import { useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ImagePlus, ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";
import { formatMoney, packLabel, type ShopProduct } from "@/lib/shop";
import { useCart } from "@/lib/cart";
import { previewCart, prepareCakeReferenceUpload } from "@/lib/orders.functions";
import { supabase } from "@/integrations/supabase/client";
import { CUSTOM_CAKE_RULE_GROUPS, isCustomCakeProduct } from "@/lib/custom-cake-contract";

const { sizeLayers, extraTiers, tieringFee, fondantCovering } = CUSTOM_CAKE_RULE_GROUPS;

const RECREATE_COLOURS = [
  { name: "White", hex: "#FFFFFF" },
  { name: "Ivory", hex: "#F5F0E6" },
  { name: "Black", hex: "#222222" },
  { name: "Red", hex: "#C83D4D" },
  { name: "Pink", hex: "#E8A5BB" },
  { name: "Dusty rose", hex: "#B97887" },
  { name: "Blue", hex: "#5E86C4" },
  { name: "Navy", hex: "#263B63" },
  { name: "Lavender", hex: "#B9A5D5" },
  { name: "Purple", hex: "#76559C" },
  { name: "Sage", hex: "#9AAE91" },
  { name: "Green", hex: "#43846B" },
  { name: "Yellow", hex: "#F1D56A" },
  { name: "Gold", hex: "#C6A04A" },
  { name: "Silver", hex: "#B9BEC6" },
];

export function AddToBasket({
  product,
  design,
  mode = "build",
}: {
  product: ShopProduct;
  design?: ShopProduct | undefined;
  mode?: "build" | "recreate";
}) {
  const preview = useServerFn(previewCart);
  const prepareReferenceUpload = useServerFn(prepareCakeReferenceUpload);
  const { add } = useCart();
  const [selections, setSelected] = useState<Record<string, string[]>>({});
  const [quantity, setQuantity] = useState(1);
  const [colourSpecification, setColourSpecification] = useState("");
  const [selectedColours, setSelectedColours] = useState<string[]>([]);
  const effectiveColourSpecification = [selectedColours.join(", "), colourSpecification.trim()]
    .filter(Boolean)
    .join("; ");
  const [decorationCharacter, setDecorationCharacter] = useState("");
  const [occasionTheme, setOccasionTheme] = useState("");
  const [designDescription, setDesignDescription] = useState("");
  const [referenceImagePath, setReferenceImagePath] = useState("");
  const [referencePreview, setReferencePreview] = useState("");
  const [uploadingReference, setUploadingReference] = useState(false);
  const recreate = mode === "recreate";
  const designSpecification = {
    mode: recreate ? ("recreate" as const) : ("build" as const),
    ...(design?.slug ? { design_reference_slug: design.slug } : {}),
    ...(effectiveColourSpecification ? { colour_specification: effectiveColourSpecification } : {}),
    ...(decorationCharacter.trim() ? { decoration_character: decorationCharacter.trim() } : {}),
    ...(occasionTheme.trim() ? { occasion_theme: occasionTheme.trim() } : {}),
    ...(designDescription.trim() ? { design_description: designDescription.trim() } : {}),
    ...(referenceImagePath ? { reference_image_path: referenceImagePath } : {}),
  };

  const [customizing, setCustomizing] = useState(false);
  const customizationId = useId();
  const customCake = isCustomCakeProduct(product.id);
  const directSizes = product.direct_cake_sizes ?? [];
  const selected = selections;
  const groups = product.options.filter((group) =>
    (!customCake || group.key !== tieringFee.key) && (!recreate || group.key === sizeLayers.key),
  );
  const choices = groups.flatMap((group) =>
    (selected[group.key] ?? []).map((choiceKey) => ({
      group_key: group.key,
      choice_key: choiceKey,
    })),
  );
  const hasRequiredChoices = groups.every(
    (group) => !group.required || (selected[group.key]?.length ?? 0) > 0,
  );

  const pricing = useQuery({
    queryKey: ["product-price", product.slug, quantity, choices, mode, design?.slug, effectiveColourSpecification, decorationCharacter],
    enabled: hasRequiredChoices && (!customCake || !!selected[sizeLayers.key]?.[0]) && (!recreate || (!!effectiveColourSpecification && !!decorationCharacter.trim() && !!design?.slug)), 
    queryFn: () =>
      preview({
        data: {
          fulfilment: "pickup",
          items: [
            {
              slug: product.slug,
              quantity,
              choices,
              design_specification: designSpecification,
            },
          ],
        },
      }),
  });

  const quote = pricing.data?.ok ? pricing.data.cart : null;
  const line = quote?.lines[0];
  const pack = packLabel(product);
  const isDeposit = true;
  const pricingError = pricing.isError
    ? "We could not confirm the price. Please try again."
    : pricing.data && !pricing.data.ok
      ? pricing.data.message
      : null;
  const sizeGroup = groups.find((group) => group.key === sizeLayers.key);
  const size = selected[sizeLayers.key]?.[0] ?? "";
  const tierChoices = groups.find((group) => group.key === extraTiers.key)?.choices ?? [];
  const tiers = selected[extraTiers.key] ?? [];
  const secondTier = tiers.find((choice) => choice.startsWith("second-tier-"));
  const thirdTier = tiers.find((choice) => choice.startsWith("third-tier-"));
  const tierCount = tiers.length + 1;
  const fondant = groups
    .find((group) => group.key === fondantCovering.key)
    ?.choices.find(
      (choice) => choice.key === `fondant-${tierCount}-${tierCount === 1 ? "tier" : "tiers"}`,
    );
  const visibleGroups = customCake
    ? groups.flatMap((group) => {
        if (Object.values(CUSTOM_CAKE_RULE_GROUPS).some((rule) => rule.key === group.key))
          return [];
        if (group.key !== "cake-add-ons" || group.required || !group.allow_multiple) return [group];

        const toppers = group.choices.filter((choice) => choice.key.endsWith("-topper"));
        if (toppers.length === 0) return [group];
        const decorations = group.choices.filter((choice) => !toppers.includes(choice));
        return [
          { ...group, label: "Add a topper", choices: toppers },
          ...(decorations.length
            ? [{ ...group, label: "Other decorations and extras", choices: decorations }]
            : []),
        ];
      })
    : groups;

  function changeTier(tier: "second" | "third", choice: string) {
    const next = tier === "second" ? [choice] : [secondTier, choice];
    setSelected((current) => ({
      ...current,
      [extraTiers.key]: next.filter((value): value is string => Boolean(value)),
      [fondantCovering.key]: [],
    }));
  }

  function toggleChoice(groupKey: string, choiceKey: string, checked: boolean) {
    setSelected((current) => {
      const values = current[groupKey] ?? [];
      return {
        ...current,
        [groupKey]: checked
          ? [...values, choiceKey]
          : values.filter((value) => value !== choiceKey),
      };
    });
  }

  return (
    <div className="rounded-[1.5rem] border border-border bg-secondary p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="font-display text-2xl text-gold">
          {customCake && !size
            ? "Select size and layers to see price"
            : line
              ? formatMoney(line.unit_total_cents)
              : customCake ? "Confirming price…" : `From ${formatMoney(product.starting_price_cents)}`}
        </p>
        {pack && <p className="text-sm text-muted-foreground">{pack}</p>}
        {isDeposit && (
          <p className="text-sm text-muted-foreground">
            70% deposit available at checkout; pay in full is also available
          </p>
        )}
      </div>

      {customCake && sizeGroup && (
        <div className="mt-5 space-y-3">
          <label className="block text-sm font-semibold">
            Step 1 — Choose size and layers
            <select
              className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-normal"
              value={size}
              onChange={(event) => {
                const value = event.target.value;
                setSelected((current) => ({
                  ...current,
                  [sizeLayers.key]: value ? [value] : [],
                  [extraTiers.key]: [],
                  [fondantCovering.key]: [],
                }));
                if (value && !directSizes.some((choice) => choice.key === value))
                  setCustomizing(true);
              }}
            >
              <option value="">Choose a size</option>
              {sizeGroup.choices.filter((choice) => choice.key !== "6-inch-1-layer").map((choice) => {
                const direct = directSizes.find((option) => option.key === choice.key);
                return (
                  <option key={choice.key} value={choice.key}>
                    {choice.label} —{" "}
                    {direct ? formatMoney(direct.price_cents) : "Customize to price"}
                  </option>
                );
              })}
            </select>
          </label>
          <button
            type="button"
            className="rounded-sm border border-input px-4 py-2 text-sm font-semibold"
            hidden={recreate}
            aria-expanded={customizing}
            aria-controls={
              visibleGroups.length
                ? `${customizationId} ${customizationId}-extras`
                : customizationId
            }
            onClick={() => setCustomizing((open) => !open)}
          >
            Customize this cake
          </button>
          <div id={customizationId} hidden={!customizing || recreate} className="space-y-3">
            {tierChoices.length > 0 && (
              <details className="rounded-md border border-input bg-background p-3 text-sm">
                <summary className="cursor-pointer font-semibold">Extra tiers</summary>
                {size.endsWith("3-layers") ? (
                  <div className="mt-3 space-y-3">
                    {(["second", "third"] as const).map((tier) => {
                      if (tier === "third" && !secondTier) return null;
                      const options = tierChoices.filter(
                        (choice) =>
                          choice.key.startsWith(`${tier}-tier-`) &&
                          !choice.key.endsWith(size.split("-").slice(0, 2).join("-")) &&
                          (tier !== "third" ||
                            !secondTier?.endsWith(choice.key.replace("third-tier-", ""))),
                      );
                      if (!options.length) return null;
                      return (
                        <label key={tier} className="block">
                          {tier === "second" ? "Second tier" : "Third tier"}
                          <select
                            className="mt-1 h-10 w-full rounded-md border border-input px-3"
                            value={(tier === "second" ? secondTier : thirdTier) ?? ""}
                            onChange={(event) => changeTier(tier, event.target.value)}
                          >
                            <option value="">None</option>
                            {options.map((choice) => (
                              <option key={choice.key} value={choice.key}>
                                {choice.label} ({formatMoney(choice.price_delta_cents)})
                              </option>
                            ))}
                          </select>
                        </label>
                      );
                    })}
                    <p className="text-muted-foreground">
                      Stacking fees are included in your quote.
                    </p>
                  </div>
                ) : (
                  <p className="mt-2 text-muted-foreground">
                    Choose a three-layer base to add tiers.
                  </p>
                )}
              </details>
            )}
            {fondant && (
              <details className="rounded-md border border-input bg-background p-3 text-sm">
                <summary className="cursor-pointer font-semibold">Fondant finish</summary>
                <label className="mt-2 flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selected[fondantCovering.key]?.[0] === fondant.key}
                    onChange={(event) =>
                      toggleChoice(fondantCovering.key, fondant.key, event.target.checked)
                    }
                  />
                  {fondant.label} ({formatMoney(fondant.price_delta_cents)})
                </label>
              </details>
            )}
          </div>
        </div>
      )}

      {customCake && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <fieldset className="sm:col-span-2">
            <legend className="text-sm font-semibold">Step 2 — Colour specification</legend>
            <p className="mt-1 text-xs text-muted-foreground">Choose one or more colours, then add exact shades or a colour combination if needed.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {RECREATE_COLOURS.map((colour) => {
                const active = selectedColours.includes(colour.name);
                return (
                  <button
                    key={colour.name}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedColours((current) =>
                      active ? current.filter((item) => item !== colour.name) : [...current, colour.name]
                    )}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium transition-colors ${active ? "border-primary bg-primary/10" : "border-input bg-background"}`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 rounded-full border border-black/15"
                      style={{ backgroundColor: colour.hex }}
                    />
                    {colour.name}
                  </button>
                );
              })}
            </div>
            <label className="mt-3 block text-sm font-medium">
              Exact shade or additional colour notes (optional)
              <input
                maxLength={160}
                value={colourSpecification}
                onChange={(event) => setColourSpecification(event.target.value)}
                placeholder="e.g. warm ivory, muted dusty pink, champagne gold"
                className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-normal"
              />
            </label>
          </fieldset>
          <label className="block text-sm font-semibold">
            Decoration character (optional)
            <input
              required
              maxLength={120}
              value={decorationCharacter}
              onChange={(event) => setDecorationCharacter(event.target.value)}
              placeholder="Enter a character or type None"
              className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-normal"
            />
          </label>
        </div>
      )}

      {customCake && (
        <section className="mt-6 space-y-4 rounded-xl border border-border bg-background p-4" aria-labelledby="cake-design-brief">
          <div>
            <h3 id="cake-design-brief" className="font-display text-xl">Tell us about your design</h3>
            <p className="mt-1 text-sm text-muted-foreground">Share your idea and one inspiration photo. Wendy will use these details when preparing your cake.</p>
          </div>
          <label className="block text-sm font-semibold">
            Occasion or theme (optional)
            <input maxLength={120} value={occasionTheme} onChange={(event) => setOccasionTheme(event.target.value)}
              placeholder="e.g. 5th birthday, wedding, graduation, safari"
              className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-normal" />
          </label>
          <label className="block text-sm font-semibold">
            Describe the cake you have in mind (optional)
            <textarea maxLength={500} rows={4} value={designDescription}
              onChange={(event) => setDesignDescription(event.target.value)}
              placeholder="Describe the design, wording, decorations, layout or anything Wendy should know."
              className="mt-2 w-full rounded-md border border-input bg-background p-3 text-sm font-normal" />
            <span className="mt-1 block text-right text-xs font-normal text-muted-foreground">{designDescription.length}/500</span>
          </label>
          <div>
            <label className="block text-sm font-semibold" htmlFor={`${customizationId}-reference`}>One inspiration image (optional)</label>
            <p className="mt-1 text-xs text-muted-foreground">JPEG, PNG, WebP or HEIC. Maximum 5 MB. Your image is private and only shared with the bakery for this order.</p>
            {referencePreview ? (
              <div className="mt-3 flex items-start gap-3">
                <img src={referencePreview} alt="Cake inspiration preview" className="h-28 w-28 rounded-lg border object-cover" />
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">{uploadingReference ? "Uploading securely…" : "Image ready to attach"}</p>
                  <button type="button" disabled={uploadingReference} onClick={() => { setReferencePreview(""); setReferenceImagePath(""); }}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-destructive"><X className="h-4 w-4"/>Remove image</button>
                </div>
              </div>
            ) : (
              <label htmlFor={`${customizationId}-reference`} className="mt-3 flex cursor-pointer items-center justify-center gap-3 rounded-lg border border-dashed border-input p-5 text-sm font-semibold hover:bg-secondary">
                <ImagePlus className="h-5 w-5" /> Choose inspiration image
              </label>
            )}
            <input id={`${customizationId}-reference`} type="file" accept="image/jpeg,image/png,image/webp,image/heic"
              className="sr-only" disabled={uploadingReference}
              onChange={async (event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                if (!file) return;
                const allowed = ["image/jpeg", "image/png", "image/webp", "image/heic"];
                if (!allowed.includes(file.type) || file.size > 5 * 1024 * 1024) {
                  toast.error("Choose a JPG, PNG, WebP or HEIC image up to 5 MB.");
                  return;
                }
                setUploadingReference(true);
                const previewUrl = URL.createObjectURL(file);
                try {
                  const uploadId = crypto.randomUUID();
                  const target = await prepareReferenceUpload({ data: { uploadId, contentType: file.type as "image/jpeg" | "image/png" | "image/webp" | "image/heic", size: file.size } });
                  const { error } = await supabase.storage.from("customer-design-references").uploadToSignedUrl(target.path, target.token, file, { contentType: file.type, upsert: false });
                  if (error) throw error;
                  setReferenceImagePath(target.path);
                  setReferencePreview(previewUrl);
                } catch (err) {
                  URL.revokeObjectURL(previewUrl);
                  console.error("Inspiration image upload failed:", err);
                  toast.error("The inspiration image could not be uploaded. Please try again.");
                } finally {
                  setUploadingReference(false);
                }
              }} />
          </div>
        </section>
      )}

      {visibleGroups.length > 0 && (
        <div
          id={customCake ? `${customizationId}-extras` : undefined}
          hidden={customCake && !customizing}
        >
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {visibleGroups.map((group) => {
              const control = group.allow_multiple ? (
                <fieldset key={group.key} className="sm:col-span-2">
                  <legend className="text-sm font-semibold">
                    {group.label}
                    {group.required && <span className="text-gold"> *</span>}
                    <span className="ml-2 font-normal text-muted-foreground">Choose any</span>
                  </legend>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {group.choices.map((choice) => (
                      <label
                        key={choice.key}
                        className="flex cursor-pointer items-start gap-3 rounded-md border border-input bg-background px-3 py-2.5 text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={(selected[group.key] ?? []).includes(choice.key)}
                          onChange={(event) =>
                            toggleChoice(group.key, choice.key, event.target.checked)
                          }
                          className="mt-0.5 h-4 w-4 accent-primary"
                        />
                        <span>
                          {choice.label}
                          {choice.price_delta_cents !== 0 && (
                            <span className="ml-1 text-muted-foreground">
                              ({choice.price_delta_cents > 0 ? "+" : "-"}
                              {formatMoney(Math.abs(choice.price_delta_cents))})
                            </span>
                          )}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ) : (
                <label key={group.key} className="block text-sm font-semibold">
                  {group.label}
                  {group.required && <span className="text-gold"> *</span>}
                  <select
                    value={selected[group.key]?.[0] ?? ""}
                    onChange={(event) =>
                      setSelected((current) => ({
                        ...current,
                        [group.key]: event.target.value ? [event.target.value] : [],
                      }))
                    }
                    className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-normal"
                  >
                    <option value="">{group.required ? "Choose one" : "None"}</option>
                    {group.choices.map((choice) => (
                      <option key={choice.key} value={choice.key}>
                        {choice.label}
                        {choice.price_delta_cents !== 0
                          ? ` (${choice.price_delta_cents > 0 ? "+" : "-"}${formatMoney(Math.abs(choice.price_delta_cents))})`
                          : ""}
                      </option>
                    ))}
                  </select>
                </label>
              );
              return customCake && !group.required ? (
                <details
                  key={`${group.key}:${group.label}`}
                  className="rounded-md border border-input bg-background p-3 sm:col-span-2"
                >
                  <summary className="cursor-pointer text-sm font-semibold">{group.label}</summary>
                  <div className="mt-3">{control}</div>
                </details>
              ) : (
                control
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-5 min-h-5 text-sm" aria-live="polite">
        {pricing.isFetching && <p className="text-muted-foreground">Checking your total...</p>}
        {!pricing.isFetching && pricingError && (
          <p className="text-destructive">
            {pricingError}{" "}
            {pricing.isError && (
              <button type="button" className="underline" onClick={() => void pricing.refetch()}>
                Retry
              </button>
            )}
          </p>
        )}
        {!pricing.isFetching && !pricingError && line && (
          <p className="text-muted-foreground">
            Order total {formatMoney(line.line_total_cents)}
            {isDeposit &&
              `; 70% merchandise deposit ${formatMoney(line.line_due_now_cents)} due now; any delivery fee is payable in full at checkout; remaining merchandise balance ${formatMoney(quote?.balance_cents)} due before pickup or delivery`}
            .
          </p>
        )}
      </div>

      {customCake &&
        !pricing.isFetching &&
        !pricingError &&
        line?.options_snapshot
          .filter((option) => option.group_key === tieringFee.key)
          .map((option) => (
            <p key={option.choice_key} className="mt-1 text-sm text-muted-foreground">
              {option.choice_label} included ({formatMoney(option.price_delta_cents * quantity)})
            </p>
          ))}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="text-sm font-semibold">
          Qty
          <input
            type="number"
            min={1}
            max={99}
            value={quantity}
            onChange={(event) =>
              setQuantity(Math.max(1, Math.min(99, Number(event.target.value) || 1)))
            }
            className="ml-3 h-10 w-20 rounded-md border border-input bg-background px-3 text-sm font-normal"
          />
        </label>
        <button
          type="button"
          disabled={pricing.isFetching || uploadingReference || (customCake && (!line || Boolean(pricingError))) || (recreate && (!effectiveColourSpecification || !decorationCharacter.trim()))}
          onClick={() => {
            const missing = groups.find(
              (group) => group.required && (selected[group.key]?.length ?? 0) === 0,
            );
            if (missing) {
              toast.error(`Choose a ${missing.label.toLowerCase()} first.`);
              return;
            }
            if (!line) {
              toast.error(pricingError ?? "We could not confirm that total. Please try again.");
              return;
            }

            add({
              product_id: product.id,
              slug: product.slug,
              name: product.name,
              quantity,
              pricing_mode: isDeposit ? "deposit" : "fixed",
              price_cents: line.unit_total_cents,
              deposit_cents: product.deposit_cents,
              deposit_percent: 70,
              choices,
              design_specification: designSpecification,
              options: line.options,
              image_key: product.image_key,
              image_url: product.image_url,
              ...(design
                ? {
                    image_url: design.image_url,
                    notes: `Design reference: ${design.name} (${design.slug}). Decorations depend on selected options.`,
                  }
                : {}),
            });
            toast.success(`${product.name} added to your basket.`);
          }}
          className="inline-flex items-center gap-2 rounded-sm bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          {line
            ? customCake
              ? "Add to basket"
              : `Add to basket - ${formatMoney(line.line_due_now_cents)}`
            : "Choose options to price"}
        </button>
        <Link
          to="/cart"
          className="text-sm font-semibold underline decoration-gold underline-offset-4"
        >
          View basket
        </Link>
      </div>
    </div>
  );
}
