import { LitElement, html, css } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import '@material/web/iconbutton/icon-button.js';
import '@material/web/ripple/ripple.js';
import '@material/web/focus/md-focus-ring.js';
import '@material/web/switch/switch.js';
import '@material/web/textfield/outlined-text-field.js';
import { BACKGROUNDS } from '../store.js';
import { icons } from '../icons.js';
import { glowStyles, baseStyles } from '../shared-styles.js';

const THEMES = [
  ['light', 'ライト'],
  ['dark', 'ダーク'],
  ['system', 'システム'],
];

/** 画像を縮小して JPEG の data URL にする（localStorage の容量対策） */
function resizeImage(file, maxSize = 1920, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const src = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(src);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(src);
      reject(new Error('画像を読み込めませんでした'));
    };
    img.src = src;
  });
}

export class NtCustomizePanel extends LitElement {
  static properties = {
    open: { type: Boolean, reflect: true },
    settings: { attribute: false },
  };

  static styles = [
    baseStyles,
    glowStyles,
    css`
      :host {
        position: fixed;
        inset: 0;
        z-index: 100;
        pointer-events: none;
      }

      :host([open]) {
        pointer-events: auto;
      }

      .scrim {
        position: absolute;
        inset: 0;
        background: color-mix(in srgb, var(--md-sys-color-scrim) 32%, transparent);
        opacity: 0;
        transition: opacity var(--nt-dur-medium) var(--nt-ease-standard);
      }

      :host([open]) .scrim {
        opacity: 1;
      }

      /* ---------- M3 モーダル サイドシート ---------- */
      aside {
        position: absolute;
        top: 8px;
        right: 8px;
        bottom: 8px;
        display: flex;
        flex-direction: column;
        width: min(380px, calc(100vw - 16px));
        border-radius: var(--nt-shape-xl);
        background: var(--md-sys-color-surface-container-low);
        color: var(--md-sys-color-on-surface);
        box-shadow: 0 8px 12px 6px rgba(0, 0, 0, 0.15), 0 4px 4px rgba(0, 0, 0, 0.3);
        overflow: hidden;
        transform: translateX(calc(100% + 24px));
        visibility: hidden;
        transition: transform var(--nt-dur-medium) var(--nt-ease-accelerate), visibility 0s linear var(--nt-dur-medium);
      }

      :host([open]) aside {
        transform: none;
        visibility: visible;
        transition: transform var(--nt-dur-long) var(--nt-ease-decelerate), visibility 0s;
      }

      /* 上端に細い流光ライン */
      .flow-line {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: linear-gradient(90deg, var(--nt-glow-stops), var(--g-blue), #9b72cb);
        background-size: 200% 100%;
        animation: flow 4s linear infinite;
        animation-play-state: var(--nt-anim-play);
        opacity: calc(0.25 + 0.75 * var(--nt-glow-strength));
      }

      @keyframes flow {
        to {
          background-position: -200% 0;
        }
      }

      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 20px 12px 12px 24px;
      }

      h2 {
        margin: 0;
        font-family: var(--md-ref-typeface-brand);
        font-size: 22px;
        font-weight: 400;
      }

      .body {
        flex: 1;
        overflow-y: auto;
        padding: 0 16px 24px;
      }

      section {
        margin-top: 8px;
        padding: 16px;
        border-radius: var(--nt-shape-xl);
        background: var(--md-sys-color-surface-container);
      }

      :host([open]) section {
        animation: section-in 600ms var(--nt-ease-spring) backwards calc(var(--i) * 60ms + 120ms);
      }

      @keyframes section-in {
        from {
          opacity: 0;
          transform: translateX(32px);
        }
      }

      h3 {
        margin: 0 0 14px;
        font-size: 14px;
        font-weight: 500;
        color: var(--md-sys-color-on-surface-variant);
        letter-spacing: 0.01em;
      }

      /* ---------- コネクテッド ボタングループ（M3 Expressive） ---------- */
      .group {
        display: flex;
        gap: 2px;
      }

      .group button {
        position: relative;
        flex: 1;
        height: 44px;
        border: none;
        border-radius: 8px;
        background: var(--md-sys-color-surface-container-highest);
        color: var(--md-sys-color-on-surface-variant);
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        outline: none;
        transition: border-radius var(--nt-dur-long) var(--nt-ease-spring),
          background-color var(--nt-dur-medium) var(--nt-ease-standard), color var(--nt-dur-medium);
      }

      .group button:first-child {
        border-radius: 22px 8px 8px 22px;
      }

      .group button:last-child {
        border-radius: 8px 22px 22px 8px;
      }

      .group button.selected {
        border-radius: 22px;
        background: var(--md-sys-color-primary);
        color: var(--md-sys-color-on-primary);
        --md-ripple-hover-color: var(--md-sys-color-on-primary);
        --md-ripple-pressed-color: var(--md-sys-color-on-primary);
      }

      .group button:active {
        border-radius: 12px;
      }

      /* ---------- 背景スウォッチ（選択でシェイプモーフ） ---------- */
      .swatches {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 12px;
      }

      .swatch {
        position: relative;
        display: grid;
        place-items: center;
        aspect-ratio: 1;
        padding: 0;
        border: 1px solid var(--md-sys-color-outline-variant);
        border-radius: var(--nt-shape-lg);
        background-size: cover;
        background-position: center;
        color: var(--md-sys-color-on-surface-variant);
        cursor: pointer;
        outline: none;
        transition: border-radius var(--nt-dur-long) var(--nt-ease-spring),
          transform var(--nt-dur-long) var(--nt-ease-spring);
      }

      .swatch:hover {
        transform: scale(1.05);
      }

      .swatch.selected {
        border-radius: 50%;
        border-color: transparent;
        box-shadow: 0 0 0 3px var(--md-sys-color-surface-container), 0 0 0 5px var(--md-sys-color-primary);
      }

      .swatch .check {
        display: grid;
        place-items: center;
        width: 26px;
        height: 26px;
        border-radius: 50%;
        background: var(--md-sys-color-primary);
        color: var(--md-sys-color-on-primary);
        animation: pop-in var(--nt-dur-long) var(--nt-ease-spring);
      }

      @keyframes pop-in {
        from {
          transform: scale(0);
        }
      }

      /* グロー見本：回る流光 */
      .swatch.glow {
        overflow: hidden;
        background: var(--md-sys-color-surface);
      }

      .swatch.glow .glow-blur {
        inset: 30% -10% -40%;
        --glow-blur-o: 0.9;
        --glow-blur: 10px;
        --glow-speed: 5s;
        border-radius: 50%;
      }

      .swatch.glow .check {
        position: relative;
      }

      .swatch input {
        display: none;
      }

      .url-field {
        width: 100%;
        margin-top: 16px;
        --md-outlined-text-field-container-shape: var(--nt-shape-md);
      }

      /* ---------- スイッチ行 ---------- */
      .row {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        min-height: 56px;
        padding: 0 4px;
        font-size: 15px;
        cursor: pointer;
      }

      .row small {
        display: block;
        margin-top: 2px;
        font-size: 12px;
        color: var(--md-sys-color-on-surface-variant);
      }

      .row + .row {
        border-top: 1px solid var(--md-sys-color-outline-variant);
      }
    `,
  ];

  constructor() {
    super();
    this.open = false;
    this.settings = {};
    this._onKeyDown = (e) => {
      if (this.open && e.key === 'Escape') this._close();
    };
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('keydown', this._onKeyDown);
  }

  disconnectedCallback() {
    document.removeEventListener('keydown', this._onKeyDown);
    super.disconnectedCallback();
  }

  _emit(patch) {
    this.dispatchEvent(new CustomEvent('settings-change', { detail: patch, bubbles: true, composed: true }));
  }

  _close() {
    this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
  }

  async _onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await resizeImage(file);
      this._emit({ background: 'custom', customImage: dataUrl });
    } catch (err) {
      alert(err.message);
    }
  }

  _onUrlChange(e) {
    const v = e.target.value.trim();
    if (v) this._emit({ background: 'custom', customImage: v });
  }

  _renderSwatch(b) {
    const selected = this.settings.background === b.id;
    const check = selected ? html`<span class="check">${icons.check(18)}</span>` : '';
    return html`<button
      class="swatch ${selected ? 'selected' : ''} ${b.ambient ? 'glow' : ''}"
      title=${b.label}
      aria-label=${b.label}
      aria-pressed=${selected}
      style=${styleMap(b.ambient ? {} : { background: b.value || 'var(--md-sys-color-surface)' })}
      @click=${() => this._emit({ background: b.id })}
    >
      <md-focus-ring></md-focus-ring>
      ${b.ambient ? html`<span class="glow-blur"></span>` : ''} ${check}
    </button>`;
  }

  render() {
    const s = this.settings;
    const customIsUrl = s.customImage && !s.customImage.startsWith('data:');

    return html`
      <div class="scrim" @click=${this._close}></div>
      <aside role="dialog" aria-label="このページをカスタマイズ" aria-hidden=${!this.open}>
        <div class="flow-line"></div>
        <div class="head">
          <h2>カスタマイズ</h2>
          <md-icon-button title="閉じる" aria-label="閉じる" @click=${this._close}>${icons.close(24)}</md-icon-button>
        </div>

        <div class="body">
          <section style="--i: 0">
            <h3>モード</h3>
            <div class="group" role="group" aria-label="モード">
              ${THEMES.map(
                ([value, label]) => html`<button
                  class=${s.theme === value ? 'selected' : ''}
                  aria-pressed=${s.theme === value}
                  @click=${() => this._emit({ theme: value })}
                >
                  <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${label}
                </button>`
              )}
            </div>
          </section>

          <section style="--i: 1">
            <h3>背景</h3>
            <div class="swatches">
              ${BACKGROUNDS.map((b) => this._renderSwatch(b))}
              ${s.customImage
                ? html`<button
                    class="swatch ${s.background === 'custom' ? 'selected' : ''}"
                    title="カスタム画像"
                    aria-label="カスタム画像"
                    style=${styleMap({ backgroundImage: `url(${JSON.stringify(s.customImage)})` })}
                    @click=${() => this._emit({ background: 'custom' })}
                  >
                    <md-focus-ring></md-focus-ring>
                    ${s.background === 'custom' ? html`<span class="check">${icons.check(18)}</span>` : ''}
                  </button>`
                : ''}
              <label class="swatch" title="画像をアップロード" aria-label="画像をアップロード">
                <md-ripple></md-ripple>
                ${icons.upload(24)}
                <input type="file" accept="image/*" @change=${this._onFile} />
              </label>
            </div>
            <md-outlined-text-field
              class="url-field"
              type="url"
              label="画像の URL"
              placeholder="https://…"
              supporting-text="貼り付けて Enter で適用"
              .value=${customIsUrl ? s.customImage : ''}
              @change=${this._onUrlChange}
            ></md-outlined-text-field>
          </section>

          <section style="--i: 2">
            <h3>表示</h3>
            <label class="row">
              <span>ショートカットを表示</span>
              <md-switch
                icons
                ?selected=${!!s.showShortcuts}
                @change=${(e) => this._emit({ showShortcuts: e.target.selected })}
              ></md-switch>
            </label>
            <label class="row">
              <span>
                流光アニメーション
                <small>検索ボックスやアイコンを流れる Google カラーの光</small>
              </span>
              <md-switch
                icons
                ?selected=${!!s.effects}
                @change=${(e) => this._emit({ effects: e.target.selected })}
              ></md-switch>
            </label>
          </section>
        </div>
      </aside>
    `;
  }
}

customElements.define('nt-customize-panel', NtCustomizePanel);
