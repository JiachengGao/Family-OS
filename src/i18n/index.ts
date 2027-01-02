import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  en: {
    translation: {
      modules: {
        dashboard: "Dashboard",
        calendar: "Calendar",
        tasks: "Tasks",
        finance: "Finance",
        assistant: "AI Assistant",
        settings: "Settings"
      },
      shell: {
        workspace: "Our Family",
        household: "Family workspace",
        tagline: "Life, organized together",
        openMenu: "Open navigation",
        closeMenu: "Close navigation",
        changeLanguage: "Change language",
        signOut: "Sign out",
        primaryNavigation: "Primary navigation",
        mobileNavigation: "Mobile navigation",
        aiCardTitle: "A calmer family day",
        aiCardDescription:
          "AI assistance will connect securely in a later phase."
      },
      dashboard: {
        kicker: "TODAY AT A GLANCE",
        title: "Good evening, family",
        description: "A calm overview of the plans and priorities that matter.",
        quickAdd: "Quick add",
        tasks: "Open tasks",
        tasksDetail: "Nothing to review yet",
        events: "Family events",
        eventsDetail: "Your schedule will appear here",
        balance: "Monthly balance",
        balanceDetail: "Finance will be connected securely",
        expenseCount: "{{count}} saved expense",
        eventCount: "{{count}} saved event",
        openTaskCount: "{{count}} open task",
        upcomingCount: "{{count}} upcoming item",
        upcoming: "Coming up",
        upcomingDetail: "No upcoming items yet",
        today: "Today's flow",
        todayDetail: "Your shared plans will appear in one place.",
        ready: "Ready",
        emptyTitle: "A clear day is a fresh start",
        emptyDescription:
          "Add a task or event when you are ready to plan together.",
        assistantTitle: "Make room for what matters",
        assistantDescription:
          "The assistant will help summarize plans and prepare for the week.",
        assistantAction: "Explore assistant"
      },
      placeholder: {
        calendar:
          "Bring family plans, appointments, and important moments into one shared calendar.",
        tasks:
          "Create shared priorities and keep everyone aligned without adding pressure.",
        finance:
          "Review household spending and planning through a private, secure finance view.",
        assistant:
          "The AI assistant will be available securely through Supabase in a later phase.",
        settings:
          "Manage household preferences, language, and account settings.",
        comingSoon: "Ready for the next phase"
      },
      calendar: {
        upcoming: "Family events",
        loading: "Loading family events…",
        empty: "No calendar events have been saved yet."
      },
      tasks: {
        openCount: "Open tasks",
        completedCount: "Completed tasks",
        sharedTasks: "Shared family tasks",
        loading: "Loading tasks…",
        empty: "No tasks have been saved yet."
      },
      finance: {
        totalExpenses: "Total expenses",
        entryCount: "Expense entries",
        recentExpenses: "Recent expenses",
        loading: "Loading expenses…",
        empty: "No expenses have been saved yet."
      },
      assistant: {
        kicker: "FAMILY AI",
        title: "Family assistant",
        description:
          "Plan and review household work in English or Simplified Chinese.",
        welcome: "How can I help with your family today?",
        examples:
          "Try: Add my Monday hospital appointment to the calendar.",
        confirm: "Confirm and save",
        thinking: "Thinking…",
        placeholder: "Ask or describe what you want to do…",
        loading: "Loading assistant…"
      }
    }
  },
  zh: {
    translation: {
      modules: {
        dashboard: "仪表盘",
        calendar: "日历",
        tasks: "任务",
        finance: "收支",
        assistant: "AI 助手",
        settings: "设置"
      },
      shell: {
        workspace: "我们的家庭",
        household: "家庭工作区",
        tagline: "让生活井然有序",
        openMenu: "打开导航",
        closeMenu: "关闭导航",
        changeLanguage: "切换语言",
        signOut: "退出登录",
        primaryNavigation: "主导航",
        mobileNavigation: "移动导航",
        aiCardTitle: "更轻松的家庭生活",
        aiCardDescription: "AI 助手将在后续阶段通过安全方式接入。"
      },
      dashboard: {
        kicker: "今日概览",
        title: "晚上好，家庭",
        description: "平静查看家庭计划与重要事项。",
        quickAdd: "快速添加",
        tasks: "待办任务",
        tasksDetail: "暂无需要查看的事项",
        events: "家庭日程",
        eventsDetail: "日程将在这里显示",
        balance: "月度余额",
        balanceDetail: "收支功能将安全接入",
        expenseCount: "已保存 {{count}} 条支出",
        eventCount: "已保存 {{count}} 条日程",
        openTaskCount: "{{count}} 个待办任务",
        upcomingCount: "{{count}} 个即将发生事项",
        upcoming: "即将发生",
        upcomingDetail: "暂无即将发生的事项",
        today: "今日安排",
        todayDetail: "共享计划将集中显示在这里。",
        ready: "已就绪",
        emptyTitle: "清爽的一天从简单开始",
        emptyDescription: "准备好后，可以一起添加任务或日程。",
        assistantTitle: "留出更多重要时光",
        assistantDescription: "助手将在后续帮助整理计划并准备每周安排。",
        assistantAction: "探索助手"
      },
      placeholder: {
        calendar: "将家庭计划、预约和重要时刻汇聚到一个共享日历。",
        tasks: "创建共同优先事项，让每个人保持清晰和协作。",
        finance: "通过私密、安全的收支视图查看家庭支出与规划。",
        assistant: "AI 助手将在后续阶段通过 Supabase 安全接入。",
        settings: "管理家庭偏好、语言和账户设置。",
        comingSoon: "已准备进入下一阶段"
      },
      calendar: {
        upcoming: "家庭日程",
        loading: "正在加载家庭日程…",
        empty: "暂无已保存的日程。"
      },
      tasks: {
        openCount: "待办任务",
        completedCount: "已完成任务",
        sharedTasks: "家庭共享任务",
        loading: "正在加载任务…",
        empty: "暂无任务记录。"
      },
      finance: {
        totalExpenses: "支出总额",
        entryCount: "支出记录",
        recentExpenses: "近期支出",
        loading: "正在加载支出…",
        empty: "暂无支出记录。"
      },
      assistant: {
        kicker: "家庭 AI",
        title: "家庭助手",
        description: "使用中文或英文规划和查看家庭事项。",
        welcome: "今天我能如何帮助您的家庭？",
        examples: "例如：把下周一的医院正骨预约添加到日历。",
        confirm: "确认并保存",
        thinking: "正在思考…",
        placeholder: "输入您想处理的家庭事项…",
        loading: "正在加载助手…"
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
