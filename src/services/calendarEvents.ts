import { supabase } from "../lib/supabase";

export interface CalendarEvent {
  id: string;
  household_id: string;
  title: string;
  description: string | null;
  starts_at: string;
  ends_at: string | null;
  timezone: string;
  created_at: string;
}

export async function listCalendarEvents(
  householdId: string
): Promise<CalendarEvent[]> {
  const { data, error } = await supabase
    .from("calendar_events")
    .select(
      "id,household_id,title,description,starts_at,ends_at,timezone,created_at"
    )
    .eq("household_id", householdId)
    .order("starts_at", { ascending: true });

  if (error) throw error;
  return data ?? [];
}
