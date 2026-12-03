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
import { PageHeader, Panel } from "@/components/admin/layout";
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

  const [lead, matchData, billData, catalog] = await Promise.all([
    getLead(id),
    findMatchingBeauticiansForLead(id),
    getOrBuildBill(id),
    billingCatalog(),
  ]);

  if (!lead) notFound();

  // keep each record under its own section (Leads vs Bookings)
  const isBooking = lead.status === "BOOKED" || lead.status === "COMPLETED";
  if (isBooking && kind === "leads") redirect(`/admin/bookings/${id}`);
  if (!isBooking && kind === "bookings") redirect(`/admin/leads/${id}`);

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

  const depositAmount =
    lead.finalAmount || lead.amount
      ? Math.round(Number(lead.finalAmount ?? lead.amount) * 0.1)
      : null;

  return (
    <div className="space-y-6">
      {/* ───────── Top Navigation & Header ───────── */}
      <PageHeader
        title={`${isBooking ? "Booking" : "Lead"} #${lead.bookingRef ?? lead.id.slice(0, 8)}`}
        subtitle={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              className="text-rose-700 underline hover:text-rose-800 text-xs font-semibold"
              href={isBooking ? "/admin/bookings" : "/admin/leads"}
            >
              ← Back to {isBooking ? "bookings" : "leads"}
            </Link>
            <span className="text-ink-soft text-xs">·</span>
            <span className="text-ink-soft text-xs">
              Received on{" "}
              {lead.createdAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
            </span>
            <span className="text-ink-soft text-xs">·</span>
            <Pill tone={tone(lead.status)}>{STATUS_LABEL[lead.status]}</Pill>
          </div>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {billData?.saved && (
              <Link
                href={`/admin/invoice/${lead.id}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-xl border border-plum-300 bg-white px-3.5 py-2 text-xs font-bold text-plum-900 shadow-soft hover:bg-blush-50 transition"
              >
                <span>🧾 Invoice</span>
              </Link>
            )}
            {tel && (
              <a
                href={tel}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-semibold text-plum-900 shadow-soft hover:bg-blush-50 transition"
              >
                <Phone className="size-3.5 text-ink-soft" />
                <span>Call Client</span>
              </a>
            )}
            {wa && (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-2 text-xs font-bold text-white shadow-soft hover:bg-[#1f8f4e] transition"
              >
                <MessageCircle className="size-4" />
                <span>WhatsApp Client</span>
              </a>
            )}
          </div>
        }
      />

      {/* ───────── Main 2-Column Responsive Layout ───────── */}
      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] items-start">
        {/* Left Column: Smart Pro Recommender & Assigner (Hero Focus) */}
        <div className="space-y-6">
          <div id="assign" className="scroll-mt-24">
            <Panel title="Beautician Assignment & Nearest Matching">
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
            </Panel>
          </div>

          {/* Services & Bill */}
          <Panel title="Services & Bill">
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
                Prefilled from what the customer chose, with current catalogue prices. Assigning a
                beautician saves this bill automatically.
              </p>
            )}
          </Panel>

          {/* Customer & Appointment: view + edit */}
          <Panel title="Customer & Appointment Details">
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
          </Panel>
        </div>

        {/* Right Column: Fast Pricing, Deposit & Staff Management */}
        <div className="space-y-6">
          {/* Deposit & Payment Card */}
          <Panel title="Payment & 10% Advance Deposit">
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
          </Panel>

          {/* Quick Edit Form for Status & Pricing */}
          <Panel title="Status & Internal Notes">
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
          </Panel>

          <Panel title="Delete" className="border-rose-200">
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
          </Panel>
        </div>
      </div>
    </div>
  );
}
