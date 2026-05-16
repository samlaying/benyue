import useStore from './store';

/* ── Mock 教练回复 ── */

const LOW_MOOD = ['累', '疲', '困', '不想', '崩溃', '加班', '压力', '烦', 'down', '难受', '糟糕', '腰酸', '头痛', '失眠'];
const HIGH_MOOD = ['状态好', '精力', '开心', '不累', '有劲', '精神', '不错', '挺好', '很棒', '元气满满'];

function detectEnergy(mood) {
  const m = mood.toLowerCase();
  if (LOW_MOOD.some((k) => m.includes(k))) return 'low';
  if (HIGH_MOOD.some((k) => m.includes(k))) return 'high';
  return 'medium';
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildMockTasks(theme, energy) {
  const t = theme || '学习';
  const templates = {
    low: [
      [
        { text: `花 10 分钟随便看看${t}的内容`, duration: '10min' },
        { text: '整理一下之前的笔记', duration: '5min' },
        { text: '（退路选项）泡杯茶，早点休息', duration: '0min', optional: true },
      ],
      [
        { text: `听 15 分钟${t}相关的播客或音频`, duration: '15min' },
        { text: '写下今天三件小事', duration: '5min' },
        { text: '什么都不做也行，明天继续', duration: '0min', optional: true },
      ],
    ],
    medium: [
      [
        { text: `继续推进${t}，今天学一个新知识点`, duration: '20min' },
        { text: '练习/实践一下今天学的内容', duration: '15min' },
        { text: '（如果有余力）回顾本周进度', duration: '10min' },
      ],
      [
        { text: `花 25 分钟专注${t}`, duration: '25min' },
        { text: '记录今天的学习心得', duration: '5min' },
        { text: '浏览一个相关资源或社区', duration: '10min', optional: true },
      ],
    ],
    high: [
      [
        { text: `挑战一个${t}的进阶任务`, duration: '30min' },
        { text: '写一篇学习笔记或总结', duration: '15min' },
        { text: '把学到的讲给别人听（或录下来）', duration: '10min' },
      ],
      [
        { text: `全力推进${t}核心技能`, duration: '35min' },
        { text: '完成一个小项目/小作品', duration: '20min' },
        { text: '看看能否帮到别人', duration: '10min' },
      ],
    ],
  };
  return pick(templates[energy]).map((task, i) => ({
    id: `task-${Date.now()}-${i}`,
    isDone: false,
    ...task,
  }));
}

function buildMockText(mood, theme, energy) {
  const t = theme?.theme || '学习';
  const texts = {
    low: [
      `辛苦了。今天不勉强，${t}的事轻松就好：`,
      `听出来了，今天状态一般。那就放松一点，我安排了几个几乎不费力的事：`,
      `好的，今天的策略是"做一点就赢了"。你看看这几个：`,
    ],
    medium: [
      `还不错。那今天保持节奏，${t}继续推进：`,
      `状态还行的话，就来几个刚刚好的任务：`,
      `OK，今天适可而止，但也别完全躺平：`,
    ],
    high: [
      `状态很棒！今天好好利用这股劲儿：`,
      `元气满满的日子不多见，今天安排几个有含金量的：`,
      `好状态就别浪费，今天可以冲一波：`,
    ],
  };
  return pick(texts[energy]);
}

/* ── OpenAI 调用 ── */

async function callOpenAI(messages, settings) {
  if (!settings.openaiKey) return null;
  try {
    const res = await fetch(`${settings.openaiBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${settings.openaiKey}` },
      body: JSON.stringify({
        model: settings.model || 'gpt-3.5-turbo',
        messages,
        temperature: 0.8,
        max_tokens: 600,
      }),
    });
    const data = await res.json();
    return data.choices?.[0]?.message?.content ?? null;
  } catch (e) {
    console.error('OpenAI error:', e);
    return null;
  }
}

function parseAITasks(text) {
  const tasks = [];
  const lines = text.split('\n');
  for (const line of lines) {
    const m = line.match(/[①②③④⑤⑥⑦⑧⑨⑩]\s*[）.)\s]?\s*(.+)/);
    if (m) {
      const raw = m[1];
      const durMatch = raw.match(/(\d+)\s*(?:分钟|min)/i);
      tasks.push({
        id: `task-${Date.now()}-${tasks.length}`,
        text: raw.replace(/[（(].+?[）)]/g, '').replace(/\*\*/g, '').trim(),
        duration: durMatch ? `${durMatch[1]}min` : '~15min',
        isDone: false,
        optional: /退路|如果|也行|也OK/i.test(raw),
      });
    }
  }
  return tasks.length > 0
    ? tasks
    : [
        { id: `task-${Date.now()}-0`, text: '完成 AI 建议的第一件事', duration: '15min', isDone: false },
        { id: `task-${Date.now()}-1`, text: '记录一下今天的想法', duration: '5min', isDone: false },
      ];
}

/* ── 主函数：获取教练回复 ── */

export async function getCoachResponse(mood) {
  const store = useStore.getState();
  const mk = store.getMonthKey();
  const theme = store.months[mk] ?? null;
  const energy = detectEnergy(mood);

  // ─── 尝试 OpenAI ───
  if (store.settings.openaiKey) {
    const recentSessions = Object.entries(store.sessions)
      .filter(([k]) => k.startsWith(mk))
      .slice(-7)
      .flatMap(([, s]) => s.messages ?? []);

    const system = [
      `你是"本月"的 AI 生活教练。用户本月主题："${theme?.theme ?? '未设定'}"（${theme?.description ?? ''}）。`,
      '根据用户状态推荐 1-3 个具体可执行的今晚任务。',
      '规则：累了→轻任务+退路选项；一般→中等；状态好→有挑战。',
      '语气像朋友，不说教。用 ①②③ 编号列出任务，每个标注预计时长。',
    ].join('\n');

    const msgs = [
      { role: 'system', content: system },
      ...recentSessions.slice(-6),
      { role: 'user', content: mood },
    ];
    const aiText = await callOpenAI(msgs, store.settings);
    if (aiText) return { text: aiText, tasks: parseAITasks(aiText) };
  }

  // ─── Mock ───
  return {
    text: buildMockText(mood, theme, energy),
    tasks: buildMockTasks(theme?.theme, energy),
  };
}

/* ── 月度报告 ── */

export async function generateReport(mk) {
  const store = useStore.getState();
  const theme = store.months[mk];
  const stats = store.getMonthStats(mk);
  const sessions = Object.fromEntries(
    Object.entries(store.sessions).filter(([k]) => k.startsWith(mk)),
  );

  // 尝试 OpenAI
  if (store.settings.openaiKey) {
    const detail = Object.entries(sessions)
      .map(([d, s]) => {
        const ts = s.tasks?.map((t) => `${t.isDone ? '✓' : '✗'} ${t.text}`).join('; ') || '';
        return `${d} 心情:"${s.mood}" 任务:${ts}`;
      })
      .join('\n');

    const prompt = [
      `主题：${theme?.theme} — ${theme?.description}`,
      `数据：活跃 ${stats.activeDays} 天，完成率 ${stats.completionRate}%`,
      detail,
      '',
      '请严格返回 JSON：{"summary":"100-150字总结","highlight":"用户说过的最有感触的一句话","suggestions":["建议1","建议2","建议3"]}',
    ].join('\n');

    const raw = await callOpenAI(
      [
        {
          role: 'system',
          content: '你是月度复盘助手。根据数据生成温暖、有洞察力的报告。只返回 JSON，不要多余内容。',
        },
        { role: 'user', content: prompt },
      ],
      store.settings,
    );
    if (raw) {
      try {
        const p = JSON.parse(raw.replace(/```json?|```/g, '').trim());
        return buildReport(mk, theme, stats, p);
      } catch (_) {
        /* fallback */
      }
    }
  }

  return buildReport(mk, theme, stats);
}

function buildReport(mk, theme, stats, overrides = {}) {
  const monthName = mk.split('-')[1].replace(/^0/, '') + '月';
  const t = theme?.theme ?? '未知';

  return {
    monthKey: mk,
    monthName,
    theme: t,
    stats,
    summary:
      overrides.summary ||
      `这个月你以「${t}」为主题，活跃了 ${stats.activeDays} 天，完成 ${stats.doneTasks} 个任务，完成率 ${stats.completionRate}%。${
        stats.completionRate >= 60
          ? '坚持本身就是最好的证明。'
          : '即使不是每天都有行动，每一次尝试都在积累。'
      }`,
    highlight: overrides.highlight || '每一次小小的行动，都在改变。',
    suggestions: overrides.suggestions || [
      `继续深耕「${t}」，提高深度`,
      '换个新方向，保持新鲜感',
      '混合主题，每周分配时间给不同领域',
    ],
    createdAt: new Date().toISOString(),
  };
}

export default { getCoachResponse, generateReport };
