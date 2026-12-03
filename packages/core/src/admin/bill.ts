import { generateBookingRef } from "../site/leads";
import { prisma } from "@herrglow/db";
import type { Prisma } from "@herrglow/db";

/* ───────── Bill / invoice (stored in Lead.meta.bill, no schema change) ───────── */

import { ADVANCE_PERCENT, billTotals, type Bill, type BillItem } from "./bill-math";
export { ADVANCE_PERCENT, billTotals };
export type { Bill, BillItem };

const num = (v: unknown) => (v == null ? 0 : Number(v) || 0);

function readBill(meta: unknown): Bill | null {
  const b = (meta as { bill?: Bill } | null)?.bill;
  return b && Array.isArray(b.items) ? b : null;
}

export function sanitizeBill(raw: Bill): Bill {
  const items = (raw.items ?? [])
    .map((i) => ({
      name: String(i.name ?? "")
        .trim()
        .slice(0, 140),
      detail: i.detail ? String(i.detail).trim().slice(0, 200) : undefined,
      qty: Math.min(99, Math.max(1, Math.round(num(i.qty)) || 1)),
      rate: Math.min(1_000_000, Math.max(0, Math.round(num(i.rate)))),
      serviceId: i.serviceId || undefined,
    }))
    .filter((i) => i.name)
    .slice(0, 40);
  return {
    invoiceNo: raw.invoiceNo,
    issuedAt: raw.issuedAt,
    items,
    discount: Math.max(0, Math.round(num(raw.discount))),
    advancePaid: Math.max(0, Math.round(num(raw.advancePaid))),
    note: raw.note ? String(raw.note).trim().slice(0, 500) : undefined,
  };
}

/** Bill saved on the lead, or one built from what the customer asked for (service, variant, add-ons, package). */
export async function getOrBuildBill(
  leadId: string
): Promise<{ bill: Bill; saved: boolean } | null> {
  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
    include: {
      services: { include: { service: { include: { variants: true, addons: true } } } },
      package: true,
    },
  });
  if (!lead) return null;
  const saved = readBill(lead.meta);
  if (saved) return { bill: saved, saved: true };

  const meta = (lead.meta ?? {}) as { variant?: string; addons?: string[] };
  const items: BillItem[] = [];
  const guests = lead.guestCount && lead.guestCount > 1 ? lead.guestCount : 1;

  if (lead.package) {
    items.push({
      name: lead.package.title,
      qty: 1,
      rate: num(lead.package.offerPrice ?? lead.package.price),
    });
  }
  for (const ls of lead.services) {
    const svc = ls.service;
    const variant = meta.variant
      ? svc.variants.find((v) => v.name.toLowerCase() === meta.variant!.toLowerCase())
      : undefined;
    items.push({
      name: svc.title,
      detail: variant?.name,
      qty: guests,
      rate: num(variant?.offerPrice ?? variant?.price ?? svc.offerPrice ?? svc.price),
      serviceId: svc.id,
    });
    for (const an of meta.addons ?? []) {
      const addon = svc.addons.find((a) => a.name.toLowerCase() === an.toLowerCase());
      if (addon) items.push({ name: addon.name, detail: "Add-on", qty: 1, rate: num(addon.price) });
    }
  }
  if (items.length === 0 && num(lead.finalAmount ?? lead.amount) > 0) {
    items.push({
      name: "Beauty service (as quoted)",
      qty: 1,
      rate: num(lead.finalAmount ?? lead.amount),
    });
  }
  const ref = (lead.bookingRef ?? lead.id.slice(-6)).replace(/^HG-/, "");
  return {
    saved: false,
    bill: {
      invoiceNo: `INV-${ref}`,
      issuedAt: new Date().toISOString(),
      items,
      discount: 0,
      advancePaid: 0,
    },
  };
}

/** Save the bill and keep Lead.amount / discount / finalAmount and the linked services in sync. */
export async function saveBill(leadId: string, raw: Bill) {
  const bill = sanitizeBill(raw);
  const t = billTotals(bill);
  const lead = await prisma.lead.findUnique({ where: { id: leadId }, select: { meta: true } });
  if (!lead) throw new Error("Lead not found");
  const serviceIds = [...new Set(bill.items.map((i) => i.serviceId).filter(Boolean))] as string[];
  const meta = { ...((lead.meta as object) ?? {}), bill } as unknown as Prisma.InputJsonValue;
  await prisma.$transaction([
    prisma.lead.update({
      where: { id: leadId },
      data: {
        meta,
        amount: t.subtotal || null,
        discount: t.discount || null,
        finalAmount: t.total || null,
        paymentStatus:
          t.total > 0 && t.advancePaid >= t.total
            ? "paid"
            : t.advancePaid > 0
              ? "advance_paid"
              : "pending",
      },
    }),
    prisma.leadService.deleteMany({ where: { leadId, serviceId: { notIn: serviceIds } } }),
    ...serviceIds.map((serviceId) =>
      prisma.leadService.upsert({
        where: { leadId_serviceId: { leadId, serviceId } },
        update: {},
        create: { leadId, serviceId },
      })
    ),
  ]);
  return bill;
}

/** Assign a beautician and confirm the booking: status BOOKED + a saved bill with real prices. */
export async function bookLead(leadId: string, proId: string) {
  const built = await getOrBuildBill(leadId);
  if (!built) throw new Error("Lead not found");
  await saveBill(leadId, built.bill);
  return prisma.lead.update({ where: { id: leadId }, data: { proId, status: "BOOKED" } });
}

/** Confirm a lead as a booking (saves the bill, status BOOKED) without choosing a beautician yet. */
export async function confirmBooking(leadId: string) {
  const built = await getOrBuildBill(leadId);
  if (!built) throw new Error("Lead not found");
  await saveBill(leadId, built.bill);
  return prisma.lead.update({ where: { id: leadId }, data: { status: "BOOKED" } });
}

export interface LeadDetailsInput {
  name: string;
  phone: string;
  email?: string | null;
  address?: string | null;
  eventDate?: string | null;
  timeSlot?: string | null;
  guestCount?: number | null;
  venue?: string | null;
  message?: string | null;
}

export async function updateLeadDetails(id: string, d: LeadDetailsInput) {
  const phone = d.phone.replace(/\D/g, "").slice(-10);
  if (!/^[6-9]\d{9}$/.test(phone)) throw new Error("Enter a valid 10-digit mobile number");
  const name = d.name.trim();
  if (name.length < 2) throw new Error("Enter the customer name");
  const date = d.eventDate ? new Date(d.eventDate) : null;
  if (date && Number.isNaN(date.getTime())) throw new Error("Invalid date");
  return prisma.lead.update({
    where: { id },
    data: {
      name: name.slice(0, 80),
      phone,
      email: d.email?.trim() || null,
      address: d.address?.trim().slice(0, 300) || null,
      locationText: d.address?.trim().slice(0, 300) || undefined,
      eventDate: date,
      timeSlot: d.timeSlot?.trim().slice(0, 60) || null,
      guestCount: d.guestCount && d.guestCount > 0 ? Math.min(20, d.guestCount) : null,
      venue: d.venue?.trim().slice(0, 120) || null,
      message: d.message?.trim().slice(0, 1000) || null,
    },
  });
}

export async function deleteLead(id: string) {
  await prisma.lead.delete({ where: { id } });
}

/** Light catalogue for the bill builder's "add service" picker. */
export async function billingCatalog() {
  const rows = await prisma.service.findMany({
    where: { status: "ACTIVE", mergedIntoId: null },
    orderBy: [{ category: { sort: "asc" } }, { title: "asc" }],
    select: {
      id: true,
      title: true,
      price: true,
      offerPrice: true,
      category: { select: { name: true } },
      variants: {
        orderBy: { sortOrder: "asc" },
        select: { name: true, price: true, offerPrice: true },
      },
      addons: { orderBy: { sortOrder: "asc" }, select: { name: true, price: true } },
    },
  });
  return rows.map((s) => ({
    id: s.id,
    title: s.title,
    category: s.category.name,
    rate: num(s.offerPrice ?? s.price),
    variants: s.variants.map((v) => ({ name: v.name, rate: num(v.offerPrice ?? v.price) })),
    addons: s.addons.map((a) => ({ name: a.name, rate: num(a.price) })),
  }));
}

export interface ManualLeadInput {
  name: string;
  phone: string;
  email?: string | null;
  address?: string | null;
  eventDate?: string | null;
  timeSlot?: string | null;
  guestCount?: number | null;
  message?: string | null;
  /** phone | whatsapp | walk-in | other */
  source: string;
  serviceId?: string | null;
}

/** A lead entered by the team (e.g. a customer who booked over a phone call). */
export async function createManualLead(d: ManualLeadInput) {
  const phone = d.phone.replace(/\D/g, "").slice(-10);
  if (!/^[6-9]\d{9}$/.test(phone)) throw new Error("Enter a valid 10-digit mobile number");
  const name = d.name.trim();
  if (name.length < 2) throw new Error("Enter the customer name");
  const date = d.eventDate ? new Date(d.eventDate) : null;
  if (date && Number.isNaN(date.getTime())) throw new Error("Invalid date");

  const service = d.serviceId
    ? await prisma.service.findUnique({
        where: { id: d.serviceId },
        select: { id: true, price: true, offerPrice: true },
      })
    : null;
  const guests = d.guestCount && d.guestCount > 0 ? d.guestCount : 1;
  const unit = service ? Number(service.offerPrice ?? service.price ?? 0) : 0;

  const customer = await prisma.customer.upsert({
    where: { phone },
    update: { name, email: d.email?.trim() || undefined },
    create: { phone, name, email: d.email?.trim() || null },
  });
  return prisma.lead.create({
    data: {
      bookingRef: await generateBookingRef(),
      customerId: customer.id,
      name: name.slice(0, 80),
      phone,
      email: d.email?.trim() || null,
      address: d.address?.trim().slice(0, 300) || null,
      locationText: d.address?.trim().slice(0, 300) || null,
      eventDate: date,
      timeSlot: d.timeSlot?.trim().slice(0, 60) || null,
      guestCount: guests,
      message: d.message?.trim().slice(0, 1000) || null,
      source: d.source,
      status: "NEW",
      paymentStatus: "pending",
      amount: unit > 0 ? unit * guests : null,
      finalAmount: unit > 0 ? unit * guests : null,
      ...(service ? { services: { create: [{ serviceId: service.id }] } } : {}),
    },
  });
}
