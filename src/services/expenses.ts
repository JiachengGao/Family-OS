import { supabase } from "../lib/supabase";

export interface Expense {
  id: string;
  household_id: string;
  amount: number;
  currency: string;
  description: string;
  category: string;
  occurred_on: string;
  created_at: string;
}

export async function listExpenses(householdId: string): Promise<Expense[]> {
  const { data, error } = await supabase
    .from("expenses")
    .select(
      "id,household_id,amount,currency,description,category,occurred_on,created_at"
    )
    .eq("household_id", householdId)
    .order("occurred_on", { ascending: false })
    .limit(50);

  if (error) throw error;
  return data ?? [];
}
