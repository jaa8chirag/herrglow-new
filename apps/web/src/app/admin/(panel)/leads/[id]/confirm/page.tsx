import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  billingCatalog,
  findMatchingBeauticiansForLead,
  getLead,
  getOrBuildBill,
} from "@herrglow/core";
import { AccentPanel } from "@/components/admin/accent";
import { BillEditor } from "@/components/admin/BillEditor";
import { ConfirmAssigner } from "@/components/admin/ConfirmAssigner";
import { requireAdmin } from "@/lib/admin";
import { mapPinUrl } from "@/lib/maps";
import { Calendar, Clock, IndianRupee, MapPin, Phone, Sparkles, UserCheck } from "lucide-react";
import { saveLeadBill } from "../../actions";

export const metadata = { title: "Confirm booking | HerrGlow Admin" };

export default async function ConfirmBookingPage(props: PageProps<"/admin/leads/[id]/confirm">) {
  await requireAdmin("leads");
  const { id } = await props.params;
  const lead = await getLead(id);
  if (!lead) notFound();
  if (lead.status === "BOOKED" || lead.status === "COMPLETED") redirect(`/admin/bookings/${id}`);

  const [matchData, billData, catalog] = await Promise.all([
    findMatchingBeauticiansForLead(id),
    getOrBuildBill(id),
    billingCatalog(),
  ]);

  const data = lead as unknown as {
    services?: { service: { title: string } }[];
    package?: { title: string } | null;
  };
  const title =
    data.package?.title ?? (data.services?.map((s) => s.service.title).join(", ") || "Enquiry");
  const place = lead.address || lead.locationText || "Delhi NCR";
  const hasGps = lead.latitude != null && lead.longitude != null;

  return (
    <div className="space-y-6">
      {/* header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-700 to-plum-900 p-5 text-white shadow-lift sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-10 size-48 rounded-full bg-white/10 blur-2xl" />
        <div className="relative space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <Link
              href={`/admin/leads/${id}`}
              className="rounded-lg bg-white/15 px-2.5 py-1 font-semibold backdrop-blur hover:bg-white/25"
            >
              ← Back to lead
            </Link>
            <span className="font-mono text-sm font-bold">
              Confirm booking · #{lead.bookingRef ?? id.slice(0, 8)}
            </span>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="font-serif !text-2xl font-bold !text-white sm:!text-3xl">
                {lead.name}
              </h1>
              <p className="mt-1 truncate text-sm text-white/85">{title}</p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {[
                { icon: <Phone className="size-3.5" />, text: lead.phone },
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
                { icon: <MapPin className="size-3.5" />, text: place },
              ].map((c, i) => (
                <span
                  key={i}
                  className="inline-flex max-w-[260px] items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 font-medium backdrop-blur"
                >
                  {c.icon}
                  <span className="truncate">{c.text}</span>
                </span>
              ))}
              {hasGps && (
                <a
                  href={mapPinUrl(lead.latitude, lead.longitude)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/40 px-3 py-1.5 font-medium hover:bg-emerald-500/60"
                >
                  <MapPin className="size-3.5" /> Live location
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      <ol className="grid gap-3 sm:grid-cols-3">
        {[
          ["1", "Check services & price"],
          ["2", "Add discount and advance received"],
          ["3", "Pick the nearest beautician to confirm"],
        ].map(([n, t]) => (
          <li
            key={n}
            className="flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-xs"
          >
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-emerald-600 text-xs font-bold text-white">
              {n}
            </span>
            <span className="text-sm font-medium text-plum-950">{t}</span>
          </li>
        ))}
      </ol>

      <AccentPanel
        title="1 · Services, price & payment"
        tone="gold"
        icon={<IndianRupee className="size-4" />}
      >
        {billData ? (
          <BillEditor
            key={`${id}-${billData.saved}`}
            leadId={id}
            initial={billData.bill}
            saved={billData.saved}
            catalog={catalog}
            invoiceHref={`/admin/invoice/${id}`}
            action={saveLeadBill}
          />
        ) : (
          <p className="text-xs text-ink-soft">Could not load the bill.</p>
        )}
        <p className="mt-3 rounded-xl bg-gold-50 px-3 py-2 text-xs text-plum-950">
          <span className="font-semibold">Save the bill first</span>, then choose a beautician
          below. Edit the services, rate, quantity, discount and advance money received here.
        </p>
      </AccentPanel>

      <AccentPanel
        title="2 · Choose beautician (nearest first) to confirm"
        tone="plum"
        icon={<UserCheck className="size-4" />}
      >
        {matchData ? (
          <ConfirmAssigner
            leadId={id}
            leadName={lead.name}
            leadLocation={place}
            serviceTitle={title}
            matches={matchData.matches}
            currentAssignedId={lead.proId}
          />
        ) : (
          <p className="text-xs text-ink-soft">Could not load beautician match data.</p>
        )}
        <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-soft">
          <Sparkles className="size-3.5 text-emerald-600" />
          Choosing a beautician confirms the booking. It then moves to Bookings, where you can edit
          everything later.
        </p>
      </AccentPanel>
    </div>
  );
}
