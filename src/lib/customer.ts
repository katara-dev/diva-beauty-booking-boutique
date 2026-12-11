// Customer account data in Lovable Cloud: the saved name and phone, and the customer's own bookings.
import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import type { Appointment, AppointmentStatus } from "@/lib/types";

export const profileQuery = (userId: string) =>
  queryOptions({
    queryKey: ["profile", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, phone")
        .eq("id", userId)
        .maybeSingle();
      if (error) throw error;
      return { fullName: data?.full_name ?? "", phone: data?.phone ?? "" };
    },
  });

export async function saveProfile(userId: string, fullName: string, phone: string) {
  const { error } = await supabase
    .from("profiles")
    .upsert({ id: userId, full_name: fullName, phone, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export interface CustomerBooking {
  rowId: string;
  status: AppointmentStatus;
  appointment: Appointment;
}

export const myBookingsQuery = (userId: string) =>
  queryOptions({
    queryKey: ["my-bookings", userId],
    queryFn: async (): Promise<CustomerBooking[]> => {
      const { data, error } = await supabase
        .from("customer_bookings")
        .select("id, status, details")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data.map((row) => ({
        rowId: row.id,
        status: (["upcoming", "completed", "cancelled"] as const).find((s) => s === row.status) ?? "upcoming",
        appointment: row.details as unknown as Appointment,
      }));
    },
  });

export async function saveBookingToAccount(userId: string, appointment: Appointment) {
  const { error } = await supabase.from("customer_bookings").insert({
    user_id: userId,
    booking_ref: appointment.id,
    booking_date: appointment.date,
    booking_time: appointment.time,
    status: appointment.status,
    details: appointment as unknown as NonNullable<Json>,
  });
  if (error) throw error;
}

export async function cancelBooking(rowId: string) {
  const { error } = await supabase.from("customer_bookings").update({ status: "cancelled" }).eq("id", rowId);
  if (error) throw error;
}
