import { useState, useRef, useEffect } from 'react';
import useStore from '../store';
import { getCoachResponse } from '../ai';

export default function CoachView() {
  const getTodaySession = useStore((s) => s.getTodaySession);
  const ensureSession = useStore((s) => s.ensureSession);
  const addMessage = useStore((s) => s.addMessage);
  const setTasks = useStore((s) => s.setTasks);
  const toggleTask = useStore((s) => s.toggleTask);
  const getCurrentTheme = useStore((s) => s.getCurrentTheme);

  const session = getTodaySession();
  const theme = getCurrentTheme();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  const messages = session?.messages ?? [];
  const tasks = session?.tasks ?? [];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, tasks.length]);

  const quickReplies = theme
    ? ['今天状态不错', '有点累', '今天加班了', '心情一般', '精力充沛！']
    : ['先设定主题'];

  async function send(text) {
    if (!text.trim() || loading) return;
    const msg = text.trim();
    setInput('');

    if (!theme) {
      addMessage('assistant', '请先在左侧设定本月主题，我才能给你针对性的建议哦。');
      return;
    }

    ensureSession(msg);
    setTimeout(() => addMessage('user', msg), 0);

    setLoading(true);
    try {
      const res = await getCoachResponse(msg);
      addMessage('assistant', res.text);
      if (res.tasks?.length) {
        setTasks([...(session?.tasks ?? []), ...res.tasks]);
      }
    } catch (e) {
      addMessage('assistant', '抱歉，出了点问题。稍后再试试？');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="coach-view fade-in">
      <div className="coach-scroll" ref={scrollRef}>
        {messages.length === 0 && (
          <div className="coach-welcome">
            <div className="coach-welcome-avatar">🍊</div>
            <h2>今天感觉怎么样？</h2>
            <p>
              {theme
                ? `你这个月的主题是「${theme.theme}」。随便说几句今天的状况，我帮你安排今晚的事。`
                : '请先设定本月主题，我才能给你建议。'}
            </p>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`chat-bubble ${m.role}`}>
            {m.role === 'assistant' && <div className="bubble-sender">AI 教练</div>}
            {m.role === 'user' && <div className="bubble-sender">你</div>}
            <div className="bubble-text" style={{ whiteSpace: 'pre-wrap' }}>{m.content}</div>
          </div>
        ))}

        {loading && (
          <div className="chat-bubble assistant">
            <div className="bubble-sender">AI 教练</div>
            <div className="bubble-text typing-dots">
              <span /><span /><span />
            </div>
          </div>
        )}

        {tasks.length > 0 && !loading && (
          <div className="coach-tasks-area">
            <div className="section-label">今日建议</div>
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
        )}
      </div>

      {/* ── 快捷回复 ── */}
      {messages.length === 0 && (
        <div className="quick-replies">
          {quickReplies.map((q) => (
            <button key={q} className="quick-btn" onClick={() => send(q)}>
              {q}
            </button>
          ))}
        </div>
      )}

      {/* ── 输入栏 ── */}
      <div className="coach-input-bar">
        <input
          className="coach-input"
          placeholder="随便说点什么…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send(input)}
          disabled={loading}
        />
        <button className="btn-send" onClick={() => send(input)} disabled={loading || !input.trim()}>
          发送
        </button>
      </div>
    </div>
  );
}
