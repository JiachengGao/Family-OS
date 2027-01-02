import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Plus,
  Sparkles
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { useEffect, useState } from "react";
import { listMyHouseholds } from "../../services/households";
import { listExpenses } from "../../services/expenses";
import { listCalendarEvents } from "../../services/calendarEvents";
import { listTasks } from "../../services/tasks";
import type { CalendarEvent } from "../../services/calendarEvents";
import type { FamilyTask } from "../../services/tasks";

export function DashboardPage() {
  const { t } = useTranslation();
  const [expenseTotal, setExpenseTotal] = useState<number | null>(null);
  const [expenseCount, setExpenseCount] = useState<number | null>(null);
  const [eventCount, setEventCount] = useState<number | null>(null);
  const [openTaskCount, setOpenTaskCount] = useState<number | null>(null);
  const [upcomingEvents, setUpcomingEvents] = useState<CalendarEvent[]>([]);
  const [upcomingTasks, setUpcomingTasks] = useState<FamilyTask[]>([]);

  useEffect(() => {
    let active = true;
    void listMyHouseholds()
      .then(async (households) => {
        const householdId = households[0]?.households.id;
        if (!householdId) {
          setExpenseTotal(null);
          setExpenseCount(0);
          setEventCount(0);
          setOpenTaskCount(0);
          return;
        }
        const [expenses, events, tasks] = await Promise.all([
          listExpenses(householdId),
          listCalendarEvents(householdId),
          listTasks(householdId)
        ]);
        if (!active) return;
        setExpenseTotal(
          expenses.reduce((sum, expense) => sum + Number(expense.amount), 0)
        );
        setExpenseCount(expenses.length);
        setEventCount(events.length);
        const openTasks = tasks.filter((task) => !task.completed_at);
        setOpenTaskCount(openTasks.length);
        const now = Date.now();
        setUpcomingEvents(
          events
            .filter((event) => new Date(event.starts_at).getTime() >= now)
            .sort(
              (left, right) =>
                new Date(left.starts_at).getTime() -
                new Date(right.starts_at).getTime()
            )
            .slice(0, 5)
        );
        setUpcomingTasks(
          openTasks
            .filter((task) => task.due_at)
            .sort(
              (left, right) =>
                new Date(left.due_at!).getTime() -
                new Date(right.due_at!).getTime()
            )
            .slice(0, 5)
        );
      })
      .catch(() => {
        if (active) {
          setExpenseTotal(null);
          setExpenseCount(null);
          setEventCount(null);
          setOpenTaskCount(null);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-brand-600">
            {t("dashboard.kicker")}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
            {t("dashboard.title")}
          </h1>
          <p className="mt-2 text-slate-500">{t("dashboard.description")}</p>
        </div>
        <Button>
          <Plus className="h-4 w-4" />
          {t("dashboard.quickAdd")}
        </Button>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            icon: CheckCircle2,
            label: t("dashboard.tasks"),
            value: openTaskCount === null ? "—" : String(openTaskCount),
            detail:
              openTaskCount === null
                ? t("dashboard.tasksDetail")
                : t("dashboard.openTaskCount", { count: openTaskCount }),
            tone: "bg-emerald-50 text-emerald-600"
          },
          {
            icon: CalendarDays,
            label: t("dashboard.events"),
            value: eventCount === null ? "—" : String(eventCount),
            detail:
              eventCount === null
                ? t("dashboard.eventsDetail")
                : t("dashboard.eventCount", { count: eventCount }),
            tone: "bg-violet-50 text-violet-600"
          },
          {
            icon: CircleDollarSign,
            label: t("dashboard.balance"),
            value:
              expenseTotal === null
                ? "—"
                : `$${expenseTotal.toFixed(2)}`,
            detail:
              expenseCount === null
                ? t("dashboard.balanceDetail")
                : t("dashboard.expenseCount", { count: expenseCount }),
            tone: "bg-amber-50 text-amber-600"
          },
          {
            icon: Clock3,
            label: t("dashboard.upcoming"),
            value:
              upcomingEvents.length + upcomingTasks.length === 0
                ? "0"
                : String(upcomingEvents.length + upcomingTasks.length),
            detail:
              upcomingEvents.length + upcomingTasks.length === 0
                ? t("dashboard.upcomingDetail")
                : t("dashboard.upcomingCount", {
                    count: upcomingEvents.length + upcomingTasks.length
                  }),
            tone: "bg-sky-50 text-sky-600"
          }
        ].map(({ icon: Icon, label, value, detail, tone }) => (
          <Card key={label}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-300" />
              </div>
              <p className="mt-4 text-sm font-medium text-slate-500">{label}</p>
              <p className="mt-1 text-2xl font-bold text-slate-950">{value}</p>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-slate-400">{detail}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,.65fr)]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900">{t("dashboard.today")}</h2>
              <p className="mt-1 text-sm text-slate-500">{t("dashboard.todayDetail")}</p>
            </div>
            <Badge>{t("dashboard.ready")}</Badge>
          </CardHeader>
          <CardContent>
            {upcomingEvents.length + upcomingTasks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
                <CalendarDays className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-3 font-semibold text-slate-700">
                  {t("dashboard.emptyTitle")}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {t("dashboard.emptyDescription")}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {[
                  ...upcomingEvents.map((event) => ({
                    id: `event-${event.id}`,
                    title: event.title,
                    time: new Date(event.starts_at),
                    tone: "bg-violet-50 text-violet-700"
                  })),
                  ...upcomingTasks.map((task) => ({
                    id: `task-${task.id}`,
                    title: task.title,
                    time: new Date(task.due_at!),
                    tone: "bg-emerald-50 text-emerald-700"
                  }))
                ]
                  .sort((left, right) => left.time.getTime() - right.time.getTime())
                  .map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"
                    >
                      <div
                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${item.tone}`}
                      >
                        <Clock3 className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.time.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <div className="bg-slate-950 p-6 text-white">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
              <Sparkles className="h-5 w-5 text-violet-300" />
            </div>
            <h2 className="mt-5 text-lg font-bold">{t("dashboard.assistantTitle")}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              {t("dashboard.assistantDescription")}
            </p>
            <Button variant="secondary" className="mt-5 w-full">
              {t("dashboard.assistantAction")}
            </Button>
          </div>
        </Card>
      </div>
    </section>
  );
}
