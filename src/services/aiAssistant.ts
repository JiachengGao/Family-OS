import { z } from "zod";
import { supabase } from "../lib/supabase";

export const aiToolNameSchema = z.enum([
  "create_event",
  "create_expense",
  "create_income",
  "create_task",
  "search_events",
  "search_expenses",
  "search_bills",
  "generate_summary"
]);

export type AiToolName = z.infer<typeof aiToolNameSchema>;

export interface AiPreview {
  status: "preview";
  toolName: AiToolName;
  toolArgs: Record<string, unknown>;
  idempotencyKey: string;
  message: string;
}

export interface AiResponse {
  status:
    | "completed"
    | "preview"
    | "needs_clarification"
    | "duplicate"
    | "error";
  message: string;
  toolName?: AiToolName;
  toolArgs?: Record<string, unknown>;
  idempotencyKey?: string;
  result?: unknown;
}

export async function ensureConversation(householdId: string) {
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();
  if (userError || !user) throw new Error("Authentication required.");

  const existing = await supabase
    .from("ai_conversations")
    .select("id")
    .eq("household_id", householdId)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (existing.error) throw existing.error;
  if (existing.data) return existing.data.id;

  const created = await supabase
    .from("ai_conversations")
    .insert({ household_id: householdId, user_id: user.id })
    .select("id")
    .single();
  if (created.error) throw created.error;
  return created.data.id;
}

export async function sendAiMessage(input: {
  householdId: string;
  conversationId: string;
  message: string;
  language: "en" | "zh";
  timezone: string;
  toolName?: AiToolName;
  toolArgs?: Record<string, unknown>;
  idempotencyKey?: string;
  confirmed?: boolean;
}) {
  const {
    data: { session },
    error: sessionError
  } = await supabase.auth.getSession();
  if (sessionError || !session) throw new Error("Authentication required.");

  const { data, error } = await supabase.functions.invoke<AiResponse>(
    "ai-assistant",
    {
      body: input,
      headers: {
        Authorization: `Bearer ${session.access_token}`
      }
    }
  );
  if (error) throw error;
  if (!data) throw new Error("The assistant returned no response.");
  return data;
}
