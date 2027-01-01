import { z } from "zod";
import { supabase } from "../lib/supabase";

export const householdNameSchema = z
  .string()
  .trim()
  .min(2)
  .max(80);

export async function createHousehold(name: string): Promise<string> {
  const parsedName = householdNameSchema.parse(name);
  const { data, error } = await supabase.rpc("create_household", {
    household_name: parsedName
  });

  if (error) throw error;
  return data;
}

export async function listMyHouseholds() {
  const { data, error } = await supabase
    .from("household_members")
    .select("role, households(id, name)")
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data;
}
