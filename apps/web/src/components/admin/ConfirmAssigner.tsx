"use client";

import { useRouter } from "next/navigation";
import { ProAssigner, type ProAssignerProps } from "@/components/admin/ProAssigner";

/** Beautician picker for the confirm-booking page: once one is chosen the lead becomes a booking. */
export function ConfirmAssigner(props: Omit<ProAssignerProps, "onAssigned">) {
  const router = useRouter();
  return (
    <ProAssigner {...props} onAssigned={() => router.push(`/admin/bookings/${props.leadId}`)} />
  );
}
