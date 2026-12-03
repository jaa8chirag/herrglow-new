import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  OUT_OF_AREA,
  PIPELINE,
  STATUS_LABEL,
  billingCatalog,
  findMatchingBeauticiansForLead,
  getLead,
  getOrBuildBill,
} from "@herrglow/core";
import { mapDirectionsUrl, mapPinUrl, mapSearchUrl } from "@/lib/maps";
import { AccentPanel, themeOf } from "@/components/admin/accent";
import { cn } from "@herrglow/ui";
import { Field, Pill, SubmitButton, inputCls } from "@/components/admin/ui";
import { ProAssigner } from "@/components/admin/ProAssigner";
import { requireAdmin } from "@/lib/admin";
import { whatsappLink, telLink } from "@/lib/whatsapp";
import {
  Calendar,
  Clock,
  ExternalLink,
  IndianRupee,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
} from "lucide-react";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { TimePicker } from "@/components/TimePicker";
import { BillEditor } from "@/components/admin/BillEditor";
import { removeLead, saveLead, saveLeadBill, saveLeadDetails } from "../actions";

const tone = (s: string) =>
  s === "NEW"
    ? "info"
    : s === "BOOKED" || s === "COMPLETED"
      ? "good"
      : s === "LOST"
        ? "bad"
        : "warn";

/** stored "5:30 PM" -> "17:30" for <input type="time"> */
function toTime24(v?: string | null) {
  const m = v ? /(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(v) : null;
  if (!m) return "";
  let h = Number(m[1]) % 12;
  if (m[3]!.toUpperCase() === "PM") h += 12;
  return `${String(h).padStart(2, "0")}:${m[2]}`;
}

export async function LeadDetailScreen({
  params,
  kind,
}: {
  params: Promise<{ id: string }>;
  kind: "leads" | "bookings";
}) {
  await requireAdmin("leads");
  const { id } = await params;

  const lead = await getLead(id);
  if (!lead) notFound();

  // keep each record under its own section (Leads vs Bookings)
  const isBooking = lead.status === "BOOKED" || lead.status === "COMPLETED";
  if (isBooking && kind === "leads") redirect(`/admin/bookings/${id}`);
  if (!isBooking && kind === "bookings") redirect(`/admin/leads/${id}`);

  // beautician matching is only needed once it is a booking
  const [matchData, billData, catalog] = await Promise.all([
    isBooking ? findMatchingBeauticiansForLead(id) : null,
    getOrBuildBill(id),
    billingCatalog(),
  ]);

  const wa = whatsappLink(
    lead.phone,
    `Hi ${lead.name}, this is HerrGlow Salon regarding your booking #${lead.bookingRef ?? ""}.`
  );
  const tel = telLink(lead.phone);
  const meta = (lead.meta ?? {}) as { variant?: string; addons?: string[] };
  const n = (v: unknown) => (v == null ? "" : String(Number(v)));

  const leadData = lead as unknown as {
    services?: { service: { title: string; slug: string } }[];
    package?: { title: string; slug: string } | null;
  };
  const serviceOrPackageTitle =
    leadData.package?.title ??
    (leadData.services?.map((s) => s.service.title).join(", ") || "General Enquiry");

  const hasGps = lead.latitude != null && lead.longitude != null;
  const addressText = lead.address || lead.locationText || "";

  const depositAmount =
    lead.finalAmount || lead.amount
      ? Math.round(Number(lead.finalAmount ?? lead.amount) * 0.1)
      : null;

  return (
    <div className="space-y-6">
      {/* ───────── Hero header ───────── */}
      <div
        className={cn(
          "relative overflow-hidden rounded-3xl bg-gradient-to-br p-5 text-white shadow-lift sm:p-6",
          isBooking
            ? "from-emerald-600 via-teal-700 to-plum-900"
            : "from-rose-600 via-plum-700 to-plum-900"
        )}
      >
        <div className="pointer-events-none absolute -right-10 -top-10 size-48 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-14 left-1/4 size-40 rounded-full bg-gold-300/20 blur-2xl" />
        <div className="relative space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Link
                href={isBooking ? "/admin/bookings" : "/admin/leads"}
                className="rounded-lg bg-white/15 px-2.5 py-1 font-semibold backdrop-blur hover:bg-white/25"
              >
                ← Back to {isBooking ? "bookings" : "leads"}
              </Link>
              <span className="font-mono text-sm font-bold">
                {isBooking ? "Booking" : "Lead"} #{lead.bookingRef ?? lead.id.slice(0, 8)}
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 font-bold ring-1",
                  themeOf(lead.status).chip
                )}
              >
                <span className={cn("size-2 rounded-full", themeOf(lead.status).dot)} />
                {STATUS_LABEL[lead.status]}
              </span>
              <span className="text-white/70">
                Received{" "}
                {lead.createdAt.toLocaleString("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {billData?.saved && (
                <Link
                  href={`/admin/invoice/${lead.id}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-plum-900 shadow-soft transition hover:bg-gold-50"
                >
                  🧾 Invoice
                </Link>
              )}
              {tel && (
                <a
                  href={tel}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold backdrop-blur transition hover:bg-white/25"
                >
                  <Phone className="size-3.5" />
                  Call
                </a>
              )}
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-2 text-xs font-bold text-white shadow-soft transition hover:bg-[#1f8f4e]"
                >
                  <MessageCircle className="size-4" />
                  WhatsApp
                </a>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="font-serif !text-2xl font-bold !text-white sm:!text-3xl">
                {lead.name}
              </h1>
              <p className="mt-1 truncate text-sm text-white/85">{serviceOrPackageTitle}</p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {[
                {
                  icon: <Phone className="size-3.5" />,
                  text: lead.phone,
                },
                {
                  icon: <Calendar className="size-3.5" />,
                  text: lead.eventDate
                    ? lead.eventDate.toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "Date not set",
                },
                { icon: <Clock className="size-3.5" />, text: lead.timeSlot || "Time flexible" },
                {
                  icon: <MapPin className="size-3.5" />,
                  text: lead.address || lead.locationText || "Delhi NCR",
                },
                ...(hasGps
                  ? [
                      {
                        icon: <MapPin className="size-3.5 text-emerald-200" />,
                        text: "Live location shared",
                        href: mapPinUrl(lead.latitude, lead.longitude),
                      },
                    ]
                  : []),
              ].map((c, i) => {
                const cls =
                  "inline-flex max-w-[260px] items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 font-medium backdrop-blur";
                const inner = (
                  <>
                    {c.icon}
                    <span className="truncate">{c.text}</span>
                  </>
                );
                return "href" in c && c.href ? (
                  <a
                    key={i}
                    href={c.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(cls, "bg-emerald-500/40 hover:bg-emerald-500/60")}
                  >
                    {inner}
                  </a>
                ) : (
                  <span key={i} className={cls}>
                    {inner}
                  </span>
                );
              })}
              {(lead.finalAmount ?? lead.amount) != null && (
                <span className="inline-flex items-center gap-1 rounded-full bg-gold-300 px-3.5 py-1.5 font-bold text-plum-950">
                  <IndianRupee className="size-3.5" />
                  {Number(lead.finalAmount ?? lead.amount).toLocaleString("en-IN")}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ───────── Main 2-Column Responsive Layout ───────── */}
      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] items-start">
        {/* Left Column: Smart Pro Recommender & Assigner (Hero Focus) */}
        <div className="space-y-6">
          {isBooking && (
            <div id="assign" className="scroll-mt-24">
              <AccentPanel
                title="Beautician Assignment & Nearest Matching"
                tone="plum"
                icon={<UserCheck className="size-4" />}
              >
                {matchData ? (
                  <ProAssigner
                    leadId={lead.id}
                    leadName={lead.name}
                    leadLocation={lead.address || lead.locationText || "Delhi NCR"}
                    serviceTitle={serviceOrPackageTitle}
                    matches={matchData.matches}
                    currentAssignedId={lead.proId}
                  />
                ) : (
                  <p className="text-xs text-ink-soft">Could not load beautician match data.</p>
                )}
              </AccentPanel>
            </div>
          )}

          {/* Services & Bill  */}
          <AccentPanel
            title={isBooking ? "Services & Bill" : "Requested Services & Estimate"}
            tone="gold"
            icon={<IndianRupee className="size-4" />}
          >
            {!isBooking && (lead.finalAmount ?? lead.amount) != null && (
              <p className="mb-3 rounded-xl bg-gold-50 px-3 py-2 text-xs text-plum-950">
                <span className="font-semibold">Website estimate shown to the customer:</span> ₹
                {Number(lead.finalAmount ?? lead.amount).toLocaleString("en-IN")}
                {meta.variant ? ` (${meta.variant})` : ""}. Edit the services and prices below if
                the final amount changes.
              </p>
            )}
            {billData ? (
              <BillEditor
                key={`${lead.id}-${billData.saved}`}
                leadId={lead.id}
                initial={billData.bill}
                saved={billData.saved}
                catalog={catalog}
                invoiceHref={`/admin/invoice/${lead.id}`}
                action={saveLeadBill}
              />
            ) : (
              <p className="text-xs text-ink-soft">Could not load the bill.</p>
            )}
            {!billData?.saved && (
              <p className="mt-3 text-[11px] text-ink-soft">
                Prefilled from what the customer chose, with current catalogue prices. Confirming
                the booking saves this bill automatically.
              </p>
            )}
          </AccentPanel>

          {/* Customer & Appointment: view + edit */}
          <AccentPanel
            title="Customer & Appointment Details"
            tone="rose"
            icon={<Calendar className="size-4" />}
          >
            <div className="mb-4 grid gap-1 rounded-xl bg-ivory-deep/60 p-3 text-xs text-ink-soft">
              <p>
                <span className="font-semibold text-plum-900">Requested:</span>{" "}
                {serviceOrPackageTitle}
                {meta.variant ? ` · ${meta.variant}` : ""}
                {meta.addons && meta.addons.length > 0
                  ? ` · Add-ons: ${meta.addons.join(", ")}`
                  : ""}
              </p>
              <p>
                <span className="font-semibold text-plum-900">Source:</span> {lead.source}
                {lead.sourceUrl ? ` (${lead.sourceUrl})` : ""}
              </p>
              {lead.latitude && lead.longitude && (
                <p className="inline-flex items-center gap-1 text-emerald-900">
                  <MapPin className="size-3" /> GPS pin: {Number(lead.latitude).toFixed(4)},{" "}
                  {Number(lead.longitude).toFixed(4)}
                </p>
              )}
              {lead.tags.includes(OUT_OF_AREA) && (
                <Pill tone="bad">Outside Delhi NCR service zone</Pill>
              )}
            </div>
            <form action={saveLeadDetails} className="grid gap-4 sm:grid-cols-2">
              <input type="hidden" name="id" value={lead.id} />
              <Field label="Customer name">
                <input name="name" required defaultValue={lead.name} className={inputCls} />
              </Field>
              <Field label="Mobile number">
                <input
                  name="phone"
                  required
                  inputMode="numeric"
                  defaultValue={lead.phone}
                  className={inputCls + " font-mono"}
                />
              </Field>
              <Field label="Email">
                <input
                  name="email"
                  type="email"
                  defaultValue={lead.email ?? ""}
                  className={inputCls}
                />
              </Field>
              <Field label="Guests / persons">
                <input
                  name="guestCount"
                  type="number"
                  min={1}
                  max={20}
                  defaultValue={lead.guestCount ?? ""}
                  className={inputCls}
                />
              </Field>
              <Field label="Appointment date">
                <input
                  name="eventDate"
                  type="date"
                  defaultValue={lead.eventDate ? lead.eventDate.toISOString().slice(0, 10) : ""}
                  className={inputCls}
                />
              </Field>
              <Field label="Preferred time" hint="Exact time the customer wants">
                <TimePicker name="timeSlot" value={toTime24(lead.timeSlot)} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Service address">
                  <textarea
                    name="address"
                    rows={2}
                    defaultValue={lead.address ?? lead.locationText ?? ""}
                    className={inputCls}
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Venue (optional)">
                  <input name="venue" defaultValue={lead.venue ?? ""} className={inputCls} />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Customer note">
                  <textarea
                    name="message"
                    rows={3}
                    defaultValue={lead.message ?? ""}
                    className={inputCls}
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <SubmitButton className="w-full sm:w-auto">Save details</SubmitButton>
              </div>
            </form>
          </AccentPanel>
        </div>

        {/* Right Column: Fast Pricing, Deposit & Staff Management */}
        <div className="space-y-6">
          <AccentPanel
            title="Customer Live Location"
            tone="sky"
            icon={<MapPin className="size-4" />}
          >
            {hasGps ? (
              <div className="space-y-3">
                <p className="rounded-xl bg-sky-50 px-3 py-2 font-mono text-xs text-sky-900 ring-1 ring-sky-200">
                  {Number(lead.latitude).toFixed(6)}, {Number(lead.longitude).toFixed(6)}
                </p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={mapPinUrl(lead.latitude, lead.longitude)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white shadow-soft hover:bg-sky-700"
                  >
                    <MapPin className="size-4" /> Open in Google Maps
                  </a>
                  <a
                    href={mapDirectionsUrl(lead.latitude, lead.longitude)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300 bg-white px-4 py-2 text-xs font-bold text-sky-800 hover:bg-sky-50"
                  >
                    <ExternalLink className="size-4" /> Get directions
                  </a>
                </div>
                <p className="text-[11px] text-ink-soft">
                  Shared by the customer from their phone while booking.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-ink-soft">
                  The customer did not share a live location with this request.
                </p>
                {addressText && (
                  <a
                    href={mapSearchUrl(addressText)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300 bg-white px-4 py-2 text-xs font-bold text-sky-800 hover:bg-sky-50"
                  >
                    <MapPin className="size-4" /> Search the address on Maps
                  </a>
                )}
              </div>
            )}
          </AccentPanel>

          {!isBooking && (
            <div id="confirm" className="scroll-mt-24">
              <AccentPanel
                title="Confirm as Booking"
                tone="emerald"
                icon={<Sparkles className="size-4" />}
              >
                <p className="mb-3 text-xs text-ink-soft">
                  Contact the customer, confirm the details with them, then confirm. The lead moves
                  to Bookings, where the services, bill and beautician are set.
                </p>
                <Link
                  href={`/admin/leads/${lead.id}/confirm`}
                  className="inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-bold text-white shadow-soft hover:bg-emerald-700 sm:w-auto"
                >
                  Confirm Booking →
                </Link>
              </AccentPanel>
            </div>
          )}

          {/* Deposit & Payment Card (bookings only) */}
          {isBooking && (
            <AccentPanel
              title="Payment & 10% Advance Deposit"
              tone="gold"
              icon={<IndianRupee className="size-4" />}
            >
              <div className="rounded-xl border border-gold-300/80 bg-gradient-to-br from-gold-50/60 via-white to-blush-50/40 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-rose-800 uppercase tracking-wide">
                    Advance Security Protocol
                  </span>
                  <span className="rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-bold px-2 py-0.5">
                    10% Required
                  </span>
                </div>
                <p className="text-xs text-plum-950 leading-relaxed">
                  HerrGlow collects 10% in advance to eliminate last-minute fake cancellations and
                  compensate beauticians for travel time.
                </p>
                {depositAmount != null && (
                  <div className="flex items-center justify-between pt-2 border-t border-gold-200 text-xs">
                    <span className="text-ink-soft font-medium">Calculated 10% Deposit:</span>
                    <span className="font-bold text-plum-950 text-sm">
                      ₹{depositAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}
              </div>
            </AccentPanel>
          )}

          {/* Quick Edit Form for Status & Pricing */}
          <AccentPanel
            title="Status & Internal Notes"
            tone="sky"
            icon={<Clock className="size-4" />}
          >
            <form action={saveLead} className="grid gap-4">
              <input type="hidden" name="id" value={lead.id} />

              <Field label="Booking Status" hint="Current stage in salon pipeline">
                <select name="status" defaultValue={lead.status} className={inputCls}>
                  {PIPELINE.map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABEL[s]}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Internal Salon Notes" hint="Private notes for salon managers">
                <textarea
                  name="adminNote"
                  rows={4}
                  placeholder="e.g. Client requested organic scrub. Verified advance deposit received on UPI. Dispatched to Sunita."
                  defaultValue={lead.adminNote ?? ""}
                  className={inputCls}
                />
              </Field>

              <div className="pt-2">
                <SubmitButton className="w-full">Save Changes</SubmitButton>
              </div>
            </form>
          </AccentPanel>

          <AccentPanel
            title="Delete"
            tone="red"
            icon={<Trash2 className="size-4" />}
            className="border-red-200"
          >
            <form action={removeLead} className="flex flex-wrap items-center justify-between gap-3">
              <input type="hidden" name="id" value={lead.id} />
              <input
                type="hidden"
                name="back"
                value={isBooking ? "/admin/bookings" : "/admin/leads"}
              />
              <p className="max-w-xs text-xs text-ink-soft">
                Permanently deletes this {isBooking ? "booking" : "lead"} and its bill. This cannot
                be undone.
              </p>
              <DeleteButton />
            </form>
          </AccentPanel>
        </div>
      </div>
    </div>
  );
}
