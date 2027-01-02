import { supabase } from "../lib/supabase";

export interface FamilyTask {
  id: string;
  household_id: string;
  title: string;
  description: string | null;
  due_at: string | null;
  completed_at: string | null;
  created_at: string;
}

export async function listTasks(householdId: string): Promise<FamilyTask[]> {
  const { data, error } = await supabase
    .from("tasks")
    .select(
      "id,household_id,title,description,due_at,completed_at,created_at"
    )
    .eq("household_id", householdId)
    .order("due_at", { ascending: true, nullsFirst: false });

  if (error) throw error;
  return data ?? [];
}
