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
  const { data: memberships, error: membershipError } = await supabase
    .from("household_members")
    .select("household_id, role")
    .order("created_at", { ascending: true });

  if (membershipError) throw membershipError;
  if (!memberships || memberships.length === 0) return [];

  const householdIds = memberships.map(({ household_id }) => household_id);
  const { data: households, error: householdError } = await supabase
    .from("households")
    .select("id, name")
    .in("id", householdIds);

  if (householdError) throw householdError;

  const householdById = new Map(
    (households ?? []).map((household) => [household.id, household])
  );

  return memberships.flatMap((membership) => {
    const household = householdById.get(membership.household_id);
    return household
      ? [{ role: membership.role, households: household }]
      : [];
  });
}
