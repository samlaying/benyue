import { useState } from 'react';
import useStore from '../store';

export default function Settings() {
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);

  const [key, setKey] = useState(settings.openaiKey);
  const [baseUrl, setBaseUrl] = useState(settings.openaiBaseUrl);
  const [model, setModel] = useState(settings.model);
  const [saved, setSaved] = useState(false);

  function handleSave() {
    updateSettings({ openaiKey: key.trim(), openaiBaseUrl: baseUrl.trim(), model: model.trim() });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="settings-view fade-in">
      <h2>设置</h2>
      <p className="settings-desc">配置 AI 接口。不配置也能使用，会以内置模式运行。</p>

      <div className="card settings-form">
        <label>
          <span className="label-text">OpenAI API Key</span>
          <span className="label-hint">sk-... 留空则使用内置 Mock 模式</span>
          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="sk-xxxxxxxxxxxxxxxx"
          />
        </label>

        <label>
          <span className="label-text">API Base URL</span>
          <span className="label-hint">支持兼容接口（如 DeepSeek、Moonshot 等）</span>
          <input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="https://api.openai.com/v1" />
        </label>

        <label>
          <span className="label-text">模型</span>
          <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="gpt-3.5-turbo" />
        </label>

        <div className="settings-actions">
          <button className="btn-primary" onClick={handleSave}>
            {saved ? '已保存 ✓' : '保存设置'}
          </button>
        </div>
      </div>

      <div className="card settings-info">
        <h3>关于数据</h3>
        <p>
          所有数据存储在浏览器本地（localStorage），不会上传到任何服务器。
          AI 对话仅在调用 OpenAI API 时发送你输入的内容，Mock 模式下完全离线。
        </p>
      </div>
    </div>
  );
}
