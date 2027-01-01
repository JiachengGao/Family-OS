import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "./ui/Card";
import { PageHeader } from "./ui/PageHeader";

interface ModulePlaceholderProps {
  title: string;
  description: string;
  icon: LucideIcon;
  label: string;
}

export function ModulePlaceholder({
  title,
  description,
  icon: Icon,
  label
}: ModulePlaceholderProps) {
  return (
    <section>
      <PageHeader title={title} description={description} />
      <Card className="mt-8 overflow-hidden">
        <div className="grid min-h-[360px] place-items-center bg-gradient-to-br from-brand-50 via-white to-violet-50 p-8 text-center">
          <div>
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-white text-brand-600 shadow-lg shadow-indigo-100">
              <Icon className="h-8 w-8" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-slate-900">{label}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {description}
            </p>
          </div>
        </div>
        <CardContent className="grid gap-3 border-t border-slate-100 bg-white sm:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="rounded-xl bg-slate-50 p-4">
              <div className="h-3 w-2/3 rounded-full bg-slate-200" />
              <div className="mt-3 h-2 w-full rounded-full bg-slate-100" />
              <div className="mt-2 h-2 w-4/5 rounded-full bg-slate-100" />
            </div>
          ))}
        </CardContent>
      </Card>
    </section>
  );
}
