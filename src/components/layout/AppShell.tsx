import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";

const navigation = [
  ["dashboard", "⌂"],
  ["calendar", "◫"],
  ["tasks", "✓"],
  ["finance", "$"],
  ["bills", "▣"],
  ["assets", "◇"],
  ["documents", "▤"],
  ["assistant", "✦"],
  ["settings", "⚙"]
] as const;

export function AppShell() {
  const { t, i18n } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);

  const changeLanguage = () => {
    const next = i18n.resolvedLanguage === "zh" ? "en" : "zh";
    void i18n.changeLanguage(next);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-4 md:px-6">
        <button
          type="button"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label={t("shell.openMenu")}
          onClick={() => setMenuOpen((open) => !open)}
        >
          ☰
        </button>
        <div className="flex min-w-0 items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-lg font-bold text-white">
            F
          </span>
          <span className="truncate text-lg font-semibold">Family OS</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={changeLanguage}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50"
          >
            {i18n.resolvedLanguage === "zh" ? "EN" : "中文"}
          </button>
          <div className="hidden h-9 w-9 place-items-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700 sm:grid">
            FO
          </div>
        </div>
      </header>

      <div className="md:grid md:grid-cols-[240px_minmax(0,1fr)]">
        {menuOpen && (
          <button
            type="button"
            aria-label={t("shell.closeMenu")}
            className="fixed inset-0 z-20 bg-slate-950/30 md:hidden"
            onClick={() => setMenuOpen(false)}
          />
        )}
        <aside
          className={[
            "fixed inset-y-16 left-0 z-20 w-64 border-r border-slate-200 bg-white p-3 transition-transform md:sticky md:top-16 md:z-auto md:h-[calc(100vh-4rem)] md:w-auto md:translate-x-0",
            menuOpen ? "translate-x-0" : "-translate-x-full"
          ].join(" ")}
        >
          <nav className="space-y-1" aria-label={t("shell.primaryNavigation")}>
            {navigation.map(([key, icon]) => (
              <NavLink
                key={key}
                to={`/${key}`}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  [
                    "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-brand-50 text-brand-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  ].join(" ")
                }
              >
                <span aria-hidden="true" className="grid h-6 w-6 place-items-center">
                  {icon}
                </span>
                {t(`modules.${key}`)}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
