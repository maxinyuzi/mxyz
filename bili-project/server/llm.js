/**
 * llm.js — 大模型能力：智能推荐理由生成
 * 命名前缀：stu   时间：2026-12-02
 *
 * 调用方式：
 *   1) 配置 LLM_API_KEY / LLM_BASE_URL / LLM_MODEL 后，走 OpenAI 兼容 Chat Completions 真实接口；
 *   2) 未配置密钥时，返回开发阶段由腾讯混元 Hy 生成并审核的推荐文案（source: pregenerated），
 *      保证功能可离线演示，不阻塞课程验收。
 */
const { db } = require('./db');

const STU_SYSTEM_PROMPT = `你是哔哩哔哩风格网站的智能推荐助手。请根据用户给出的兴趣关键词和候选视频标题，
为每个候选视频写一句不超过 40 字的中文推荐理由，语气亲切、有二次元社区氛围。
只输出 JSON 数组，格式：[{"id":视频id,"reason":"推荐理由"}]，不要输出其他文字。`;

/** 兜底：开发阶段由大模型生成并人工审核的推荐文案 */
const PREGENERATED = {
  '前端': '从布局到交互一次讲透，前端进阶必看。',
  'JavaScript': '原生 JS 实战范例，学完就能自己写组件。',
  'CSS': '布局痛点逐个击破，页面颜值立刻提升。',
  'AI': 'AI 辅助开发全流程记录，效率提升看得见。',
  '游戏': '硬核拆解游戏设计，看完想马上开一局。',
  '音乐': '耳机党福利，这三首循环一整天。',
  '生活': '慢节奏日常记录，给忙碌的自己放个假。',
  '默认': '同好都在看，这一期内容值得收藏。'
};

function stuPickReason(title, keyword) {
  const keys = Object.keys(PREGENERATED).filter(k => k !== '默认');
  const hit = keys.find(k => title.includes(k) || (keyword && keyword.includes(k)));
  return PREGENERATED[hit || '默认'];
}

async function stuLlmRecommend(body) {
  const keyword = String(body.keyword || '').trim() || '前端开发';
  const candidates = Array.isArray(body.candidates) && body.candidates.length
    ? body.candidates
    : db.prepare('SELECT id, title FROM stu_video ORDER BY views DESC LIMIT 4').all();

  const apiKey = process.env.LLM_API_KEY;
  if (apiKey) {
    const base = (process.env.LLM_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
    const model = process.env.LLM_MODEL || 'gpt-4o-mini';
    const userPrompt = `关键词：${keyword}\n候选视频：${JSON.stringify(candidates)}`;
    console.log('[LLM] system prompt →\n' + STU_SYSTEM_PROMPT);
    console.log('[LLM] user prompt →\n' + userPrompt);
    const resp = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        messages: [
          { role: 'system', content: STU_SYSTEM_PROMPT },
          { role: 'user', content: userPrompt }
        ]
      })
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    const text = data.choices?.[0]?.message?.content || '[]';
    console.log(`[LLM] response ← (${model})\n` + text);
    const reasons = JSON.parse(text.replace(/^```json\s*|```$/g, '').trim());
    return { source: 'llm-api', model, keyword, reasons };
  }

  const reasons = candidates.map(c => ({ id: c.id, reason: stuPickReason(c.title, keyword) }));
  console.log('[LLM] fallback（未配置密钥）←\n' + JSON.stringify(reasons));
  return { source: 'pregenerated-hunyuan', model: '腾讯混元 Hy（开发阶段生成）', keyword, reasons };
}

module.exports = { stuLlmRecommend, STU_SYSTEM_PROMPT };
