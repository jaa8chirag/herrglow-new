import Link from "next/link";
import { billingCatalog } from "@herrglow/core";
import { AccentPanel } from "@/components/admin/accent";
import { PhoneCall, UserPlus } from "lucide-react";
import { Field, SubmitButton, inputCls } from "@/components/admin/ui";
import { TimePicker } from "@/components/TimePicker";
import { requireAdmin } from "@/lib/admin";
import { createLeadAction } from "../actions";

export const metadata = { title: "New lead | HerrGlow Admin" };

export default async function NewLeadPage() {
  await requireAdmin("leads");
  const catalog = await billingCatalog();
  const byCategory = new Map<string, typeof catalog>();
  for (const s of catalog) byCategory.set(s.category, [...(byCategory.get(s.category) ?? []), s]);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-600 via-plum-700 to-plum-900 p-5 text-white shadow-lift sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-10 size-44 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-white/15 backdrop-blur">
              <PhoneCall className="size-6" />
            </span>
            <div>
              <h1 className="font-serif !text-2xl font-bold !text-white sm:!text-3xl">New lead</h1>
              <p className="text-sm text-white/80">
                Customer called, messaged or walked in? Note it down here.
              </p>
            </div>
          </div>
          <Link
            href="/admin/leads"
            className="rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold backdrop-blur hover:bg-white/25"
          >
            ← Back to leads
          </Link>
        </div>
      </div>
      <AccentPanel title="Customer details" tone="rose" icon={<UserPlus className="size-4" />}>
        <form action={createLeadAction} className="grid gap-4 sm:grid-cols-2">
          <Field label="Customer name">
            <input name="name" required autoFocus className={inputCls} />
          </Field>
          <Field label="Mobile number">
            <input
              name="phone"
              required
              inputMode="numeric"
              placeholder="10-digit number"
              className={inputCls + " font-mono"}
            />
          </Field>
          <Field label="How did they contact us?">
            <select name="source" defaultValue="phone" className={inputCls}>
              <option value="phone">Phone call</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="walk-in">Walk-in</option>
              <option value="other">Other</option>
            </select>
          </Field>
          <Field label="Email (optional)">
            <input name="email" type="email" className={inputCls} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Service wanted (optional)" hint="You can add or change services later">
              <select name="serviceId" defaultValue="" className={inputCls}>
                <option value="">Not decided yet</option>
                {[...byCategory.entries()].map(([cat, list]) => (
                  <optgroup key={cat} label={cat}>
                    {list.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title} (₹{s.rate.toLocaleString("en-IN")})
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Appointment date">
            <input name="eventDate" type="date" className={inputCls} />
          </Field>
          <Field label="Preferred time">
            <TimePicker name="timeSlot" value="" />
          </Field>
          <Field label="Guests / persons">
            <input name="guestCount" type="number" min={1} max={20} className={inputCls} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Service address">
              <textarea name="address" rows={2} className={inputCls} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Notes from the call">
              <textarea name="message" rows={3} className={inputCls} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <SubmitButton className="w-full sm:w-auto">Create lead</SubmitButton>
          </div>
        </form>
      </AccentPanel>
    </div>
  );
}
