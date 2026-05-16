import { useState } from 'react';
import useStore from '../store';

const SUGGESTIONS = [
  { theme: '健身入门', desc: '每周运动 3 次，学会基础动作' },
  { theme: '读书月', desc: '每周读完一本书，写读书笔记' },
  { theme: '学一门新技术', desc: '系统学习一个新技术栈' },
  { theme: '早睡早起', desc: '23:00 前睡，7:30 前起' },
  { theme: '写作练习', desc: '每天写 300 字，体裁不限' },
  { theme: '学做菜', desc: '每周学 2 道新菜' },
  { theme: '英语提升', desc: '每天背 30 个单词 + 听力 20min' },
  { theme: '冥想与正念', desc: '每天冥想 10 分钟，记录感受' },
];

export default function ThemeSetup() {
  const setTheme = useStore((s) => s.setTheme);
  const setShowSetup = useStore((s) => s.setShowSetup);

  const [custom, setCustom] = useState('');
  const [desc, setDesc] = useState('');
  const [mode, setMode] = useState('pick'); // 'pick' | 'custom'

  function handleSelect(s) {
    setTheme(s.theme, s.desc);
  }

  function handleCustom() {
    if (!custom.trim()) return;
    setTheme(custom.trim(), desc.trim() || `本月主题：${custom.trim()}`);
  }

  return (
    <div className="modal-overlay" onClick={() => setShowSetup(false)}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>设定本月主题</h2>
          <button className="modal-close" onClick={() => setShowSetup(false)}>✕</button>
        </div>

        <div className="modal-tabs">
          <button className={`tab${mode === 'pick' ? ' active' : ''}`} onClick={() => setMode('pick')}>
            选一个
          </button>
          <button className={`tab${mode === 'custom' ? ' active' : ''}`} onClick={() => setMode('custom')}>
            自定义
          </button>
        </div>

        {mode === 'pick' ? (
          <div className="suggestion-grid">
            {SUGGESTIONS.map((s) => (
              <button key={s.theme} className="suggestion-card" onClick={() => handleSelect(s)}>
                <div className="suggestion-theme">{s.theme}</div>
                <div className="suggestion-desc">{s.desc}</div>
              </button>
            ))}
          </div>
        ) : (
          <div className="custom-form">
            <label>
              <span>主题名称</span>
              <input
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                placeholder="例如：健身入门"
                autoFocus
              />
            </label>
            <label>
              <span>简短描述（可选）</span>
              <input
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="例如：每周运动3次"
              />
            </label>
            <button className="btn-primary" onClick={handleCustom} disabled={!custom.trim()}>
              确定
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
