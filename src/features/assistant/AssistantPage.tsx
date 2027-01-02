import { Send, Sparkles } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import {
  ensureConversation,
  listConversationMessages,
  sendAiMessage,
  type AiPreview,
  type AiResponse
} from "../../services/aiAssistant";
import { listMyHouseholds } from "../../services/households";

interface Message {
  role: "user" | "assistant";
  text: string;
  preview?: AiPreview;
}

export function AssistantPage() {
  const { t, i18n } = useTranslation();
  const [householdId, setHouseholdId] = useState("");
  const [conversationId, setConversationId] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void listMyHouseholds()
      .then(async (households) => {
        const first = households[0];
        if (!first) throw new Error("Create a household before using AI.");
        const id = await ensureConversation(first.households.id);
        const history = await listConversationMessages(id);
        if (active) {
          setHouseholdId(first.households.id);
          setConversationId(id);
          setMessages(
            history
              .filter(
                (item) =>
                  item.role === "user" ||
                  item.role === "assistant" ||
                  item.tool_status === "preview"
              )
              .flatMap((item) => {
                if (item.role === "tool") return [];
                const preview =
                  item.role === "assistant" &&
                  item.tool_status === "preview" &&
                  item.tool_name &&
                  item.tool_arguments &&
                  item.idempotency_key
                    ? {
                        status: "preview" as const,
                        toolName: item.tool_name,
                        toolArgs: item.tool_arguments,
                        idempotencyKey: item.idempotency_key,
                        message: item.content
                      }
                    : undefined;
                return [
                  {
                    role: item.role as "user" | "assistant",
                    text: item.content,
                    preview
                  }
                ];
              })
          );
        }
      })
      .catch((caught) => {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Unable to initialize the assistant."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!message.trim() || busy) return;
    const text = message.trim();
    setMessage("");
    setMessages((current) => [...current, { role: "user", text }]);
    setBusy(true);
    setError("");
    try {
      const response = await sendAiMessage({
        householdId,
        conversationId,
        message: text,
        language: i18n.resolvedLanguage === "zh" ? "zh" : "en",
        timezone: "America/Los_Angeles"
      });
      addResponse(response);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Assistant request failed."
      );
    } finally {
      setBusy(false);
    }
  };

  const addResponse = (response: AiResponse) => {
    if (response.status === "error") {
      setError(response.message);
      return;
    }
    const preview =
      response.status === "preview"
        ? {
            status: "preview" as const,
            toolName: response.toolName!,
            toolArgs: response.toolArgs!,
            idempotencyKey: response.idempotencyKey!,
            message: response.message
          }
        : undefined;
    setMessages((current) => [
      ...current,
      { role: "assistant", text: response.message, preview }
    ]);
  };

  const confirm = async (preview: AiPreview) => {
    setBusy(true);
    setError("");
    try {
      const response = await sendAiMessage({
        householdId,
        conversationId,
        message: "Confirm",
        language: i18n.resolvedLanguage === "zh" ? "zh" : "en",
        timezone: "America/Los_Angeles",
        toolName: preview.toolName,
        toolArgs: preview.toolArgs,
        idempotencyKey: preview.idempotencyKey,
        confirmed: true
      });
      addResponse(response);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Unable to confirm."
      );
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-500">{t("assistant.loading")}</p>;
  }

  return (
    <section>
      <div>
        <p className="text-sm font-semibold text-brand-600">
          {t("assistant.kicker")}
        </p>
        <h1 className="mt-1 text-3xl font-bold">{t("assistant.title")}</h1>
        <p className="mt-2 text-slate-500">{t("assistant.description")}</p>
      </div>

      <Card className="mt-8 flex min-h-[520px] flex-col overflow-hidden">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.length === 0 && (
            <div className="grid h-full min-h-[360px] place-items-center text-center">
              <div>
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                  <Sparkles className="h-7 w-7" />
                </div>
                <p className="mt-4 font-semibold">{t("assistant.welcome")}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {t("assistant.examples")}
                </p>
              </div>
            </div>
          )}
          {messages.map((item, index) => (
            <div
              key={`${item.role}-${index}`}
              className={item.role === "user" ? "flex justify-end" : "flex"}
            >
              <div
                className={[
                  "max-w-[85%] rounded-2xl px-4 py-3 text-sm",
                  item.role === "user"
                    ? "bg-brand-600 text-white"
                    : "bg-slate-100 text-slate-700"
                ].join(" ")}
              >
                <p>{item.text}</p>
                {item.preview && (
                  <div className="mt-3 rounded-xl bg-white p-3 text-slate-800">
                    <pre className="whitespace-pre-wrap text-xs">
                      {JSON.stringify(item.preview.toolArgs, null, 2)}
                    </pre>
                    <Button
                      className="mt-3 w-full"
                      disabled={busy}
                      onClick={() => void confirm(item.preview!)}
                    >
                      {t("assistant.confirm")}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {busy && (
            <p className="text-sm text-slate-400">{t("assistant.thinking")}</p>
          )}
        </div>
        {error && (
          <p role="alert" className="border-t border-red-100 bg-red-50 px-5 py-3 text-sm text-red-700">
            {error}
          </p>
        )}
        <form
          onSubmit={submit}
          className="flex gap-2 border-t border-slate-200 p-3"
        >
          <input
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder={t("assistant.placeholder")}
            className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-brand-500"
          />
          <Button type="submit" size="icon" disabled={busy || !conversationId}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </Card>
    </section>
  );
}
