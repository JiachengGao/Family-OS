import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { DashboardPage } from "./features/dashboard/DashboardPage";
import { CalendarPage } from "./features/calendar/CalendarPage";
import { TasksPage } from "./features/tasks/TasksPage";
import { FinancePage } from "./features/finance/FinancePage";
import { AssistantPage } from "./features/assistant/AssistantPage";
import { SettingsPage } from "./features/settings/SettingsPage";
import { LoginPage } from "./features/auth/LoginPage";
import { ProtectedRoute } from "./features/auth/ProtectedRoute";
import { HouseholdSetupPage } from "./features/auth/HouseholdSetupPage";
import { HouseholdGate } from "./features/auth/HouseholdGate";
import { ResetPasswordPage } from "./features/auth/ResetPasswordPage";

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/household/new" element={<HouseholdSetupPage />} />
        <Route element={<HouseholdGate />}>
          <Route element={<AppShell />}>
            <Route index element={<Navigate replace to="/dashboard" />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/finance" element={<FinancePage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate replace to="/dashboard" />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
