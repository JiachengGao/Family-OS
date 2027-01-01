import { Settings } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ModulePlaceholder } from "../../components/ModulePlaceholder";

export function SettingsPage() {
  const { t } = useTranslation();
  return (
    <ModulePlaceholder
      title={t("modules.settings")}
      description={t("placeholder.settings")}
      icon={Settings}
      label={t("placeholder.comingSoon")}
    />
  );
}
