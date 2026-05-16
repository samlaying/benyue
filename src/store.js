import { create } from 'zustand';
import { persist } from 'zustand/middleware';

function monthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function dateKey(date = new Date()) {
  const m = monthKey(date);
  return `${m}-${String(date.getDate()).padStart(2, '0')}`;
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

const useStore = create(
  persist(
    (set, get) => ({
      /* ── 导航 ── */
      view: 'today',
      setView: (v) => set({ view: v }),

      /* ── 弹窗 ── */
      showSetup: false,
      setShowSetup: (v) => set({ showSetup: v }),

      /* ── 月份主题: { [monthKey]: { theme, description, createdAt } } ── */
      months: {},

      setTheme: (theme, description) => {
        const key = monthKey();
        set((s) => ({
          months: {
            ...s.months,
            [key]: { theme, description, createdAt: new Date().toISOString() },
          },
          showSetup: false,
        }));
      },

      getCurrentTheme: () => get().months[monthKey()] ?? null,
      getMonthKey: monthKey,
      getDateKey: dateKey,

      /* ── 每日会话: { [dateKey]: { mood, messages[], tasks[] } } ── */
      sessions: {},

      ensureSession: (mood) => {
        const key = dateKey();
        if (get().sessions[key]) return;
        set((s) => ({
          sessions: {
            ...s.sessions,
            [key]: { mood, messages: [], tasks: [], createdAt: new Date().toISOString() },
          },
        }));
      },

      addMessage: (role, content) => {
        const key = dateKey();
        set((s) => {
          const session = s.sessions[key] ?? { mood: '', messages: [], tasks: [] };
          return {
            sessions: {
              ...s.sessions,
              [key]: {
                ...session,
                messages: [...session.messages, { role, content, ts: Date.now() }],
              },
            },
          };
        });
      },

      setTasks: (tasks) => {
        const key = dateKey();
        set((s) => {
          const session = s.sessions[key] ?? { mood: '', messages: [], tasks: [] };
          return { sessions: { ...s.sessions, [key]: { ...session, tasks } } };
        });
      },

      toggleTask: (taskId) => {
        const key = dateKey();
        set((s) => {
          const session = s.sessions[key];
          if (!session) return s;
          return {
            sessions: {
              ...s.sessions,
              [key]: {
                ...session,
                tasks: session.tasks.map((t) =>
                  t.id === taskId
                    ? { ...t, isDone: !t.isDone, doneAt: !t.isDone ? new Date().toISOString() : null }
                    : t,
                ),
              },
            },
          };
        });
      },

      getTodaySession: () => get().sessions[dateKey()] ?? null,

      /* ── 打卡日历数据 ── */
      getStreakDays: () => {
        const mk = monthKey();
        const today = new Date();
        const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
        const result = [];
        for (let d = 1; d <= daysInMonth; d++) {
          const dk = `${mk}-${String(d).padStart(2, '0')}`;
          const session = get().sessions[dk];
          const done = session?.tasks?.some((t) => t.isDone) ?? false;
          result.push({ day: d, done, isToday: d === today.getDate(), dateKey: dk });
        }
        return result;
      },

      getStreakCount: () => {
        const mk = monthKey();
        const today = new Date();
        let streak = 0;
        for (let d = today.getDate(); d >= 1; d--) {
          const dk = `${mk}-${String(d).padStart(2, '0')}`;
          const session = get().sessions[dk];
          if (session?.tasks?.some((t) => t.isDone)) {
            streak++;
          } else if (d < today.getDate()) {
            break;
          }
        }
        return streak;
      },

      /* ── 月度统计 ── */
      getMonthStats: (mk) => {
        const sessions = get().sessions;
        const entries = Object.entries(sessions).filter(([k]) => k.startsWith(mk));
        let activeDays = 0;
        let totalTasks = 0;
        let doneTasks = 0;
        entries.forEach(([, s]) => {
          if (s.tasks?.length) {
            if (s.tasks.some((t) => t.isDone)) activeDays++;
            totalTasks += s.tasks.length;
            doneTasks += s.tasks.filter((t) => t.isDone).length;
          }
        });
        return {
          activeDays,
          totalTasks,
          doneTasks,
          completionRate: totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0,
          totalDays: Object.keys(sessions).filter((k) => k.startsWith(mk)).length,
        };
      },

      /* ── 月度报告: { [monthKey]: report } ── */
      reports: {},
      setReport: (mk, report) => set((s) => ({ reports: { ...s.reports, [mk]: report } })),

      /* ── 设置 ── */
      settings: {
        openaiKey: '',
        openaiBaseUrl: 'https://api.openai.com/v1',
        model: 'gpt-3.5-turbo',
      },
      updateSettings: (patch) =>
        set((s) => ({ settings: { ...s.settings, ...patch } })),
    }),
    { name: 'benyue-data' },
  ),
);

export default useStore;
export { monthKey, dateKey, genId };
