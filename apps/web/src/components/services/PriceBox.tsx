"use client";

import {
  Check,
  Clock,
  HelpCircle,
  Info,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Drawer, DrawerShell, Price, buttonStyles, cn } from "@herrglow/ui";
import { whatsappLink } from "@/lib/whatsapp";

export interface PriceOption {
  name: string;
  price: number | null;
  offerPrice: number | null;
  duration: string | null;
}

const pick = (name: string) => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("hg-variant", { detail: name }));
  }
};

interface WaxInfo {
  icon: string;
  badge: string;
  formula: string;
  tagTone: string;
  summary: string;
}

function getWaxMeta(name: string): WaxInfo | null {
  const lower = name.toLowerCase();
  if (
    lower.includes("premium") ||
    lower.includes("chocolate") ||
    lower.includes("liposoluble") ||
    lower.includes("aloe")
  ) {
    return {
      icon: "🍫",
      badge: "⭐ Delhi NCR Bestseller",
      formula: "Liposoluble · Anti-Tan",
      tagTone: "border-amber-300 bg-amber-100 text-amber-900",
      summary:
        "98% Colophony-free Italian formula. Pulls roots smoothly with minimal pain, prevents redness, lifts deep tanning, and leaves zero sticky residue.",
    };
  }
  if (lower.includes("roll-on") || lower.includes("rollon") || lower.includes("cartridge")) {
    return {
      icon: "🧴",
      badge: "Zero-Spill · Fast & Clean",
      formula: "Single-Client Sealed Roller",
      tagTone: "border-sky-300 bg-sky-100 text-sky-900",
      summary:
        "Pre-heated single-client roller cartridge. Zero wax drips on sheets or clothes, 25% faster service, and 100% untouched hygienic application.",
    };
  }
  if (lower.includes("honey") || lower.includes("regular") || lower.includes("smooth")) {
    return {
      icon: "🍯",
      badge: "Classic Budget Friendly",
      formula: "Warm Sugar-Honey Wax",
      tagTone: "border-amber-200 bg-amber-50 text-amber-800",
      summary:
        "Warm water-soluble wax enriched with honey and lemon. Ideal for normal skin types and routine monthly maintenance at pocket-friendly pricing.",
    };
  }
  return null;
}

/** Range display: the stored price is the low end, the high end is +22% (i.e. ±10% around the competitor price). */
function rangeOf(p: number) {
  const low = Math.round(p);
  const high = Math.round((p * 11) / 9 / 10) * 10;
  return { low, high: high > low ? high : low };
}
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

function PriceOrRange({
  ranged,
  price,
  offerPrice,
  label,
  className,
}: {
  ranged?: boolean;
  price: number | null;
  offerPrice: number | null;
  label?: string | null;
  className?: string;
}) {
  const p = offerPrice ?? price;
  if (ranged && p) {
    const r = rangeOf(p);
    return (
      <span className={cn("font-serif font-bold text-plum-950", className)}>
        {inr(r.low)} - {inr(r.high)}
      </span>
    );
  }
  return <Price price={price} offerPrice={offerPrice} label={label} className={className} />;
}

function WaxOptions({
  ranged,
  options,
  selected,
  onSelect,
}: {
  ranged?: boolean;
  options: PriceOption[];
  selected: string;
  onSelect: (n: string) => void;
}) {
  const [showComparison, setShowComparison] = useState(false);
  const selectedMeta = getWaxMeta(selected) ?? getWaxMeta(options[0]?.name ?? "");

  return (
    <fieldset className="grid gap-3">
      <div className="flex items-center justify-between">
        <legend className="text-sm font-bold text-plum-950 flex items-center gap-1.5">
          <span>Choose Wax Formula</span>
          <span className="rounded-full border border-rose-300 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-800">
            Premium vs Honey
          </span>
        </legend>
        <button
          type="button"
          onClick={() => setShowComparison(!showComparison)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-rose-900 transition underline underline-offset-2 cursor-pointer"
        >
          <HelpCircle className="size-3.5" />
          <span>{showComparison ? "Hide Guide" : "Compare Formulas"}</span>
        </button>
      </div>

      {/* Comparison Drawer / Collapsible Box */}
      {showComparison && (
        <div className="rounded-2xl border border-gold-300/80 bg-blush-50/90 p-3.5 text-xs text-plum-950 space-y-2.5 transition animate-in fade-in duration-200">
          <p className="font-bold text-plum-900 flex items-center gap-1.5">
            <Sparkles className="size-3.5 text-gold-600" />
            Which wax is right for your skin?
          </p>
          <div className="grid grid-cols-3 gap-2 text-[11px] text-center">
            <div className="rounded-xl border border-line bg-white p-2">
              <span className="text-base block">🍯</span>
              <p className="font-bold text-plum-900 mt-1">Honey</p>
              <p className="text-[10px] text-ink-soft mt-0.5">Normal skin · Budget routine</p>
            </div>
            <div className="rounded-xl border border-amber-300 bg-amber-50/80 p-2">
              <span className="text-base block">🍫</span>
              <p className="font-bold text-amber-950 mt-1">Premium Liposoluble</p>
              <p className="text-[10px] text-amber-800 mt-0.5">Sensitive skin · Anti-tan</p>
            </div>
            <div className="rounded-xl border border-sky-300 bg-sky-50/80 p-2">
              <span className="text-base block">🧴</span>
              <p className="font-bold text-sky-950 mt-1">Roll-on</p>
              <p className="text-[10px] text-sky-800 mt-0.5">Zero mess · Quick &amp; clean</p>
            </div>
          </div>
        </div>
      )}

      {/* Wax Type Cards */}
      <div className="grid gap-2">
        {options.map((o) => {
          const meta = getWaxMeta(o.name);
          const isChecked = selected === o.name;

          return (
            <label
              key={o.name}
              className={cn(
                "group relative flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3 sm:p-3.5 transition select-none",
                isChecked
                  ? "border-plum-800 bg-blush-50/90 shadow-soft ring-2 ring-plum-700/20"
                  : "border-line bg-white hover:border-plum-300 hover:bg-blush-50/40"
              )}
            >
              <div className="flex items-center gap-3 min-w-0">
                <input
                  type="radio"
                  name="price-option"
                  checked={isChecked}
                  onChange={() => onSelect(o.name)}
                  className="size-4 shrink-0 accent-[var(--color-plum-700)] cursor-pointer"
                />
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white border border-line text-lg shadow-xs">
                  {meta?.icon ?? "✨"}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="block font-bold text-sm text-plum-950 truncate">{o.name}</span>
                    {meta?.badge && (
                      <span
                        className={cn(
                          "rounded-md border px-1.5 py-0.5 text-[9px] font-bold shrink-0",
                          meta.tagTone
                        )}
                      >
                        {meta.badge}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-ink-soft mt-0.5">
                    {meta?.formula && <span>{meta.formula}</span>}
                    {o.duration && (
                      <>
                        <span>•</span>
                        <span className="flex items-center gap-0.5">
                          <Clock className="size-3" />
                          {o.duration}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="shrink-0 text-right pl-2">
                <PriceOrRange ranged={ranged} price={o.price} offerPrice={o.offerPrice} />
              </div>
            </label>
          );
        })}
      </div>

      {/* Active Formula Benefit Notice */}
      {selectedMeta && (
        <div className="mt-1 rounded-2xl border border-plum-200/60 bg-blush-50/70 p-3 text-xs text-plum-950 space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-plum-900">
            <Sparkles className="size-3.5 text-rose-600 shrink-0" />
            <span>Formula Benefit: {selectedMeta.formula}</span>
          </div>
          <p className="text-[11px] leading-relaxed text-ink-soft">{selectedMeta.summary}</p>
        </div>
      )}
    </fieldset>
  );
}

function StandardOptions({
  ranged,
  options,
  selected,
  onSelect,
}: {
  ranged?: boolean;
  options: PriceOption[];
  selected: string;
  onSelect: (n: string) => void;
}) {
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2 text-sm font-medium text-plum-900">Choose an option</legend>
      {options.map((o) => (
        <label
          key={o.name}
          className={cn(
            "grid min-h-14 cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3 rounded-2xl border px-3.5 py-3 transition",
            selected === o.name
              ? "border-plum-700 bg-blush-50 ring-2 ring-blush-200"
              : "border-line bg-white hover:bg-blush-50/60"
          )}
        >
          <input
            type="radio"
            name="price-option"
            checked={selected === o.name}
            onChange={() => onSelect(o.name)}
            className="mt-0.5 size-4 accent-[var(--color-plum-700)] cursor-pointer"
          />
          <span className="min-w-0">
            <span className="block text-sm font-semibold leading-snug text-plum-900 break-words">
              {o.name}
            </span>
            {o.duration && <span className="mt-0.5 block text-xs text-ink-soft">{o.duration}</span>}
          </span>
          <span className="shrink-0 text-right">
            <PriceOrRange
              ranged={ranged}
              price={o.price}
              offerPrice={o.offerPrice}
              className={
                ranged ? "text-sm" : "flex-col items-end gap-0 [&>span:last-of-type]:text-base"
              }
            />
          </span>
        </label>
      ))}
    </fieldset>
  );
}

/**
 * Price + options selector. Desktop: sticky card. Mobile: a bar above the dock opens a bottom sheet (vaul).
 * The chosen option is sent to the booking form ("hg-variant" event) so it arrives pre-selected.
 */
export function PriceBox({
  serviceSlug,
  title,
  options,
  price,
  offerPrice,
  label,
  range,
  duration,
  whatsappNumber,
}: {
  serviceSlug?: string;
  title: string;
  options: PriceOption[];
  price: number | null;
  offerPrice: number | null;
  label?: string | null;
  /** Display range (e.g. ₹90 - ₹110) shown instead of a single price when there is no option to pick. */
  range?: { low: number; high: number } | null;
  duration?: string | null;
  whatsappNumber?: string | null;
}) {
  const [sel, setSel] = useState(options[0]?.name ?? "");
  const [open, setOpen] = useState(false);

  // Dispatch initial variant to booking form on mount
  useEffect(() => {
    if (options[0]?.name) {
      pick(options[0].name);
    }
  }, [options]);

  const cur = options.find((o) => o.name === sel);
  const shownPrice = cur
    ? { price: cur.price, offer: cur.offerPrice }
    : { price, offer: offerPrice };
  const choose = (n: string) => {
    setSel(n);
    pick(n);
  };

  const isWaxCategory = options.some((o) => Boolean(getWaxMeta(o.name))) || /wax/i.test(title);

  const currentPrice = Number(shownPrice.offer ?? shownPrice.price ?? 0);
  const isAddonUnderThreshold = currentPrice > 0 && currentPrice < 499;

  const ranged = !!range;
  const rangeBase = shownPrice.offer ?? shownPrice.price;
  const finalPriceStr =
    ranged && rangeBase
      ? `${inr(rangeOf(rangeBase).low)} - ${inr(rangeOf(rangeBase).high)}`
      : shownPrice.offer
        ? `₹${Math.round(shownPrice.offer).toLocaleString("en-IN")}`
        : shownPrice.price
          ? `₹${Math.round(shownPrice.price).toLocaleString("en-IN")}`
          : "";

  const bookHref = serviceSlug
    ? `/book?service=${encodeURIComponent(serviceSlug)}${sel ? `&variant=${encodeURIComponent(sel)}` : ""}`
    : "/book";

  const wa = whatsappLink(
    whatsappNumber || "9319260069",
    `Hi HerrGlow! I'm interested in booking ${title}${sel ? ` (${sel})` : ""}${finalPriceStr ? ` for ${finalPriceStr}` : ""}. Could you please share artist availability and details?`
  );

  const optionsNode =
    options.length > 0 ? (
      isWaxCategory ? (
        <WaxOptions ranged={ranged} options={options} selected={sel} onSelect={choose} />
      ) : (
        <StandardOptions ranged={ranged} options={options} selected={sel} onSelect={choose} />
      )
    ) : null;

  const body = (
    <div className="grid gap-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-rose-700">
          {options.length > 1 ? "Price for your option" : "Price"}
        </p>
        {
          <PriceOrRange
            ranged={ranged}
            price={shownPrice.price}
            offerPrice={shownPrice.offer}
            label={options.length > 1 ? undefined : label}
            className={ranged ? "mt-1 block text-3xl" : "mt-1 [&>span:nth-child(2)]:text-3xl"}
          />
        }
        {(cur?.duration ?? duration) && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-soft">
            <Clock className="size-4" />
            {cur?.duration ?? duration}
          </p>
        )}
      </div>
      {optionsNode}
    </div>
  );

  return (
    <>
      {/* In-page Rate Card (Visible on desktop & mobile in content) */}
      <div className="rounded-[1.75rem] border border-line bg-white p-5 sm:p-6 shadow-lift">
        <h2 className="mb-4 !text-xl">Book {title}</h2>
        {body}

        {/* Add-on Minimum Order Notice */}
        {isAddonUnderThreshold && (
          <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50/90 p-4 text-xs text-amber-950 space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-amber-900">
              <Sparkles className="size-4 text-amber-600 shrink-0" />
              <span>Add-on Service · Min. Doorstep Visit ₹499</span>
            </div>
            <p className="text-[11px] text-amber-900/90 leading-relaxed">
              To support our travelling female beauticians, the minimum doorstep booking is ₹499.
              You can add this service with any waxing or facial, or build your own combo.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link
                href="/custom-combo"
                className="inline-flex items-center gap-1 rounded-xl bg-amber-800 px-3 py-1.5 text-xs font-bold text-white shadow-soft hover:bg-amber-900 transition"
              >
                <span>Make Your Own Combo →</span>
              </Link>
              <Link
                href="/services/salon-at-home"
                className="inline-flex items-center gap-1 rounded-xl border border-amber-400 bg-white px-3 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100 transition"
              >
                <span>Explore Salon at Home</span>
              </Link>
            </div>
          </div>
        )}

        <Link
          href={bookHref}
          className={cn(buttonStyles({ variant: "shimmer", size: "lg" }), "mt-6 w-full")}
        >
          {isAddonUnderThreshold ? "Book with Add-ons (Min. ₹499)" : "Book this service"}
        </Link>
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-emerald-600/30 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-900 shadow-soft transition hover:bg-emerald-100"
          >
            <MessageCircle className="size-4 text-emerald-600" />
            Chat with an Expert on WhatsApp
          </a>
        )}
        <div className="mt-5 space-y-2 rounded-2xl border border-blush-200/80 bg-blush-50/70 p-4 text-xs text-plum-900">
          <p className="flex items-center gap-2 font-medium text-emerald-800">
            <ShieldCheck className="size-4 shrink-0 text-emerald-600" />
            100% Female Background-Verified Artist
          </p>
          <p className="flex items-center gap-2 text-ink-soft">
            <Sparkles className="size-4 shrink-0 text-gold-500" />
            Hygienic setup &amp; sanitized tools included
          </p>
          <p className="flex items-center gap-2 font-medium text-plum-900">
            <Wallet className="size-4 shrink-0 text-emerald-600" />
            10% Advance to reserve slot · 90% after service
          </p>
          <p className="flex items-center gap-2 text-ink-soft">
            <Check className="size-4 shrink-0 text-emerald-600" />
            100% instant refund if artist does not reach you
          </p>
          <p className="flex items-center gap-2 text-ink-soft">
            <Check className="size-4 shrink-0 text-emerald-600" />
            No hidden travel or setup fees
          </p>
        </div>
      </div>

      {/* Mobile Unified Floating Bottom Action Dock */}
      <Drawer.Root open={open} onOpenChange={setOpen}>
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))] lg:hidden">
          <div className="pointer-events-auto w-full max-w-md overflow-hidden rounded-2xl border border-gold-400/40 bg-ivory/95 shadow-lift backdrop-blur-xl">
            {/* Integrated Luxury Trust Banner */}
            <div className="flex items-center justify-center gap-1.5 bg-gradient-to-r from-plum-950 via-plum-900 to-plum-950 px-3 py-1 text-[10px] font-semibold tracking-wide text-gold-300">
              <ShieldCheck className="size-3 shrink-0 text-gold-400" />
              <span className="truncate">100% Female Verified · 100% Refund Guarantee</span>
            </div>

            {/* Unified Action Dock */}
            <div className="flex items-center gap-2 p-2">
              {/* Price & Option selector */}
              {options.length > 1 ? (
                <button
                  type="button"
                  onClick={() => setOpen(true)}
                  className="flex flex-1 min-w-0 flex-col text-left pl-2 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-1 text-[11px] font-medium text-rose-700 truncate">
                    <span className="truncate">{sel || title}</span>
                    <span className="text-[10px] text-ink-soft shrink-0 underline decoration-rose-300">
                      Change ▾
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <PriceOrRange
                      ranged={ranged}
                      price={shownPrice.price}
                      offerPrice={shownPrice.offer}
                      className={
                        ranged
                          ? "text-base"
                          : "[&>span:nth-child(2)]:text-base font-bold text-plum-950"
                      }
                    />
                    {isAddonUnderThreshold && (
                      <span className="text-[9px] font-bold text-amber-900 bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded-md shrink-0">
                        Add-on (Min. ₹499)
                      </span>
                    )}
                  </div>
                </button>
              ) : (
                <Link
                  href={bookHref}
                  className="flex flex-1 min-w-0 flex-col text-left pl-2 select-none"
                >
                  <div className="flex items-center gap-1 text-[11px] font-medium text-rose-700 truncate">
                    <span className="truncate">{sel || title}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <PriceOrRange
                      ranged={ranged}
                      price={shownPrice.price}
                      offerPrice={shownPrice.offer}
                      className={
                        ranged
                          ? "text-base"
                          : "[&>span:nth-child(2)]:text-base font-bold text-plum-950"
                      }
                    />
                    {isAddonUnderThreshold && (
                      <span className="text-[9px] font-bold text-amber-900 bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded-md shrink-0">
                        Add-on (Min. ₹499)
                      </span>
                    )}
                  </div>
                </Link>
              )}

              {/* Book Now Button */}
              <Link
                href={bookHref}
                className={cn(
                  buttonStyles({ variant: "shimmer", size: "sm" }),
                  "pointer-events-auto h-11 px-3.5 text-xs font-bold shrink-0"
                )}
              >
                {isAddonUnderThreshold ? "Book (Min ₹499)" : "Book Now"}
              </Link>

              {/* WhatsApp Direct Chat */}
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Chat with Beauty Expert on WhatsApp"
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-[#25D366] text-white shadow-soft transition hover:bg-[#1f8f4e] active:scale-95"
                >
                  <MessageCircle className="size-5" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Drawer for Variant Selection */}
        <DrawerShell title={`Select Option: ${title}`} direction="bottom">
          <div className="overflow-y-auto p-5 pb-7 max-h-[80vh]">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-rose-700">
                  Customize Service
                </p>
                <h2 className="!text-xl font-serif text-plum-950 mt-0.5">{title}</h2>
              </div>
              <Drawer.Close asChild>
                <button
                  type="button"
                  aria-label="Close"
                  className="grid size-10 place-items-center rounded-full border border-line text-ink-soft hover:bg-blush-50"
                >
                  <X className="size-4" />
                </button>
              </Drawer.Close>
            </div>
            {optionsNode}
            <div className="mt-4 space-y-1.5 rounded-2xl border border-blush-200/60 bg-blush-50/80 p-3 text-xs text-plum-900">
              <p className="flex items-center gap-2 font-medium text-emerald-800">
                <ShieldCheck className="size-4 shrink-0 text-emerald-600" />
                100% Female Verified Artist · Clean &amp; Safe Setup
              </p>
              <p className="flex items-center gap-2 font-medium text-plum-900">
                <Wallet className="size-4 shrink-0 text-emerald-600" />
                10% Advance · 90% After Service · 100% Refund Guarantee
              </p>
            </div>
            <Link
              href={bookHref}
              onClick={() => setOpen(false)}
              className={cn(buttonStyles({ variant: "shimmer", size: "lg" }), "mt-5 w-full")}
            >
              Continue to Booking ({finalPriceStr})
            </Link>
          </div>
        </DrawerShell>
      </Drawer.Root>
    </>
  );
}
