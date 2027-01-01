import { CheckSquare } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ModulePlaceholder } from "../../components/ModulePlaceholder";

export function TasksPage() {
  const { t } = useTranslation();
  return (
    <ModulePlaceholder
      title={t("modules.tasks")}
      description={t("placeholder.tasks")}
      icon={CheckSquare}
      label={t("placeholder.comingSoon")}
    />
  );
}
