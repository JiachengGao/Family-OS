import { CircleDollarSign, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { PageHeader } from "../../components/ui/PageHeader";
import { listMyHouseholds } from "../../services/households";
import { listExpenses, type Expense } from "../../services/expenses";

export function FinancePage() {
  const { t } = useTranslation();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void listMyHouseholds()
      .then(async (households) => {
        const householdId = households[0]?.households.id;
        if (!householdId) {
          setError("No household membership was returned.");
          return;
        }
        const rows = await listExpenses(householdId);
        if (active) setExpenses(rows);
      })
      .catch((caught) => {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Unable to load household finances."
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

  const total = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount),
    0
  );

  return (
    <section>
      <PageHeader
        title={t("modules.finance")}
        description={t("placeholder.finance")}
        action={
          <Button>
            <Plus className="h-4 w-4" />
            {t("dashboard.quickAdd")}
          </Button>
        }
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <CircleDollarSign className="h-5 w-5" />
            </div>
            <p className="mt-4 text-sm text-slate-500">
              {t("finance.totalExpenses")}
            </p>
            <p className="mt-1 text-3xl font-bold">
              ${total.toFixed(2)}
            </p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <p className="text-sm text-slate-500">{t("finance.entryCount")}</p>
            <p className="mt-1 text-3xl font-bold">{expenses.length}</p>
          </CardHeader>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <h2 className="font-bold">{t("finance.recentExpenses")}</h2>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-slate-500">{t("finance.loading")}</p>
          ) : error ? (
            <p role="alert" className="text-sm text-red-600">{error}</p>
          ) : expenses.length === 0 ? (
            <p className="text-sm text-slate-500">{t("finance.empty")}</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {expenses.map((expense) => (
                <div
                  key={expense.id}
                  className="flex items-center gap-3 py-4"
                >
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-600">
                    <CircleDollarSign className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{expense.description}</p>
                    <p className="text-xs text-slate-500">
                      {expense.category} · {expense.occurred_on}
                    </p>
                  </div>
                  <p className="font-semibold">
                    {expense.currency} {Number(expense.amount).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
