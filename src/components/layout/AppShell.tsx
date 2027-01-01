import {
  CalendarDays,
  CheckSquare,
  CircleDollarSign,
  LayoutDashboard,
  Languages,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  X
} from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "../ui/Button";
import { useAuth } from "../../features/auth/useAuth";

const navigation = [
  { key: "dashboard", icon: LayoutDashboard },
  { key: "calendar", icon: CalendarDays },
  { key: "tasks", icon: CheckSquare },
  { key: "finance", icon: CircleDollarSign },
  { key: "assistant", icon: Sparkles },
  { key: "settings", icon: Settings }
] as const;

const mobileNavigation = navigation.filter(({ key }) => key !== "settings");

export function AppShell() {
  const { t, i18n } = useTranslation();
  const { signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleLanguage = () => {
    void i18n.changeLanguage(i18n.resolvedLanguage === "zh" ? "en" : "zh");
  };

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <header className="fixed inset-x-0 top-0 z-40 h-16 border-b border-slate-200/80 bg-white/95 backdrop-blur md:left-[248px]">
        <div className="flex h-full items-center gap-3 px-4 sm:px-6">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={t("shell.openMenu")}
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              {t("shell.workspace")}
            </p>
            <p className="truncate text-xs text-slate-500">
              {t("shell.household")}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="ml-auto"
            onClick={toggleLanguage}
            aria-label={t("shell.changeLanguage")}
          >
            <Languages className="h-4 w-4" />
            <span>{i18n.resolvedLanguage === "zh" ? "EN" : "中文"}</span>
          </Button>
          <div className="grid h-9 w-9 place-items-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
            FO
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => void signOut()}
            aria-label={t("shell.signOut")}
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {menuOpen && (
        <button
          type="button"
          aria-label={t("shell.closeMenu")}
          className="fixed inset-0 z-50 bg-slate-950/35 md:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        className={[
          "fixed inset-y-0 left-0 z-50 w-[248px] border-r border-slate-200 bg-white transition-transform md:translate-x-0",
          menuOpen ? "translate-x-0" : "-translate-x-full"
        ].join(" ")}
      >
        <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-5">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-brand-600 text-lg font-bold text-white shadow-lg shadow-indigo-200">
            F
          </div>
          <div>
            <p className="font-bold tracking-tight">Family OS</p>
            <p className="text-xs text-slate-500">{t("shell.tagline")}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="ml-auto md:hidden"
            aria-label={t("shell.closeMenu")}
            onClick={() => setMenuOpen(false)}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
        <nav className="p-3" aria-label={t("shell.primaryNavigation")}>
          <p className="px-3 pb-2 pt-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
            {t("shell.workspace")}
          </p>
          <div className="space-y-1">
            {navigation.map(({ key, icon: Icon }) => (
              <NavLink
                key={key}
                to={`/${key}`}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  [
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                    isActive
                      ? "bg-brand-50 text-brand-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  ].join(" ")
                }
              >
                <Icon className="h-[18px] w-[18px]" />
                {t(`modules.${key}`)}
              </NavLink>
            ))}
          </div>
        </nav>
        <div className="absolute bottom-5 left-3 right-3 rounded-2xl bg-slate-950 p-4 text-white">
          <Sparkles className="h-5 w-5 text-violet-300" />
          <p className="mt-3 text-sm font-semibold">{t("shell.aiCardTitle")}</p>
          <p className="mt-1 text-xs leading-5 text-slate-300">
            {t("shell.aiCardDescription")}
          </p>
        </div>
      </aside>

      <main className="min-h-screen pt-16 md:pl-[248px]">
        <div className="mx-auto max-w-[1440px] p-4 pb-24 sm:p-6 md:pb-8 lg:p-8">
          <Outlet />
        </div>
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur md:hidden"
        aria-label={t("shell.mobileNavigation")}
      >
        <div className="grid grid-cols-5">
          {mobileNavigation.map(({ key, icon: Icon }) => (
            <NavLink
              key={key}
              to={`/${key}`}
              className={({ isActive }) =>
                [
                  "flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium",
                  isActive ? "text-brand-700" : "text-slate-500"
                ].join(" ")
              }
            >
              <Icon className="h-5 w-5" />
              {t(`modules.${key}`)}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
