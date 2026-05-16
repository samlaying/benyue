import { useState } from 'react';
import useStore from '../store';
import { generateReport } from '../ai';

export default function ReportView() {
  const getMonthKey = useStore((s) => s.getMonthKey);
  const getCurrentTheme = useStore((s) => s.getCurrentTheme);
  const getMonthStats = useStore((s) => s.getMonthStats);
  const reports = useStore((s) => s.reports);
  const setReport = useStore((s) => s.setReport);

  const mk = getMonthKey();
  const theme = getCurrentTheme();
  const stats = getMonthStats(mk);
  const report = reports[mk] ?? null;
  const [generating, setGenerating] = useState(false);

  async function handleGenerate() {
    setGenerating(true);
    try {
      const r = await generateReport(mk);
      setReport(mk, r);
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  }

  const monthName = mk.split('-')[1].replace(/^0/, '') + '月';

  return (
    <div className="report-view fade-in">
      {!theme ? (
        <div className="today-empty">
          <div className="empty-icon">◐</div>
          <h2>还没有数据</h2>
          <p>设定本月主题并开始使用后，月底可以在这里查看报告。</p>
        </div>
      ) : (
        <>
          {/* ── 报告头部 ── */}
          <div className="report-header card">
            <div className="report-month">{monthName}</div>
            <div className="report-theme">{theme.theme}</div>
            <div className="report-stats">
              <div className="stat-item">
                <div className="stat-num">{stats.activeDays}</div>
                <div className="stat-label">活跃天数</div>
              </div>
              <div className="stat-item">
                <div className="stat-num">{stats.completionRate}%</div>
                <div className="stat-label">完成率</div>
              </div>
              <div className="stat-item">
                <div className="stat-num">{stats.doneTasks}</div>
                <div className="stat-label">已完成</div>
              </div>
            </div>
          </div>

          {/* ── 生成 / 查看报告 ── */}
          {!report ? (
            <div className="card report-generate">
              <p>点击下方按钮，AI 会根据你这个月的数据生成一份复盘报告。</p>
              <button className="btn-primary" onClick={handleGenerate} disabled={generating}>
                {generating ? '正在生成…' : '生成月度报告'}
              </button>
            </div>
          ) : (
            <div className="report-content fade-in">
              <div className="card report-section">
                <h3>📋 总结</h3>
                <p>{report.summary}</p>
              </div>

              <div className="card report-section">
                <h3>💬 本月高光</h3>
                <blockquote className="report-highlight">{report.highlight}</blockquote>
              </div>

              <div className="card report-section">
                <h3>💡 下月建议</h3>
                <ul className="suggestion-list">
                  {report.suggestions.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>

              <div className="report-actions">
                <button className="btn-primary" onClick={handleGenerate} disabled={generating}>
                  {generating ? '重新生成中…' : '重新生成'}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
