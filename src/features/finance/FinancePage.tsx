import { CircleDollarSign } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ModulePlaceholder } from "../../components/ModulePlaceholder";

export function FinancePage() {
  const { t } = useTranslation();
  return (
    <ModulePlaceholder
      title={t("modules.finance")}
      description={t("placeholder.finance")}
      icon={CircleDollarSign}
      label={t("placeholder.comingSoon")}
    />
  );
}
