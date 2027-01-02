import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://esm.sh/zod@4";
import * as chrono from "npm:chrono-node@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization,x-client-info,apikey,content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

const geminiApiKey = Deno.env.get("GEMINI_API_KEY");
const supabaseUrl = Deno.env.get("SUPABASE_URL");
const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");

const schemas = {
  create_event: z.object({
    title: z.string().trim().min(1).max(200),
    starts_at: z.string().datetime({ offset: true }),
    ends_at: z.string().datetime({ offset: true }).optional(),
    description: z.string().trim().max(1000).optional(),
    timezone: z.string().default("America/Los_Angeles")
  }),
  create_expense: z.object({
    amount: z.number().positive(),
    description: z.string().trim().min(1).max(300),
    category: z.string().trim().min(1).max(80),
    occurred_on: z.string().date(),
    currency: z.string().length(3).default("USD")
  }),
  create_income: z.object({
    amount: z.number().positive(),
    description: z.string().trim().min(1).max(300),
    category: z.string().trim().min(1).max(80),
    occurred_on: z.string().date(),
    currency: z.string().length(3).default("USD")
  }),
  create_task: z.object({
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(1000).optional(),
    due_at: z.string().datetime({ offset: true }).optional()
  }),
  search_events: z.object({
    query: z.string().trim().min(1).max(200).optional(),
    from: z.string().datetime({ offset: true }).optional(),
    to: z.string().datetime({ offset: true }).optional()
  }),
  search_expenses: z.object({
    query: z.string().trim().min(1).max(200).optional(),
    from: z.string().date().optional(),
    to: z.string().date().optional()
  }),
  search_bills: z.object({
    query: z.string().trim().min(1).max(200).optional(),
    due_from: z.string().date().optional(),
    due_to: z.string().date().optional()
  }),
  generate_summary: z.object({
    period: z.enum(["today", "week", "month"]),
    language: z.enum(["en", "zh"])
  })
};

type ToolName = keyof typeof schemas;
type ToolArgs = Record<string, unknown>;

const toolDeclarations = [
  {
    name: "create_event",
    description:
      "Prepare a calendar event for user confirmation. Use the activity named by the user as the title and preserve its context. Ask for missing title or start time.",
    parameters: {
      type: "object",
      properties: {
        title: { type: "string" },
        starts_at: { type: "string", format: "date-time" },
        ends_at: { type: "string", format: "date-time" },
        description: { type: "string" },
        timezone: { type: "string" }
      },
      required: ["title", "starts_at"]
    }
  },
  {
    name: "create_expense",
    description:
      "Prepare an expense preview only when the user describes money already spent or a purchase. Ask for missing amount, description, category, or date.",
    parameters: {
      type: "object",
      properties: {
        amount: { type: "number" },
        description: { type: "string" },
        category: { type: "string" },
        occurred_on: { type: "string", format: "date" },
        currency: { type: "string" }
      },
      required: ["amount", "description", "category", "occurred_on"]
    }
  },
  {
    name: "create_income",
    description:
      "Prepare an income preview only when the user describes money received or earned.",
    parameters: {
      type: "object",
      properties: {
        amount: { type: "number" },
        description: { type: "string" },
        category: { type: "string" },
        occurred_on: { type: "string", format: "date" },
        currency: { type: "string" }
      },
      required: ["amount", "description", "category", "occurred_on"]
    }
  },
  {
    name: "create_task",
    description:
      "Prepare a task preview when the request is actionable work rather than a scheduled appointment.",
    parameters: {
      type: "object",
      properties: {
        title: { type: "string" },
        description: { type: "string" },
        due_at: { type: "string", format: "date-time" }
      },
      required: ["title"]
    }
  },
  {
    name: "search_events",
    description: "Search family calendar events.",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string" },
        from: { type: "string", format: "date-time" },
        to: { type: "string", format: "date-time" }
      }
    }
  },
  {
    name: "search_expenses",
    description: "Search household expenses.",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string" },
        from: { type: "string", format: "date" },
        to: { type: "string", format: "date" }
      }
    }
  },
  {
    name: "search_bills",
    description: "Search household bills.",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string" },
        due_from: { type: "string", format: "date" },
        due_to: { type: "string", format: "date" }
      }
    }
  },
  {
    name: "generate_summary",
    description: "Generate a household summary for a period.",
    parameters: {
      type: "object",
      properties: {
        period: { type: "string", enum: ["today", "week", "month"] },
        language: { type: "string", enum: ["en", "zh"] }
      },
      required: ["period", "language"]
    }
  }
] as const;

const writeTools = new Set<ToolName>([
  "create_event",
  "create_expense",
  "create_income",
  "create_task"
]);

function timezoneOffset(timezone: string, date: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZoneName: "shortOffset"
  }).formatToParts(date);
  const offset =
    parts.find((part) => part.type === "timeZoneName")?.value ?? "GMT";
  if (offset === "GMT") return "+00:00";
  const match = offset.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  if (!match) return "+00:00";
  return `${match[1]}${match[2].padStart(2, "0")}:${match[3] ?? "00"}`;
}

function timezoneOffsetAtLocal(
  timezone: string,
  localDate: string,
  hour: number,
  minute: number
) {
  const targetUtc = Date.UTC(
    Number(localDate.slice(0, 4)),
    Number(localDate.slice(5, 7)) - 1,
    Number(localDate.slice(8, 10)),
    hour,
    minute
  );
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(new Date(targetUtc));
  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";
  const localAsUtc = Date.UTC(
    Number(get("year")),
    Number(get("month")) - 1,
    Number(get("day")),
    Number(get("hour")),
    Number(get("minute"))
  );
  const differenceMinutes = Math.round((localAsUtc - targetUtc) / 60000);
  const sign = differenceMinutes >= 0 ? "+" : "-";
  const absolute = Math.abs(differenceMinutes);
  return `${sign}${String(Math.floor(absolute / 60)).padStart(2, "0")}:${String(
    absolute % 60
  ).padStart(2, "0")}`;
}

function normalizeIsoDateTime(value: unknown, timezone: string): unknown {
  if (typeof value !== "string") return value;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/.test(value)) {
    const offset = timezoneOffsetAtLocal(
      timezone,
      value.slice(0, 10),
      Number(value.slice(11, 13)),
      Number(value.slice(14, 16))
    );
    const seconds = value.length === 16 ? ":00" : "";
    return `${value}${seconds}${offset}`;
  }
  return value;
}

function parseRelativeDateExpression(
  expression: string,
  timezone: string,
  now = new Date()
): string | undefined {
  const localNow = localDateInTimezone(timezone, now);
  const reference = new Date(`${localNow}T12:00:00Z`);
  const parsed =
    chrono.zh?.parseDate(expression, reference) ??
    chrono.parseDate(expression, reference);
  if (!parsed) return undefined;
  return parsed.toISOString().slice(0, 10);
}

function localDateInTimezone(timezone: string, date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);
  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function resolveRelativeDate(
  value: unknown,
  message: string,
  timezone: string,
  now = new Date()
) {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const parsed =
    parseRelativeDateExpression(message, timezone, now) ??
    parseRelativeDateExpression(String(value ?? ""), timezone, now);
  return parsed ?? value;
}

function resolveRelativeTime(
  value: unknown,
  message: string,
  timezone: string,
  now = new Date()
) {
  if (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:?\d{2})?$/.test(
      value
    )
  ) {
    return normalizeIsoDateTime(value, timezone);
  }

  const localNow = localDateInTimezone(timezone, now);
  const reference = new Date(`${localNow}T12:00:00Z`);
  const parsed =
    chrono.zh?.parseDate(message, reference) ??
    chrono.parseDate(message, reference);
  const date =
    parsed?.toISOString().slice(0, 10) ??
    resolveRelativeDate(undefined, message, timezone, now);
  const explicitChineseTime =
    message.match(/下午\s*(\d{1,2})\s*(?:点|:|时)/)?.[1] ??
    message.match(/下午\s*(\d{1,2})\s*(?:pm|PM)/)?.[1];
  const explicitEnglishTime =
    message.match(/(\d{1,2})\s*(?:pm|PM)/)?.[1];
  let hour = parsed?.getUTCHours();
  let minute = parsed?.getUTCMinutes();
  const explicitHour = explicitChineseTime ?? explicitEnglishTime;
  if (explicitHour) {
    const parsedHour = Number(explicitHour);
    hour = parsedHour === 12 ? 12 : parsedHour + 12;
    minute = 0;
  }

  if (
    typeof date !== "string" ||
    typeof hour !== "number" ||
    typeof minute !== "number"
  ) {
    return value;
  }
  const offset = timezoneOffsetAtLocal(timezone, date, hour, minute);
  return `${date}T${String(hour).padStart(2, "0")}:${String(
    minute
  ).padStart(2, "0")}:00${offset}`;
}

function normalizeToolArgs(
  name: ToolName,
  args: ToolArgs,
  message: string,
  timezone: string,
  now = new Date()
): ToolArgs {
  const normalized = { ...args };
  if (name === "create_event") {
    const startsAt = resolveRelativeTime(
      normalized.starts_at,
      message,
      timezone,
      now
    );
    normalized.starts_at = startsAt;
    const validStart =
      typeof normalized.starts_at === "string" &&
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:?\d{2})$/.test(
        normalized.starts_at
      );
    const validEnd =
      typeof normalized.ends_at === "string" &&
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:?\d{2})$/.test(
        normalized.ends_at
      );
    normalized.ends_at =
      validEnd
        ? normalized.ends_at
        : validStart
          ? normalized.starts_at.replace(
              /T(\d{2}):(\d{2})/,
              (_match, hour: string, minute: string) =>
                `T${String((Number(hour) + 1) % 24).padStart(2, "0")}:${minute}`
            )
          : undefined;
    normalized.timezone = timezone;

    if (
      /明天|tomorrow|今天|today|后天|day after tomorrow|昨天|yesterday/i.test(
        message
      )
    ) {
      const resolvedStart = resolveRelativeTime(
        undefined,
        message,
        timezone,
        now
      );
      if (
        typeof resolvedStart === "string" &&
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00[+-]\d{2}:?\d{2}$/.test(
          resolvedStart
        )
      ) {
        normalized.starts_at = resolvedStart;
        normalized.ends_at = resolvedStart.replace(
          /T(\d{2}):(\d{2})/,
          (_match, hour: string, minute: string) =>
            `T${String((Number(hour) + 1) % 24).padStart(2, "0")}:${minute}`
        );
      }
    }

    normalized.title =
      typeof normalized.title === "string"
        ? normalized.title.trim()
        : "";
    if (!normalized.title) {
      normalized.title =
        /[一-龥]/.test(message)
          ? message.replace(/\s*(明天|今天|昨天|下午|上午|晚上|点|日历|添加|预约).*/g, "").trim()
          : message
              .replace(/\b(tomorrow|today|yesterday|at|add|calendar|appointment)\b/gi, "")
              .trim();
    }

    normalized.ends_at = normalizeIsoDateTime(
      normalized.ends_at,
      timezone
    );
  }
  if (name === "create_expense" || name === "create_income") {
    normalized.occurred_on = resolveRelativeDate(
      normalized.occurred_on,
      message,
      timezone,
      now
    );
  }
  if (name === "create_task") {
    normalized.due_at = normalizeIsoDateTime(
      normalized.due_at,
      timezone
    );
  }
  return normalized;
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

function validateTool(name: ToolName, args: ToolArgs) {
  const result = schemas[name].safeParse(args);
  if (!result.success) {
    return {
      ok: false as const,
      error: result.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ")
    };
  }
  return { ok: true as const, args: result.data };
}

async function executeTool(
  supabase: ReturnType<typeof createClient>,
  householdId: string,
  userId: string,
  name: ToolName,
  args: ToolArgs
) {
  const validation = validateTool(name, args);
  if (!validation.ok) {
    return { status: "needs_clarification", message: validation.error };
  }

  const data = validation.args;

  if (name === "create_event") {
    const insert = await supabase.from("calendar_events").insert({
      household_id: householdId,
      created_by: userId,
      ...data
    }).select("id").single();
    if (insert.error) throw insert.error;
    return { status: "completed", data: insert.data };
  }

  if (name === "create_expense") {
    const insert = await supabase.from("expenses").insert({
      household_id: householdId,
      created_by: userId,
      ...data
    }).select("id").single();
    if (insert.error) throw insert.error;
    return { status: "completed", data: insert.data };
  }

  if (name === "create_income") {
    const insert = await supabase.from("incomes").insert({
      household_id: householdId,
      created_by: userId,
      ...data
    }).select("id").single();
    if (insert.error) throw insert.error;
    return { status: "completed", data: insert.data };
  }

  if (name === "create_task") {
    const insert = await supabase.from("tasks").insert({
      household_id: householdId,
      created_by: userId,
      ...data
    }).select("id").single();
    if (insert.error) throw insert.error;
    return { status: "completed", data: insert.data };
  }

  if (name === "search_events") {
    let query = supabase
      .from("calendar_events")
      .select("id,title,description,starts_at,ends_at")
      .eq("household_id", householdId)
      .order("starts_at", { ascending: true })
      .limit(20);
    if (data.query) query = query.ilike("title", `%${data.query}%`);
    if (data.from) query = query.gte("starts_at", data.from);
    if (data.to) query = query.lte("starts_at", data.to);
    const result = await query;
    if (result.error) throw result.error;
    return { status: "completed", data: result.data };
  }

  if (name === "search_expenses") {
    let query = supabase
      .from("expenses")
      .select("id,amount,currency,description,category,occurred_on")
      .eq("household_id", householdId)
      .order("occurred_on", { ascending: false })
      .limit(20);
    if (data.query) {
      query = query.or(
        `description.ilike.%${data.query}%,category.ilike.%${data.query}%`
      );
    }
    if (data.from) query = query.gte("occurred_on", data.from);
    if (data.to) query = query.lte("occurred_on", data.to);
    const result = await query;
    if (result.error) throw result.error;
    return { status: "completed", data: result.data };
  }

  if (name === "search_bills") {
    let query = supabase
      .from("bills")
      .select("id,title,amount,currency,due_on,paid_at")
      .eq("household_id", householdId)
      .order("due_on", { ascending: true })
      .limit(20);
    if (data.query) query = query.ilike("title", `%${data.query}%`);
    if (data.due_from) query = query.gte("due_on", data.due_from);
    if (data.due_to) query = query.lte("due_on", data.due_to);
    const result = await query;
    if (result.error) throw result.error;
    return { status: "completed", data: result.data };
  }

  const [expenses, bills, tasks] = await Promise.all([
    supabase.from("expenses").select("amount").eq("household_id", householdId),
    supabase.from("bills").select("amount").eq("household_id", householdId),
    supabase.from("tasks").select("id").eq("household_id", householdId)
  ]);
  if (expenses.error) throw expenses.error;
  if (bills.error) throw bills.error;
  if (tasks.error) throw tasks.error;
  return {
    status: "completed",
    data: {
      period: data.period,
      language: data.language,
      expenseCount: expenses.data.length,
      expenseTotal: expenses.data.reduce(
        (sum, item) => sum + Number(item.amount),
        0
      ),
      billCount: bills.data.length,
      billTotal: bills.data.reduce(
        (sum, item) => sum + Number(item.amount),
        0
      ),
      taskCount: tasks.data.length
    }
  };
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    if (!geminiApiKey || !supabaseUrl || !supabaseAnonKey) {
      throw new Error("AI server configuration is incomplete.");
    }

    const authHeader = request.headers.get("Authorization");
    if (!authHeader) throw new Error("Authentication required.");

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });
    const {
      data: { user },
      error: authError
    } = await supabase.auth.getUser();
    if (authError || !user) throw new Error("Authentication required.");

    const body = await request.json();
    const householdId = z.string().uuid().parse(body.householdId);
    const conversationId = z.string().uuid().parse(body.conversationId);
    const message = z.string().trim().min(1).max(4000).parse(body.message);
    const language = z.enum(["en", "zh"]).parse(body.language);
    const timezone = z.string().max(80).parse(body.timezone);
    const confirmed = z.boolean().optional().default(false).parse(body.confirmed);
    const toolName = z
      .enum([
        "create_event",
        "create_expense",
        "create_income",
        "create_task",
        "search_events",
        "search_expenses",
        "search_bills",
        "generate_summary"
      ])
      .optional()
      .parse(body.toolName);
    const toolArgs = z.record(z.string(), z.unknown()).optional().parse(body.toolArgs);
    const idempotencyKey = z.string().uuid().optional().parse(body.idempotencyKey);

    const membership = await supabase
      .from("household_members")
      .select("user_id")
      .eq("household_id", householdId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (membership.error || !membership.data) {
      throw new Error("Household membership required.");
    }

    const conversation = await supabase
      .from("ai_conversations")
      .select("id")
      .eq("id", conversationId)
      .eq("household_id", householdId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (conversation.error || !conversation.data) {
      throw new Error("Conversation access denied.");
    }

    if (confirmed) {
      if (!toolName || !toolArgs || !idempotencyKey) {
        throw new Error("A tool preview and idempotency key are required.");
      }
      if (!writeTools.has(toolName)) {
        throw new Error("Only write tools require confirmation.");
      }

      const existing = await supabase
        .from("ai_messages")
        .select("id,tool_status")
        .eq("idempotency_key", idempotencyKey)
        .maybeSingle();
      if (existing.error) throw existing.error;
      if (existing.data?.tool_status === "completed") {
        return json({
          status: "duplicate",
          message:
            language === "zh"
              ? "此操作已经确认或提交。"
              : "This operation has already been confirmed."
        });
      }

      const toolMessage = await supabase
        .from("ai_messages")
        .update({
          tool_status: "confirmed"
        })
        .eq("idempotency_key", idempotencyKey)
        .eq("tool_status", "preview")
        .select("id")
        .maybeSingle();
      if (toolMessage.error) throw toolMessage.error;
      if (!toolMessage.data) throw new Error("Tool preview is no longer available.");

      let result;
      try {
        result = await executeTool(
          supabase,
          householdId,
          user.id,
          toolName,
          toolArgs
        );
      } catch (error) {
        await supabase
          .from("ai_messages")
          .update({ tool_status: "preview" })
          .eq("idempotency_key", idempotencyKey);
        throw error;
      }

      const completion = await supabase
        .from("ai_messages")
        .update({
          role: "tool",
          content:
            language === "zh"
              ? "已保存确认的操作。"
              : "Confirmed operation saved.",
          tool_status: "completed"
        })
        .eq("idempotency_key", idempotencyKey)
        .eq("tool_status", "confirmed")
        .select("id")
        .maybeSingle();
      if (completion.error) throw completion.error;
      return json({
        status: "completed",
        message:
          language === "zh"
            ? "已保存到家庭工作区。"
            : "Saved to your family workspace.",
        result
      });
    }

    const userMessage = await supabase.from("ai_messages").insert({
      conversation_id: conversationId,
      household_id: householdId,
      role: "user",
      content: message
    });
    if (userMessage.error) throw userMessage.error;

    const history = await supabase
      .from("ai_messages")
      .select("role,content")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true })
      .limit(20);
    if (history.error) throw history.error;

    const contents = (history.data ?? []).map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.content }]
    }));
    if (contents.at(-1)?.role !== "user") {
      contents.push({
        role: "user",
        parts: [{ text: message }]
      });
    }

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
        geminiApiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: `You are Family OS's bilingual assistant. Respond only in ${language}. Current UTC is ${new Date().toISOString()}; the user's local date is ${localDateInTimezone(timezone)} and timezone is ${timezone}. Classify intent from the complete utterance rather than keywords alone:
- create_event for scheduled family activities, appointments, meetings, reminders tied to a future/past date and time, and calendar additions.
- create_expense for money actually spent or purchases.
- create_income for money received or earned.
- create_task for actionable work with no specific calendar appointment.
- search_* for read-only requests.
- generate_summary for household summaries.
Use create_event.title as a concise title derived from the user's own words and context. Do not invent a category or substitute a generic appointment label when the user names an activity. For ambiguous utterances, ask a clarifying question instead of guessing. Resolve relative dates in ${timezone}. For create_expense/create_income, occurred_on must be the local ISO date. For create_event starts_at/ends_at, emit offset-aware ISO 8601. Ask for missing or ambiguous details. Never write a record unless the user confirms a preview.`
              }
            ]
          },
          contents,
          tools: [{ functionDeclarations: toolDeclarations }],
          toolConfig: {
            functionCallingConfig: { mode: "AUTO" }
          }
        })
      }
    );
    const geminiText = await geminiResponse.text();
    if (!geminiResponse.ok) {
      throw new Error(
        `Gemini request failed (${geminiResponse.status}): ${geminiText}`
      );
    }
    const gemini = JSON.parse(geminiText);
    const candidate = gemini.candidates?.[0];
    const functionCall = candidate?.content?.parts?.find(
      (part: { functionCall?: unknown }) => part.functionCall
    )?.functionCall as
      | { name?: string; args?: ToolArgs }
      | undefined;
    const text = candidate?.content?.parts
      ?.map((part: { text?: string }) => part.text ?? "")
      .join("")
      .trim();

    if (functionCall?.name) {
      const name = functionCall.name as ToolName;
      if (!(name in schemas)) throw new Error("Unsupported AI tool.");
      const normalizedArgs = normalizeToolArgs(
        name,
        functionCall.args ?? {},
        message,
        timezone
      );
      const validation = validateTool(name, normalizedArgs);
      if (!validation.ok) {
        const clarification =
          language === "zh"
            ? `我还需要补充：${validation.error}`
            : `I need more information: ${validation.error}`;
        await supabase.from("ai_messages").insert({
          conversation_id: conversationId,
          household_id: householdId,
          role: "assistant",
          content: clarification
        });
        return json({ status: "needs_clarification", message: clarification });
      }

      if (writeTools.has(name)) {
        const previewIdempotencyKey = crypto.randomUUID();
        await supabase.from("ai_messages").insert({
          conversation_id: conversationId,
          household_id: householdId,
          role: "assistant",
          content:
            language === "zh"
              ? "请确认以下操作。"
              : "Please confirm this operation.",
          tool_name: name,
          tool_arguments: validation.args,
          tool_status: "preview",
          idempotency_key: previewIdempotencyKey
        });
        return json({
          status: "preview",
          toolName: name,
          toolArgs: validation.args,
          idempotencyKey: previewIdempotencyKey,
          message:
            language === "zh"
              ? "请确认以下操作。"
              : "Please confirm this operation."
        });
      }

      const result = await executeTool(
        supabase,
        householdId,
        user.id,
        name,
        validation.args
      );
      await supabase.from("ai_messages").insert({
        conversation_id: conversationId,
        household_id: householdId,
        role: "tool",
        content: JSON.stringify(result.data),
        tool_name: name,
        tool_arguments: validation.args,
        tool_status: "completed"
      });
      return json({
        status: "completed",
        toolName: name,
        result: result.data,
        message: text
      });
    }

    const responseText =
      text ??
      (language === "zh"
        ? "请提供更多家庭信息。"
        : "Please provide more details.");
    await supabase.from("ai_messages").insert({
      conversation_id: conversationId,
      household_id: householdId,
      role: "assistant",
      content: responseText
    });
    return json({ status: "completed", message: responseText });
  } catch (error) {
    return json(
      {
        status: "error",
        message:
          error instanceof Error ? error.message : "AI assistant request failed."
      },
      400
    );
  }
});
