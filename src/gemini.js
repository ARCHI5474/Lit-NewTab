/**
 * Gemini API（Google AI Studio の API キー）をブラウザから直接呼び出す軽量クライアント
 * https://ai.google.dev/api
 */
const BASE = 'https://generativelanguage.googleapis.com/v1beta';

export const DEFAULT_MODEL = 'gemini-flash-latest';

const SYSTEM_INSTRUCTION = `あなたは検索サイト「PasideaSearch」に組み込まれた AI アシスタントです。
- ユーザーの言語で回答してください（基本は日本語）。
- まず結論を簡潔に述べ、必要に応じて見出し・箇条書き・表・コードブロックなどの Markdown で整理してください。
- 不確かな情報は推測であることを明示してください。`;

async function readError(res) {
  try {
    const data = await res.json();
    return data?.error?.message || `${res.status} ${res.statusText}`;
  } catch {
    return `${res.status} ${res.statusText}`;
  }
}

/**
 * 回答をストリーミングで取得する
 * @param {object} opts
 * @param {string} opts.apiKey
 * @param {string} opts.model
 * @param {{role: 'user'|'model', text: string}[]} opts.messages 会話履歴
 * @param {boolean} opts.grounding Google 検索によるグラウンディング
 * @param {AbortSignal} opts.signal
 * @param {(text: string) => void} opts.onText 追記されたテキスト
 * @param {(sources: {uri: string, title: string}[]) => void} opts.onSources
 */
export async function streamGemini({ apiKey, model, messages, grounding, signal, onText, onSources }) {
  const body = {
    contents: messages.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
    systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
  };
  if (grounding) body.tools = [{ google_search: {} }];

  const res = await fetch(`${BASE}/models/${encodeURIComponent(model || DEFAULT_MODEL)}:streamGenerateContent?alt=sse`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) throw new Error(await readError(res));

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  const sources = new Map();
  let buffer = '';

  const handle = (line) => {
    if (!line.startsWith('data:')) return;
    const json = line.slice(5).trim();
    if (!json) return;
    const data = JSON.parse(json);
    const cand = data.candidates?.[0];
    const text = (cand?.content?.parts ?? [])
      .filter((p) => p.text && !p.thought)
      .map((p) => p.text)
      .join('');
    if (text) onText(text);

    const chunks = cand?.groundingMetadata?.groundingChunks ?? [];
    let added = false;
    for (const c of chunks) {
      if (c.web?.uri && !sources.has(c.web.uri)) {
        sources.set(c.web.uri, { uri: c.web.uri, title: c.web.title || c.web.uri });
        added = true;
      }
    }
    if (added) onSources([...sources.values()]);

    if (cand?.finishReason === 'SAFETY') onText('\n\n> ⚠️ 安全上の理由により回答が中断されました。');
  };

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop();
    lines.forEach(handle);
  }
  if (buffer) handle(buffer);
}

/** generateContent に対応した Gemini モデル一覧を取得する */
export async function listModels(apiKey) {
  const res = await fetch(`${BASE}/models?pageSize=200`, { headers: { 'x-goog-api-key': apiKey } });
  if (!res.ok) throw new Error(await readError(res));
  const data = await res.json();
  return (data.models ?? [])
    .filter((m) => m.supportedGenerationMethods?.includes('generateContent') && /gemini/i.test(m.name))
    .map((m) => ({ id: m.name.replace(/^models\//, ''), label: m.displayName || m.name }))
    .sort((a, b) => a.id.localeCompare(b.id));
}
