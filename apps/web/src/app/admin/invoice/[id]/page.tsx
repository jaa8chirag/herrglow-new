import { notFound } from "next/navigation";
import { billTotals, getLead, getOrBuildBill } from "@herrglow/core";
import { PrintButton } from "@/components/admin/PrintButton";
import { requireAdmin } from "@/lib/admin";
import { getSettings } from "@/lib/data";
import { whatsappLink } from "@/lib/whatsapp";

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

export default async function InvoicePage(props: PageProps<"/admin/invoice/[id]">) {
  await requireAdmin("leads");
  const { id } = await props.params;
  const [lead, built, settings] = await Promise.all([
    getLead(id),
    getOrBuildBill(id),
    getSettings(),
  ]);
  if (!lead || !built) notFound();
  const { bill, saved } = built;
  const t = billTotals(bill);
  const date = new Date(bill.issuedAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const share = whatsappLink(
    lead.phone,
    `Hi ${lead.name}, your HerrGlow invoice ${bill.invoiceNo}: total ${inr(t.total)}, advance received ${inr(
      t.advancePaid
    )}, balance ${inr(t.balance)}. Thank you for booking with us!`
  );

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-8 print:p-0">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <p className="text-sm text-ink-soft">
          {saved ? "Invoice" : "Draft invoice (save the bill on the booking page to finalise it)"}
        </p>
        <div className="flex gap-2">
          {share && (
            <a
              href={share}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1f8f4e]"
            >
              Share on WhatsApp
            </a>
          )}
          <PrintButton />
        </div>
      </div>

      <article className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-10 print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
          <div>
            <h1 className="font-serif !text-3xl text-plum-950">HerrGlow</h1>
            <p className="mt-1 text-xs text-ink-soft">Luxury beauty at your doorstep · Delhi NCR</p>
            {settings.contactPhone && (
              <p className="text-xs text-ink-soft">{settings.contactPhone}</p>
            )}
          </div>
          <div className="text-right text-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-rose-700">Invoice</p>
            <p className="font-mono text-lg font-bold text-plum-950">{bill.invoiceNo}</p>
            <p className="text-xs text-ink-soft">Date: {date}</p>
            <p className="text-xs text-ink-soft">
              Booking ref: #{lead.bookingRef ?? lead.id.slice(0, 8)}
            </p>
          </div>
        </header>

        <section className="grid gap-6 border-b border-line py-6 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Billed to</p>
            <p className="mt-1 font-bold text-plum-950">{lead.name}</p>
            <p className="text-ink-soft">{lead.phone}</p>
            {lead.email && <p className="text-ink-soft">{lead.email}</p>}
            <p className="mt-1 text-ink-soft">{lead.address || lead.locationText || ""}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
              Appointment
            </p>
            <p className="mt-1 font-medium text-plum-950">
              {lead.eventDate
                ? lead.eventDate.toLocaleDateString("en-IN", {
                    weekday: "short",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : "Date to be confirmed"}
            </p>
            <p className="text-ink-soft">{lead.timeSlot || "Flexible slot"}</p>
            {lead.pro?.name && (
              <p className="mt-1 text-ink-soft">
                Beautician: <span className="font-medium text-plum-950">{lead.pro.name}</span>
              </p>
            )}
          </div>
        </section>

        <table className="mt-6 w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-[11px] uppercase tracking-wide text-ink-soft">
              <th className="py-2">#</th>
              <th className="py-2">Service</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2 text-right">Rate</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {bill.items.map((it, i) => (
              <tr key={i}>
                <td className="py-3 pr-2 align-top text-ink-soft">{i + 1}</td>
                <td className="py-3 align-top">
                  <p className="font-medium text-plum-950">{it.name}</p>
                  {it.detail && <p className="text-xs text-ink-soft">{it.detail}</p>}
                </td>
                <td className="py-3 text-right align-top">{it.qty}</td>
                <td className="py-3 text-right align-top">{inr(it.rate)}</td>
                <td className="py-3 text-right align-top font-semibold">{inr(it.qty * it.rate)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 flex justify-end">
          <dl className="w-full max-w-xs space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Subtotal</dt>
              <dd>{inr(t.subtotal)}</dd>
            </div>
            {t.discount > 0 && (
              <div className="flex justify-between">
                <dt className="text-ink-soft">Discount</dt>
                <dd>− {inr(t.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-line pt-2 text-base font-bold text-plum-950">
              <dt>Total</dt>
              <dd>{inr(t.total)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Advance received</dt>
              <dd>{inr(t.advancePaid)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-2 font-bold text-rose-800">
              <dt>Balance due</dt>
              <dd>{inr(t.balance)}</dd>
            </div>
          </dl>
        </div>

        {bill.note && (
          <p className="mt-6 rounded-xl bg-ivory-deep/70 p-3 text-xs text-plum-950">{bill.note}</p>
        )}
        <footer className="mt-10 border-t border-line pt-4 text-center text-[11px] text-ink-soft">
          10% advance secures the slot. Balance is payable to the beautician after the service.
          Thank you for choosing HerrGlow.
        </footer>
      </article>
    </div>
  );
}
