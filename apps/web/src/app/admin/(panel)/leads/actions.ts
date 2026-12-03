"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { redirect } from "next/navigation";
import {
  PIPELINE,
  bookLead,
  confirmBooking,
  createManualLead,
  deleteLead,
  saveBill,
  updateLead,
  updateLeadDetails,
  type Bill,
} from "@herrglow/core";
import { log, requireAdmin } from "@/lib/admin";

const num = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? Number(v) : null))
  .refine((n) => n === null || (Number.isFinite(n) && n >= 0), "Invalid amount");
const schema = z.object({
  id: z.string().min(1),
  status: z.enum(PIPELINE as [string, ...string[]]).optional(),
  adminNote: z.string().max(2000).optional(),
  proId: z.string().optional(),
  amount: num,
  discount: num,
  finalAmount: num,
});

/** Full edit from the lead detail page. */
export async function saveLead(fd: FormData) {
  const me = await requireAdmin("leads");
  const d = schema.parse(Object.fromEntries(fd));
  await updateLead(d.id, {
    status: d.status as never,
    adminNote: d.adminNote ?? null,
    proId: d.proId || null,
    // amounts now come from the bill; only touch them if a form still sends them
    ...(fd.has("amount") ? { amount: d.amount } : {}),
    ...(fd.has("discount") ? { discount: d.discount } : {}),
    ...(fd.has("finalAmount") ? { finalAmount: d.finalAmount } : {}),
  });
  await log(me, "lead.update", "Lead", d.id, { status: d.status });
  revalidatePath("/admin/leads");
  revalidatePath("/admin/bookings");
  revalidatePath(`/admin/leads/${d.id}`);
  revalidatePath(`/admin/bookings/${d.id}`);
}

/** One-click move from list/board. */
export async function moveLead(fd: FormData) {
  const me = await requireAdmin("leads");
  const id = String(fd.get("id")),
    status = String(fd.get("status"));
  if (!PIPELINE.includes(status as never)) throw new Error("Bad status");
  await updateLead(id, { status: status as never });
  await log(me, "lead.move", "Lead", id, { status });
  revalidatePath("/admin/leads");
  revalidatePath("/admin/bookings");
  revalidatePath(`/admin/leads/${id}`);
  revalidatePath(`/admin/bookings/${id}`);
  revalidatePath("/admin");
}

/** Turn a lead into a booking (bill saved, no beautician yet), then open it under Bookings. */
export async function confirmBookingAction(fd: FormData) {
  const me = await requireAdmin("leads");
  const id = String(fd.get("id") ?? "");
  if (!id) throw new Error("Missing lead id");
  await confirmBooking(id);
  await log(me, "lead.confirm_booking", "Lead", id, { status: "BOOKED" });
  revalidatePath("/admin/leads");
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
  redirect(`/admin/bookings/${id}`);
}

/** 1-Click assign nearest / recommended beautician to customer booking */
export async function assignNearestPro(leadId: string, proId: string) {
  const me = await requireAdmin("leads");
  if (!leadId || !proId) throw new Error("Missing leadId or proId");
  // assigns the beautician, marks BOOKED and saves a bill with real service names and prices
  const lead = await bookLead(leadId, proId);
  await log(me, "lead.assign_pro", "Lead", leadId, { proId, status: "BOOKED" });
  revalidatePath("/admin/leads");
  revalidatePath("/admin/bookings");
  revalidatePath(`/admin/leads/${leadId}`);
  revalidatePath("/admin");
  return { success: true, id: lead.id, status: lead.status };
}

/** 1-Click unassign pro from lead */
export async function unassignPro(leadId: string) {
  const me = await requireAdmin("leads");
  if (!leadId) throw new Error("Missing leadId");
  const lead = await updateLead(leadId, { proId: null });
  await log(me, "lead.unassign_pro", "Lead", leadId, {});
  revalidatePath("/admin/leads");
  revalidatePath("/admin/bookings");
  revalidatePath(`/admin/leads/${leadId}`);
  revalidatePath("/admin");
  return { success: true, id: lead.id, status: lead.status };
}

function refresh(id: string) {
  for (const p of [
    "/admin/leads",
    "/admin/bookings",
    `/admin/leads/${id}`,
    `/admin/bookings/${id}`,
    "/admin",
  ])
    revalidatePath(p);
}

const detailsSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(10).max(20),
  email: z.string().trim().max(120).optional(),
  address: z.string().trim().max(300).optional(),
  eventDate: z.string().trim().optional(),
  timeSlot: z.string().trim().max(60).optional(),
  guestCount: z.string().trim().optional(),
  venue: z.string().trim().max(120).optional(),
  message: z.string().trim().max(1000).optional(),
});

/** Edit customer + appointment details. */
export async function saveLeadDetails(fd: FormData) {
  const me = await requireAdmin("leads");
  const d = detailsSchema.parse(Object.fromEntries(fd));
  const t24 = /^(\d{2}):(\d{2})$/.exec(d.timeSlot ?? "");
  const timeSlot = t24
    ? `${Number(t24[1]) % 12 || 12}:${t24[2]} ${Number(t24[1]) >= 12 ? "PM" : "AM"}`
    : d.timeSlot;
  await updateLeadDetails(d.id, {
    ...d,
    timeSlot,
    guestCount: d.guestCount ? Number(d.guestCount) : null,
  });
  await log(me, "lead.details", "Lead", d.id, {});
  refresh(d.id);
}

/** Save the bill (line items, discount, advance received). */
export async function saveLeadBill(id: string, bill: Bill) {
  const me = await requireAdmin("leads");
  const saved = await saveBill(id, bill);
  await log(me, "lead.bill", "Lead", id, { items: saved.items.length });
  refresh(id);
  return saved;
}

export async function removeLead(fd: FormData) {
  const me = await requireAdmin("leads");
  const id = String(fd.get("id") ?? "");
  if (!id) throw new Error("Missing id");
  await deleteLead(id);
  await log(me, "lead.delete", "Lead", id, {});
  revalidatePath("/admin/leads");
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
  redirect(String(fd.get("back") ?? "/admin/leads"));
}

const newLeadSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(10).max(20),
  email: z.string().trim().max(120).optional(),
  address: z.string().trim().max(300).optional(),
  eventDate: z.string().trim().optional(),
  timeSlot: z.string().trim().max(60).optional(),
  guestCount: z.string().trim().optional(),
  message: z.string().trim().max(1000).optional(),
  serviceId: z.string().trim().optional(),
  source: z.enum(["phone", "whatsapp", "walk-in", "other"]).default("phone"),
});

/** Create a lead by hand (e.g. the customer called to book), then open it. */
export async function createLeadAction(fd: FormData) {
  const me = await requireAdmin("leads");
  const d = newLeadSchema.parse(Object.fromEntries(fd));
  const t24 = /^(\d{2}):(\d{2})$/.exec(d.timeSlot ?? "");
  const timeSlot = t24
    ? `${Number(t24[1]) % 12 || 12}:${t24[2]} ${Number(t24[1]) >= 12 ? "PM" : "AM"}`
    : d.timeSlot;
  const lead = await createManualLead({
    ...d,
    timeSlot,
    guestCount: d.guestCount ? Number(d.guestCount) : null,
    serviceId: d.serviceId || null,
  });
  await log(me, "lead.create", "Lead", lead.id, { source: d.source });
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
  redirect(`/admin/leads/${lead.id}`);
}
