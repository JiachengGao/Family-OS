import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  en: {
    translation: {
      modules: {
        dashboard: "Dashboard",
        calendar: "Family Calendar",
        tasks: "Tasks",
        finance: "Income & Expenses",
        bills: "Bills",
        assets: "Assets & Maintenance",
        documents: "Family Documents",
        assistant: "AI Assistant",
        settings: "Settings"
      },
      shell: {
        openMenu: "Open navigation",
        closeMenu: "Close navigation",
        primaryNavigation: "Primary navigation",
        placeholderDescription:
          "The modular application shell is ready. Business workflows will be connected after the foundation is approved."
      }
    }
  },
  zh: {
    translation: {
      modules: {
        dashboard: "仪表盘",
        calendar: "家庭日历",
        tasks: "任务",
        finance: "收支",
        bills: "账单",
        assets: "资产与维护",
        documents: "家庭文档",
        assistant: "AI 助手",
        settings: "设置"
      },
      shell: {
        openMenu: "打开导航",
        closeMenu: "关闭导航",
        primaryNavigation: "主导航",
        placeholderDescription:
          "模块化应用外壳已就绪。基础架构批准后，将连接具体业务流程。"
      }
    }
  }
} as const;

void i18n.use(initReactI18next).init({
  resources,
  lng: "en",
  fallbackLng: "en",
  supportedLngs: ["en", "zh"],
  interpolation: {
    escapeValue: false
  }
});

export default i18n;
