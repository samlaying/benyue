import useStore from '../store';

export default function Sidebar() {
  const view = useStore((s) => s.view);
  const setView = useStore((s) => s.setView);
  const months = useStore((s) => s.months);
  const getMonthKey = useStore((s) => s.getMonthKey);
  const setShowSetup = useStore((s) => s.setShowSetup);

  const mk = getMonthKey();
  const current = months[mk];

  const nav = [
    { id: 'today', icon: '◈', label: '今天' },
    { id: 'coach', icon: '◎', label: '对话' },
    { id: 'report', icon: '◐', label: '月度' },
  ];

  const history = Object.entries(months)
    .filter(([k]) => k !== mk)
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, 6);

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-dot" />
        本月
      </div>

      <nav className="sidebar-nav">
        {nav.map((n) => (
          <button
            key={n.id}
            className={`sidebar-item${view === n.id ? ' active' : ''}`}
            onClick={() => setView(n.id)}
          >
            <span className="si-icon">{n.icon}</span>
            {n.label}
          </button>
        ))}
        <button
          className={`sidebar-item${view === 'settings' ? ' active' : ''}`}
          onClick={() => setView('settings')}
        >
          <span className="si-icon">⚙</span>
          设置
        </button>
      </nav>

      <div className="sidebar-divider" />
      <div className="sidebar-label">本月主题</div>

      {current ? (
        <div className="sidebar-item sidebar-theme">
          <span className="si-icon">▪</span>
          {current.theme}
        </div>
      ) : (
        <button className="sidebar-item sidebar-cta" onClick={() => setShowSetup(true)}>
          <span className="si-icon">+</span>
          设定主题
        </button>
      )}

      {history.length > 0 && (
        <>
          <div className="sidebar-divider" />
          <div className="sidebar-label">历史</div>
          {history.map(([k, m]) => (
            <div key={k} className="sidebar-item sidebar-history">
              <span className="si-icon">▪</span>
              {k.split('-')[1].replace(/^0/, '')}月 · {m.theme}
            </div>
          ))}
        </>
      )}
    </aside>
  );
}
