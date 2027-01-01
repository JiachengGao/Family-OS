interface PlaceholderPageProps {
  title: string;
  description: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <section className="mx-auto max-w-5xl">
      <div className="mb-6">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-brand-600">
          Family OS
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-slate-600">{description}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="mb-4 h-10 w-10 rounded-xl bg-brand-50" />
            <div className="h-4 w-2/3 rounded bg-slate-200" />
            <div className="mt-3 h-3 w-full rounded bg-slate-100" />
            <div className="mt-2 h-3 w-4/5 rounded bg-slate-100" />
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center">
        <p className="font-medium text-slate-700">Module foundation ready</p>
        <p className="mt-1 text-sm text-slate-500">
          Business workflows will be added in later roadmap phases.
        </p>
      </div>
    </section>
  );
}
