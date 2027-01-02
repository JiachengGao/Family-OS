import { CheckCircle2, CheckSquare, Clock3 } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { PageHeader } from "../../components/ui/PageHeader";
import { listMyHouseholds } from "../../services/households";
import { listTasks, type FamilyTask } from "../../services/tasks";

export function TasksPage() {
  const { t } = useTranslation();
  const [tasks, setTasks] = useState<FamilyTask[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void listMyHouseholds()
      .then(async (households) => {
        const householdId = households[0]?.households.id;
        if (!householdId) throw new Error("No household membership was returned.");
        const rows = await listTasks(householdId);
        if (active) setTasks(rows);
      })
      .catch((caught) => {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Unable to load household tasks."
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

  const openTasks = tasks.filter((task) => !task.completed_at);

  return (
    <section>
      <PageHeader
        title={t("modules.tasks")}
        description={t("placeholder.tasks")}
      />
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <p className="text-sm text-slate-500">{t("tasks.openCount")}</p>
            <p className="mt-1 text-3xl font-bold">{openTasks.length}</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <p className="text-sm text-slate-500">{t("tasks.completedCount")}</p>
            <p className="mt-1 text-3xl font-bold">
              {tasks.length - openTasks.length}
            </p>
          </CardHeader>
        </Card>
      </div>
      <Card className="mt-6">
        <CardHeader>
          <h2 className="font-bold">{t("tasks.sharedTasks")}</h2>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-slate-500">{t("tasks.loading")}</p>
          ) : error ? (
            <p role="alert" className="text-sm text-red-600">{error}</p>
          ) : tasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center">
              <CheckSquare className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm text-slate-500">{t("tasks.empty")}</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {tasks.map((task) => (
                <article key={task.id} className="flex gap-3 py-4">
                  <div
                    className={[
                      "grid h-10 w-10 shrink-0 place-items-center rounded-xl",
                      task.completed_at
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-brand-50 text-brand-600"
                    ].join(" ")}
                  >
                    {task.completed_at ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <CheckSquare className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3
                      className={[
                        "font-semibold",
                        task.completed_at
                          ? "text-slate-400 line-through"
                          : "text-slate-900"
                      ].join(" ")}
                    >
                      {task.title}
                    </h3>
                    {task.description && (
                      <p className="mt-1 text-sm text-slate-500">
                        {task.description}
                      </p>
                    )}
                    {task.due_at && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                        <Clock3 className="h-3 w-3" />
                        {new Date(task.due_at).toLocaleString()}
                      </p>
                    )}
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
