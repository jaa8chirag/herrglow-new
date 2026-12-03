"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Minus,
  CheckCircle2,
  Clock,
  Gift,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { buttonStyles, cn } from "@herrglow/ui";
import { BookingForm } from "@/components/BookingForm";
import { PaginatedGrid } from "@/components/PaginatedGrid";

export interface ComboItem {
  id: string;
  slug: string;
  title: string;
  /** category slug (drives the filter tabs) */
  category: string;
  categoryLabel: string;
  price: number;
  duration: string;
  isAddon?: boolean;
}

const MAX_QTY = 10;
const MINIMUM_ORDER_VALUE = 499;
const BUNDLE_DISCOUNT_THRESHOLD = 999;
const BUNDLE_DISCOUNT_PERCENT = 0.1; // 10% off for carts >= 999

function QtyStepper({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (delta: number) => void;
  label: string;
}) {
  const btn =
    "grid size-7 place-items-center rounded-full border border-plum-700/30 bg-white text-plum-900 transition hover:bg-plum-900 hover:text-white disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-plum-900";
  return (
    <span
      className="inline-flex items-center gap-1.5"
      onClick={(e) => e.stopPropagation()}
      role="group"
      aria-label={`Quantity for ${label}`}
    >
      <button
        type="button"
        className={btn}
        onClick={() => onChange(-1)}
        aria-label="Decrease quantity"
      >
        <Minus className="size-3.5" />
      </button>
      <span className="min-w-5 text-center text-sm font-bold text-plum-950" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(1)}
        disabled={value >= MAX_QTY}
        aria-label="Increase quantity"
      >
        <Plus className="size-3.5" />
      </button>
    </span>
  );
}

export function CustomComboBuilder({
  cities = [],
  catalog,
}: {
  cities?: { slug: string; name: string }[];
  /** every active service (variants as separate rows), loaded on the server */
  catalog: ComboItem[];
}) {
  // id -> quantity (a service is "selected" when it has a quantity)
  const [qty, setQty] = useState<Record<string, number>>({});
  const selectedIds = useMemo(() => Object.keys(qty), [qty]);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showBookingForm, setShowBookingForm] = useState(false);

  const selectedItems = useMemo(
    () => catalog.filter((s) => selectedIds.includes(s.id)),
    [catalog, selectedIds]
  );

  const subtotal = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.price * (qty[item.id] ?? 1), 0),
    [selectedItems, qty]
  );

  const discount = useMemo(() => {
    if (subtotal >= BUNDLE_DISCOUNT_THRESHOLD) {
      return Math.round(subtotal * BUNDLE_DISCOUNT_PERCENT);
    }
    return 0;
  }, [subtotal]);

  const finalAmount = Math.max(0, subtotal - discount);
  const isThresholdMet = subtotal >= MINIMUM_ORDER_VALUE;
  const remainingForThreshold = Math.max(0, MINIMUM_ORDER_VALUE - subtotal);
  const progressPercent = Math.min(100, Math.round((subtotal / MINIMUM_ORDER_VALUE) * 100));

  const toggleItem = (id: string) => {
    setQty((prev) => {
      if (id in prev) {
        const { [id]: _removed, ...rest } = prev;
        void _removed;
        return rest;
      }
      return { ...prev, [id]: 1 };
    });
  };
  /** change quantity; going below 1 removes the service */
  const changeQty = (id: string, delta: number) => {
    setQty((prev) => {
      const next = (prev[id] ?? 0) + delta;
      if (next < 1) {
        const { [id]: _removed, ...rest } = prev;
        void _removed;
        return rest;
      }
      return { ...prev, [id]: Math.min(MAX_QTY, next) };
    });
  };

  const filteredServices = useMemo(() => {
    const terms = searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return (
      catalog
        .filter((s) => {
          if (activeCategory !== "all" && s.category !== activeCategory) return false;
          if (terms.length > 0) {
            const haystack = `${s.title} ${s.categoryLabel} ${s.slug}`.toLowerCase();
            if (!terms.every((t) => haystack.includes(t))) return false;
          }
          return true;
        })
        // cheapest first
        .sort((a, b) => a.price - b.price || a.title.localeCompare(b.title))
    );
  }, [catalog, activeCategory, searchQuery]);

  const categoryTabs = useMemo(() => {
    const m = new Map<string, { label: string; n: number }>();
    for (const s of catalog) {
      const cur = m.get(s.category);
      m.set(s.category, { label: s.categoryLabel, n: (cur?.n ?? 0) + 1 });
    }
    return [
      { id: "all", label: `All Services (${catalog.length})` },
      ...[...m.entries()].map(([id, v]) => ({ id, label: `${v.label} (${v.n})` })),
    ];
  }, [catalog]);

  const customComboTitle = useMemo(() => {
    if (!selectedItems.length) return "Custom Salon Combo";
    if (selectedItems.length === 1) return `Custom Combo: ${selectedItems[0]?.title}`;
    return `Custom Combo (${selectedItems.length} Services: ${selectedItems.map((s) => s.title).join(", ")})`;
  }, [selectedItems]);

  const handleProceedToBook = () => {
    setShowBookingForm(true);
    const formEl = document.getElementById("custom-combo-book");
    formEl?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-6">
      <h1 className="sr-only">Make Your Own Custom Combo</h1>

      {/* ───────── 2-Column Interactive Layout ───────── */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.3fr_0.9fr] items-start">
        {/* Left Column: Category Filter & Services Grid */}
        <div className="min-w-0 space-y-6">
          {/* Bestseller Monthly Package Shortcut Banner */}
          <div className="rounded-2xl border border-gold-400/60 bg-gradient-to-r from-plum-950 via-plum-900 to-plum-950 p-4 text-ivory shadow-soft flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1 rounded-md bg-gold-400/20 border border-gold-400/40 px-2 py-0.5 text-[10px] font-bold text-gold-300">
                <Sparkles className="size-3 text-gold-400" /> Bestseller Pre-Built Combo
              </span>
              <h4 className="font-serif text-sm font-bold text-white">
                Monthly Grooming Essentials Package @ ₹999
              </h4>
              <p className="text-[11px] text-blush-100/80 leading-snug">
                Full Arms + Full Legs + Underarms Waxing, Eyebrow &amp; Upper Lip Threading + Fruit
                Glow Cleanup.
              </p>
            </div>
            <Link
              href="/services/salon-at-home"
              className={cn(
                buttonStyles({ variant: "shimmer", size: "sm" }),
                "shrink-0 text-xs font-bold w-full sm:w-auto"
              )}
            >
              View Salon Services →
            </Link>
          </div>

          {/* Search Services Input */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-rose-600" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search all ${catalog.length} services (e.g. Premium Wax, Facial, Bridal, Mani-Pedi)…`}
              aria-label="Search combo services"
              className="min-h-11 w-full rounded-full border border-line bg-white pl-11 pr-10 text-sm text-plum-950 placeholder:text-ink-soft/75 shadow-2xs focus:border-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-600/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 grid size-7 place-items-center rounded-full text-ink-soft hover:bg-blush-100 hover:text-plum-900 transition"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible">
            {categoryTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={cn(
                  "shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer",
                  activeCategory === tab.id
                    ? "bg-plum-900 text-white shadow-soft"
                    : "border border-line bg-white text-plum-900 hover:bg-blush-50"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Services Grid */}
          {filteredServices.length > 0 ? (
            <PaginatedGrid
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              resetKey={`${activeCategory}|${searchQuery}`}
            >
              {filteredServices.map((svc) => {
                const isSelected = selectedIds.includes(svc.id);
                return (
                  <div
                    key={svc.id}
                    onClick={() => toggleItem(svc.id)}
                    className={cn(
                      "group relative flex flex-col justify-between rounded-2xl border p-4 transition cursor-pointer select-none",
                      isSelected
                        ? "border-plum-800 bg-blush-50/90 shadow-soft ring-2 ring-plum-700/20"
                        : "border-line bg-white hover:border-plum-300 hover:bg-blush-50/40"
                    )}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-rose-700">
                          {svc.categoryLabel}
                        </span>
                        {svc.isAddon && (
                          <span className="rounded-full bg-amber-100 text-amber-900 px-2 py-0.5 text-[9px] font-bold">
                            Add-on Item
                          </span>
                        )}
                      </div>
                      <h4 className="mt-1 break-words font-serif text-sm font-bold text-plum-950 group-hover:text-rose-800 transition">
                        {svc.title}
                      </h4>
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-ink-soft">
                        <Clock className="size-3" />
                        <span>{svc.duration}</span>
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-line/60 pt-3">
                      <span className="font-bold text-base text-plum-950">
                        ₹{svc.price.toLocaleString("en-IN")}
                      </span>

                      {isSelected ? (
                        <QtyStepper
                          value={qty[svc.id] ?? 1}
                          onChange={(d) => changeQty(svc.id, d)}
                          label={svc.title}
                        />
                      ) : (
                        <button
                          type="button"
                          aria-label={`Add ${svc.title}`}
                          className="inline-flex items-center gap-1 rounded-full border border-plum-700/30 bg-white px-3 py-1.5 text-xs font-bold text-plum-900 transition group-hover:bg-plum-900 group-hover:text-white"
                        >
                          <Plus className="size-3.5" />
                          <span>Add</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </PaginatedGrid>
          ) : (
            <div className="rounded-2xl border border-line bg-white p-8 text-center space-y-3">
              <p className="font-serif text-base font-bold text-plum-950">
                No combo services matched &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="text-xs text-ink-soft">
                Try another keyword like Waxing, Facial, Threading, Manicure, or Waxing.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("all");
                }}
                className="inline-flex items-center rounded-full border border-line bg-blush-50 px-4 py-2 text-xs font-semibold text-plum-900 hover:bg-blush-100 transition"
              >
                Show all services
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Sticky Live Custom Combo Basket */}
        <div className="min-w-0 lg:sticky lg:top-28 space-y-5">
          <div className="rounded-3xl border-2 border-gold-400/60 bg-white p-5 sm:p-6 shadow-lift space-y-5">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div>
                <h3 className="font-serif text-lg font-bold text-plum-950">Your Custom Basket</h3>
                <p className="text-xs text-ink-soft">
                  {selectedItems.length} service{selectedItems.length === 1 ? "" : "s"} selected
                </p>
              </div>

              {selectedItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => setQty({})}
                  className="text-xs text-rose-700 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="size-3" />
                  <span>Clear All</span>
                </button>
              )}
            </div>

            {/* Minimum Order Value Progress Bar */}
            <div className="rounded-2xl border border-line bg-blush-50/60 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-plum-950">
                  {isThresholdMet ? "🎉 Minimum ₹499 Reached!" : "Minimum Booking Goal: ₹499"}
                </span>
                <span className="font-bold text-plum-900">
                  ₹{subtotal} / ₹{MINIMUM_ORDER_VALUE}
                </span>
              </div>

              {/* Bar track */}
              <div className="h-2.5 w-full rounded-full bg-stone-200 overflow-hidden">
                <div
                  className={cn(
                    "h-full transition-all duration-500 rounded-full",
                    isThresholdMet
                      ? "bg-gradient-to-r from-emerald-500 to-emerald-600"
                      : "bg-gradient-to-r from-rose-500 to-amber-500"
                  )}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {/* Status Notice */}
              {isThresholdMet ? (
                <p className="text-[11px] font-medium text-emerald-800 flex items-center gap-1">
                  <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600" />
                  <span>100% Free Doorstep Travel Unlocked across Delhi NCR!</span>
                </p>
              ) : (
                <p className="text-[11px] font-medium text-rose-800">
                  Add <strong>₹{remainingForThreshold}</strong> more to meet the ₹499 minimum
                  doorstep visit.
                </p>
              )}
            </div>

            {/* 10% Bundle Discount Banner if >= 999 */}
            {subtotal >= BUNDLE_DISCOUNT_THRESHOLD && (
              <div className="rounded-2xl border border-gold-400/80 bg-gradient-to-r from-gold-50 via-white to-gold-50/80 p-3 text-xs text-gold-950 flex items-center gap-2.5">
                <span className="grid size-7 place-items-center rounded-xl bg-gold-400 text-plum-950 shrink-0 font-bold">
                  <Gift className="size-4" />
                </span>
                <div>
                  <p className="font-bold text-plum-950">10% Custom Bundle Discount Applied!</p>
                  <p className="text-[11px] text-ink-soft">
                    You saved ₹{discount.toLocaleString("en-IN")} on this visit.
                  </p>
                </div>
              </div>
            )}

            {/* Selected Items List */}
            {selectedItems.length === 0 ? (
              <div className="py-8 text-center text-xs text-ink-soft space-y-1">
                <Sparkles className="mx-auto size-8 text-gold-400/60" />
                <p className="font-semibold text-plum-950">Your custom combo is empty</p>
                <p>Click &quot;+ Add&quot; on any services on the left to start building.</p>
              </div>
            ) : (
              <div className="max-h-56 overflow-y-auto space-y-2 pr-1 divide-y divide-line/40">
                {selectedItems.map((item) => (
                  <div
                    key={item.id}
                    className="pt-2 flex flex-wrap items-center justify-between text-xs gap-x-2 gap-y-1.5"
                  >
                    <div className="min-w-0 basis-full sm:basis-0 sm:flex-1">
                      <p className="font-medium text-plum-950 break-words">{item.title}</p>
                      <p className="text-[10px] text-ink-soft">{item.duration}</p>
                    </div>
                    <div className="ml-auto flex shrink-0 items-center gap-2">
                      <QtyStepper
                        value={qty[item.id] ?? 1}
                        onChange={(d) => changeQty(item.id, d)}
                        label={item.title}
                      />
                      <span className="w-16 text-right font-bold text-plum-900">
                        ₹{(item.price * (qty[item.id] ?? 1)).toLocaleString("en-IN")}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleItem(item.id)}
                        className="text-stone-400 hover:text-rose-700 p-0.5 cursor-pointer"
                        title="Remove"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Bill Summary */}
            {selectedItems.length > 0 && (
              <div className="border-t border-line pt-3 space-y-1.5 text-xs">
                <div className="flex justify-between text-ink-soft">
                  <span>Selected Services Subtotal</span>
                  <span>₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>10% Combo Savings</span>
                    <span>-₹{discount.toLocaleString("en-IN")}</span>
                  </div>
                )}
                <div className="flex justify-between text-ink-soft">
                  <span>Doorstep Travel &amp; Hygienic Setup</span>
                  <span className="text-emerald-700 font-bold uppercase text-[10px]">FREE</span>
                </div>
                <div className="flex justify-between border-t border-line/80 pt-2 text-sm font-bold text-plum-950">
                  <span>Final Amount</span>
                  <span className="text-lg">₹{finalAmount.toLocaleString("en-IN")}</span>
                </div>
                <p className="text-[11px] text-emerald-800 font-medium pt-1">
                  Only 10% Advance Deposit (₹{Math.round(finalAmount * 0.1).toLocaleString("en-IN")}
                  ) to lock your artist.
                </p>
              </div>
            )}

            {/* Book Now Button */}
            <button
              type="button"
              disabled={!isThresholdMet}
              onClick={handleProceedToBook}
              className={cn(
                buttonStyles({ variant: isThresholdMet ? "shimmer" : "outline", size: "lg" }),
                "w-full font-bold text-sm",
                !isThresholdMet &&
                  "opacity-60 cursor-not-allowed bg-stone-100 border-stone-300 text-stone-500"
              )}
            >
              {isThresholdMet
                ? `Book Custom Combo (₹${finalAmount.toLocaleString("en-IN")}) →`
                : `Add ₹${remainingForThreshold} More to Book`}
            </button>
          </div>

          {/* Pre-built Combos Shortcut Box */}
          <div className="rounded-2xl border border-line bg-blush-50/70 p-4 text-xs text-plum-950 space-y-2">
            <p className="font-bold flex items-center gap-1.5 text-rose-800">
              <Zap className="size-3.5 text-gold-500 fill-gold-500" />
              Prefer a Pre-made Combo?
            </p>
            <p className="text-ink-soft">
              Check out our pre-packaged combos with top rated treatments already bundled:
            </p>
            <div className="flex flex-col gap-1.5 pt-1">
              <Link
                href="/services/salon-at-home"
                className="font-medium text-rose-700 hover:underline flex items-center justify-between"
              >
                <span>Salon at Home &amp; Waxing Services</span>
                <span className="font-bold">Explore →</span>
              </Link>
              <Link
                href="/packages"
                className="font-medium text-rose-700 hover:underline flex items-center justify-between"
              >
                <span>All Pre-Bridal &amp; Pamper Packages</span>
                <span className="font-bold">Explore →</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ───────── Embedded 4-Step Booking Form (when threshold met) ───────── */}
      {showBookingForm && isThresholdMet && (
        <div id="custom-combo-book" className="scroll-mt-24 pt-8 border-t border-line space-y-4">
          <div className="text-center max-w-xl mx-auto">
            <span className="rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold px-3 py-1 uppercase tracking-wide">
              Step 2: Confirm Appointment
            </span>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-plum-950">
              Finalize Your Custom Combo Booking
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-ink-soft">
              Enter your address and preferred time slot. We will assign the nearest verified female
              beautician.
            </p>
          </div>

          <div className="max-w-2xl mx-auto">
            <BookingForm
              cities={cities}
              sourcePath="/custom-combo"
              service={{
                slug: "custom-combo",
                title: customComboTitle,
                variants: [{ name: "Custom Combo", price: finalAmount }],
                addons: selectedItems.map((s) => {
                  const q = qty[s.id] ?? 1;
                  return { name: q > 1 ? `${s.title} ×${q}` : s.title, price: s.price * q };
                }),
              }}
              initialMessage={`Custom Combo Booking: ${selectedItems
                .map((s) => {
                  const q = qty[s.id] ?? 1;
                  return `${s.title}${q > 1 ? ` ×${q}` : ""} (₹${s.price * q})`;
                })
                .join(" + ")}. Final Total: ₹${finalAmount}.`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
