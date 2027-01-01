import { Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ModulePlaceholder } from "../../components/ModulePlaceholder";

export function AssistantPage() {
  const { t } = useTranslation();
  return (
    <ModulePlaceholder
      title={t("modules.assistant")}
      description={t("placeholder.assistant")}
      icon={Sparkles}
      label={t("placeholder.comingSoon")}
    />
  );
}
