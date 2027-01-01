import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { PlaceholderPage } from "./components/PlaceholderPage";
import { useTranslation } from "react-i18next";

const moduleKeys = [
  "dashboard",
  "calendar",
  "tasks",
  "finance",
  "bills",
  "assets",
  "documents",
  "assistant",
  "settings"
] as const;

export function App() {
  const { t } = useTranslation();

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate replace to="/dashboard" />} />
        {moduleKeys.map((moduleKey) => (
          <Route
            key={moduleKey}
            path={`/${moduleKey}`}
            element={
              <PlaceholderPage
                title={t(`modules.${moduleKey}`)}
                description={t("shell.placeholderDescription")}
              />
            }
          />
        ))}
        <Route path="*" element={<Navigate replace to="/dashboard" />} />
      </Route>
    </Routes>
  );
}
