const PREFIX = 'lit-newtab:';

/** localStorage から JSON を読み込む */
export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

/** localStorage に JSON を保存する（容量超過時は例外を投げる） */
export function save(key, value) {
  localStorage.setItem(PREFIX + key, JSON.stringify(value));
}

export const DEFAULT_SETTINGS = {
  theme: 'system', // 'light' | 'dark' | 'system'
  background: 'glow', // BACKGROUNDS の id または 'custom'
  customImage: '',
  showShortcuts: true,
  effects: true, // 流光アニメーション
  geminiKey: '', // Google AI Studio の API キー（この端末の localStorage のみに保存）
  geminiModel: 'gemini-flash-latest',
  geminiGrounding: true, // Google 検索でグラウンディング
};

export const DEFAULT_SHORTCUTS = [
  { title: 'YouTube', url: 'https://www.youtube.com/' },
  { title: 'Gmail', url: 'https://mail.google.com/' },
  { title: 'Google マップ', url: 'https://maps.google.com/' },
  { title: 'Wikipedia', url: 'https://ja.wikipedia.org/' },
  { title: 'GitHub', url: 'https://github.com/' },
  { title: 'Amazon', url: 'https://www.amazon.co.jp/' },
];

export const MAX_SHORTCUTS = 10;

export const BACKGROUNDS = [
  { id: 'glow', label: 'Google グロー', value: '', ambient: true },
  { id: 'none', label: 'なし', value: '' },
  { id: 'ocean', label: 'オーシャン', value: 'linear-gradient(135deg, #2193b0 0%, #6dd5ed 100%)' },
  { id: 'sunset', label: 'サンセット', value: 'linear-gradient(135deg, #ff7e5f 0%, #feb47b 100%)' },
  { id: 'violet', label: 'バイオレット', value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
  { id: 'forest', label: 'フォレスト', value: 'linear-gradient(135deg, #134e5e 0%, #71b280 100%)' },
  { id: 'night', label: 'ナイト', value: 'linear-gradient(160deg, #0f2027 0%, #203a43 50%, #2c5364 100%)' },
  { id: 'peach', label: 'ピーチ', value: 'linear-gradient(135deg, #e96f92 0%, #f5b3c0 100%)' },
  {
    id: 'aurora',
    label: 'オーロラ',
    value:
      'radial-gradient(circle at 20% 20%, #43cea2 0%, transparent 50%), radial-gradient(circle at 80% 30%, #185a9d 0%, transparent 55%), radial-gradient(circle at 50% 90%, #7f00ff 0%, transparent 60%), linear-gradient(#0b1026, #0b1026)',
  },
];
