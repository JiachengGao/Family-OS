import { CalendarDays } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { PageHeader } from "../../components/ui/PageHeader";
import {
  listCalendarEvents,
  type CalendarEvent
} from "../../services/calendarEvents";
import { listMyHouseholds } from "../../services/households";

export function CalendarPage() {
  const { t } = useTranslation();
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void listMyHouseholds()
      .then(async (households) => {
        const householdId = households[0]?.households.id;
        if (!householdId) throw new Error("No household membership was returned.");
        const rows = await listCalendarEvents(householdId);
        if (active) setEvents(rows);
      })
      .catch((caught) => {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Unable to load calendar events."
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

  return (
    <section>
      <PageHeader
        title={t("modules.calendar")}
        description={t("placeholder.calendar")}
      />
      <Card className="mt-8">
        <CardHeader>
          <h2 className="font-bold">{t("calendar.upcoming")}</h2>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-slate-500">{t("calendar.loading")}</p>
          ) : error ? (
            <p role="alert" className="text-sm text-red-600">{error}</p>
          ) : events.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center">
              <CalendarDays className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm text-slate-500">
                {t("calendar.empty")}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {events.map((event) => (
                <article key={event.id} className="flex gap-4 py-4">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-700">
                    <CalendarDays className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900">
                      {event.title}
                    </h3>
                    {event.description && (
                      <p className="mt-1 text-sm text-slate-500">
                        {event.description}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-slate-400">
                      {new Date(event.starts_at).toLocaleString()}
                      {event.ends_at
                        ? ` – ${new Date(event.ends_at).toLocaleString()}`
                        : ""}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
