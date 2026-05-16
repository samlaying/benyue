import useStore from '../store';

export default function TodayView() {
  const getCurrentTheme = useStore((s) => s.getCurrentTheme);
  const getTodaySession = useStore((s) => s.getTodaySession);
  const getStreakDays = useStore((s) => s.getStreakDays);
  const getStreakCount = useStore((s) => s.getStreakCount);
  const setView = useStore((s) => s.setView);
  const setShowSetup = useStore((s) => s.setShowSetup);
  const toggleTask = useStore((s) => s.toggleTask);

  const theme = getCurrentTheme();
  const session = getTodaySession();
  const streak = getStreakDays();
  const streakCount = getStreakCount();
  const today = new Date();

  const greeting = today.getHours() < 12 ? '早上好' : today.getHours() < 18 ? '下午好' : '晚上好';
  const weekDay = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][today.getDay()];
  const dateStr = `${today.getMonth() + 1}月${today.getDate()}日 · ${weekDay}`;

  // ── 无主题 → 引导页
  if (!theme) {
    return (
      <div className="today-empty">
        <div className="empty-icon">◈</div>
        <h2>欢迎来到「本月」</h2>
        <p>设定一个本月主题，让每天下班后都有方向。</p>
        <button className="btn-primary" onClick={() => setShowSetup(true)}>
          设定本月主题
        </button>
      </div>
    );
  }

  // 本月第几天 / 天数
  const dayOfMonth = today.getDate();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const weekNum = Math.ceil(dayOfMonth / 7);
  const progressPct = Math.round((dayOfMonth / daysInMonth) * 100);

  const tasks = session?.tasks ?? [];

  return (
    <div className="today-view fade-in">
      <h2 className="greeting">{greeting}</h2>
      <p className="date-sub">{dateStr} · 第 {dayOfMonth} 天</p>

      {/* ── 主题卡片 ── */}
      <div className="card theme-card">
        <div className="theme-label">本月主题</div>
        <div className="theme-name">{theme.theme}</div>
        <div className="theme-desc">{theme.description}</div>
        <div className="theme-progress">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <span className="progress-text">第 {weekNum}/4 周</span>
        </div>
      </div>

      {/* ── 打卡条 ── */}
      <div className="streak-header">
        <span className="streak-label">本月打卡</span>
        {streakCount > 0 && (
          <span className="streak-count">连续 {streakCount} 天</span>
        )}
      </div>
      <div className="streak-row">
        {streak.map((d) => (
          <div
            key={d.day}
            className={`streak-dot${d.done ? ' done' : ''}${d.isToday ? ' today' : ''}`}
            title={`${d.day}日${d.done ? ' ✓' : ''}`}
          />
        ))}
      </div>

      {/* ── AI 教练入口 ── */}
      <div className="card coach-teaser" onClick={() => setView('coach')}>
        <div className="coach-teaser-top">
          <span className="coach-avatar">🍊</span>
          <span className="coach-title">今晚干嘛？</span>
          <span className="coach-tag">AI 教练</span>
        </div>
        <p className="coach-prompt">
          {session ? '继续和教练对话，或查看今日建议。' : '告诉我你今天感觉怎么样，我帮你想今晚做什么。'}
        </p>
        <div className="coach-teaser-hint">点击打开 →</div>
      </div>

      {/* ── 今日任务 ── */}
      {tasks.length > 0 && (
        <>
          <div className="section-label">AI 建议 · 今晚</div>
          <div className="task-list">
            {tasks.map((t) => (
              <div
                key={t.id}
                className={`task-item${t.isDone ? ' done' : ''}${t.optional ? ' optional' : ''}`}
                onClick={() => toggleTask(t.id)}
              >
                <div className={`task-check${t.isDone ? ' checked' : ''}`}>
                  {t.isDone && '✓'}
                </div>
                <span className="task-text">{t.text}</span>
                <span className="task-duration">{t.duration}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
