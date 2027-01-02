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

export interface StoredAiMessage {
  id: string;
  role: "user" | "assistant" | "tool";
  content: string;
  tool_name: AiToolName | null;
  tool_arguments: Record<string, unknown> | null;
  tool_status: "preview" | "confirmed" | "rejected" | "completed" | null;
  idempotency_key: string | null;
  created_at: string;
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

export async function listConversationMessages(
  conversationId: string
): Promise<StoredAiMessage[]> {
  const { data, error } = await supabase
    .from("ai_messages")
    .select(
      "id,role,content,tool_name,tool_arguments,tool_status,idempotency_key,created_at"
    )
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []) as StoredAiMessage[];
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

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase is not configured.");
  }

  const response = await fetch(
    `${supabaseUrl}/functions/v1/ai-assistant`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify(input)
    }
  );
  const data = (await response.json()) as AiResponse & {
    message?: string;
  };
  if (!response.ok) {
    throw new Error(data.message ?? `Assistant request failed (${response.status}).`);
  }
  if (!data) throw new Error("The assistant returned no response.");
  return data;
}
