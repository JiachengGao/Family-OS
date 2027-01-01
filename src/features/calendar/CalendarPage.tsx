import { CalendarDays } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ModulePlaceholder } from "../../components/ModulePlaceholder";

export function CalendarPage() {
  const { t } = useTranslation();
  return (
    <ModulePlaceholder
      title={t("modules.calendar")}
      description={t("placeholder.calendar")}
      icon={CalendarDays}
      label={t("placeholder.comingSoon")}
    />
  );
}
