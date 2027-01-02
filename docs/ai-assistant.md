# Family OS AI Assistant

## Provider boundary

The assistant uses Gemini through the Supabase Edge Function `ai-assistant`. The Gemini API key is configured as the Supabase secret `GEMINI_API_KEY` and is never returned to or referenced by browser code.

The browser sends the authenticated user's session, household ID, conversation ID, message, locale, and timezone to the Edge Function. The function verifies the JWT, verifies household membership, validates tool arguments with Zod, and executes only registered tools.

## Tool engine

The tool registry contains:

- `create_event`
- `create_expense`
- `create_income`
- `create_task`
- `search_events`
- `search_expenses`
- `search_bills`
- `generate_summary`

Tool arguments are validated before execution. Write tools are previewed first and require a second confirmed request with a UUID idempotency key. A preview is atomically claimed before execution and duplicate confirmation requests return a duplicate response.

No tool accepts arbitrary SQL or a client-supplied user or household ownership identity.

## Conversation history

Conversation and message records are stored in Supabase:

- `ai_conversations`
- `ai_messages`

RLS limits conversations to the authenticated owner and their household. Message access requires household membership and ownership of the conversation.

## Deployment

Set the Gemini secret in Supabase:

```bash
npx supabase secrets set GEMINI_API_KEY=<your-gemini-key>
npx supabase functions deploy ai-assistant --project-ref yvoiovvupdyakhlublue
```

Apply all migrations, including:

- `20270101000003_ai_assistant_foundation.sql`
- The API grants migration that includes the assistant tables.

## Test cases

### Chinese

1. `下周一我们要去医院正骨，帮我添加到日历。`
   - Expect a clarification request for appointment time.
   - Do not create an event until complete.

2. `今天买了一杯奶茶，花了五美元。`
   - Expect an expense preview with amount `5`, currency `USD`, description containing tea, category, and today's date.
   - No database row is created until confirmation.

3. `查一下这个月的账单。`
   - Expect `search_bills` results or a clear no-results response.

### English

1. `Add a hospital appointment to the calendar next Monday.`
   - Expect a clarification request for the appointment time.

2. `I bought bubble tea today for five dollars.`
   - Expect an expense preview with amount `5`, currency `USD`, description, category, and date.

3. `What tasks are coming up?`
   - Expect `search_tasks` is not currently registered. The assistant should answer from available tools or request clarification rather than executing an unsupported action.

### Confirmation and duplicates

1. Submit a complete create-expense request.
2. Verify only a preview exists and no expense row is created.
3. Confirm the preview once.
4. Verify one expense row exists.
5. Re-submit the same idempotency key.
6. Verify the assistant returns a duplicate response and no second row exists.

### Security

1. Send a tool request for a household the user does not belong to.
2. Verify the Edge Function returns household-membership denial.
3. Submit a write with a client-supplied `household_id`.
4. Verify the server injects its verified household ID and ignores or rejects ownership overrides.
5. Submit malformed tool arguments.
6. Verify Zod rejects them and no database row is created.
