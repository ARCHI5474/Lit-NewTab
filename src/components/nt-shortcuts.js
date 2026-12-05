import { LitElement, html, css } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import '@material/web/iconbutton/icon-button.js';
import '@material/web/ripple/ripple.js';
import '@material/web/focus/md-focus-ring.js';
import '@material/web/elevation/elevation.js';
import '@material/web/dialog/dialog.js';
import '@material/web/textfield/outlined-text-field.js';
import '@material/web/button/filled-button.js';
import '@material/web/button/text-button.js';
import { load, save, DEFAULT_SHORTCUTS, MAX_SHORTCUTS } from '../store.js';
import { faviconUrl, hostLabel, normalizeUrl } from '../url.js';
import { icons } from '../icons.js';
import { glowStyles, baseStyles } from '../shared-styles.js';

export class NtShortcuts extends LitElement {
  static properties = {
    _items: { state: true },
    _menu: { state: true },
    _editIndex: { state: true },
    _form: { state: true },
    _dragIndex: { state: true },
    _overIndex: { state: true },
  };

  static styles = [
    baseStyles,
    glowStyles,
    css`
      :host {
        display: block;
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(5, 116px);
        justify-content: center;
        row-gap: 4px;
      }

      @media (max-width: 640px) {
        .grid {
          grid-template-columns: repeat(3, 108px);
        }
      }

      .tile-wrap {
        position: relative;
        border-radius: var(--nt-shape-lg);
        animation: tile-in 800ms var(--nt-ease-spring) backwards calc(var(--i) * 45ms + 450ms);
        transition: transform var(--nt-dur-long) var(--nt-ease-spring), opacity var(--nt-dur-medium);
      }

      .tile-wrap.dragging {
        opacity: 0.3;
        transform: scale(0.9);
      }

      .tile-wrap.over {
        transform: scale(1.06);
      }

      @keyframes tile-in {
        from {
          opacity: 0;
          transform: translateY(20px) scale(0.7);
        }
      }

      .tile {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 100%;
        height: 116px;
        padding: 0;
        border: none;
        border-radius: var(--nt-shape-lg);
        background: none;
        color: var(--nt-ntp-text);
        text-decoration: none;
        cursor: pointer;
        outline: none;
        --md-ripple-hover-color: var(--nt-ntp-text);
        --md-ripple-pressed-color: var(--nt-ntp-text);
      }

      /* アイコン：ホバーで円 → 角丸四角にシェイプモーフ + 流光リング */
      .icon-wrap {
        position: relative;
        width: 56px;
        height: 56px;
        border-radius: 28px;
        transition: border-radius var(--nt-dur-long) var(--nt-ease-spring),
          transform var(--nt-dur-long) var(--nt-ease-spring);
        --glow-inset: -3px;
        --glow-width: 2.5px;
        --glow-speed: 3s;
        --glow-blur: 14px;
      }

      .tile:hover .icon-wrap,
      .tile:focus-visible .icon-wrap {
        border-radius: 18px;
        transform: scale(1.08);
        --glow-o: 1;
        --glow-blur-o: 0.45;
      }

      .tile:active .icon-wrap {
        transform: scale(0.94);
      }

      .icon {
        position: relative;
        display: grid;
        place-items: center;
        width: 100%;
        height: 100%;
        border-radius: inherit;
        background: var(--md-sys-color-surface-container-high);
        color: var(--md-sys-color-on-surface);
      }

      .icon img {
        width: 26px;
        height: 26px;
        transition: transform var(--nt-dur-long) var(--nt-ease-spring);
      }

      .tile:hover .icon img {
        transform: scale(1.12);
      }

      .icon .letter {
        display: none;
        font-size: 22px;
        font-weight: 500;
        color: var(--md-sys-color-primary);
      }

      .icon img.broken {
        display: none;
      }

      .icon img.broken + .letter {
        display: block;
      }

      .add .icon {
        background: var(--md-sys-color-primary-container);
        color: var(--md-sys-color-on-primary-container);
      }

      .add .icon svg {
        transition: transform var(--nt-dur-long) var(--nt-ease-spring);
      }

      .add:hover .icon svg {
        transform: rotate(90deg);
      }

      .title {
        max-width: 96px;
        margin-top: 12px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 13px;
        font-weight: 500;
        letter-spacing: 0.01em;
        text-shadow: var(--nt-ntp-text-shadow);
      }

      .more {
        position: absolute;
        top: 2px;
        right: 2px;
        --md-icon-button-icon-size: 18px;
        --md-icon-button-state-layer-height: 32px;
        --md-icon-button-state-layer-width: 32px;
        --md-icon-button-icon-color: var(--nt-ntp-text);
        --md-icon-button-hover-icon-color: var(--nt-ntp-text);
        --md-icon-button-focus-icon-color: var(--nt-ntp-text);
        width: 32px;
        height: 32px;
        opacity: 0;
        transform: scale(0.6);
        transition: opacity var(--nt-dur-short) var(--nt-ease-standard),
          transform var(--nt-dur-long) var(--nt-ease-spring);
      }

      .tile-wrap:hover .more,
      .more:focus-within,
      .more.active {
        opacity: 1;
        transform: none;
      }

      /* ---------- メニュー（M3 Menu） ---------- */
      .menu {
        position: absolute;
        top: 34px;
        right: 4px;
        z-index: 30;
        min-width: 196px;
        padding: 8px 0;
        border-radius: var(--nt-shape-sm);
        background: var(--md-sys-color-surface-container);
        color: var(--md-sys-color-on-surface);
        transform-origin: top right;
        animation: menu-in var(--nt-dur-medium) var(--nt-ease-decelerate);
        --md-elevation-level: 2;
      }

      .menu button {
        position: relative;
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        height: 48px;
        padding: 0 16px;
        border: none;
        background: none;
        color: inherit;
        text-align: left;
        font-size: 14px;
        cursor: pointer;
        outline: none;
      }

      .menu button svg {
        color: var(--md-sys-color-on-surface-variant);
      }

      @keyframes menu-in {
        from {
          opacity: 0;
          transform: scale(0.85, 0.6);
        }
      }

      /* ---------- ダイアログ ---------- */
      md-dialog {
        --md-dialog-container-color: var(--md-sys-color-surface-container-high);
        --md-dialog-container-shape: var(--nt-shape-xl);
        max-width: min(400px, 92vw);
        width: 100%;
      }

      .dialog-icon {
        color: var(--md-sys-color-primary);
      }

      form {
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding-top: 4px;
      }

      md-outlined-text-field {
        width: 100%;
        --md-outlined-text-field-container-shape: var(--nt-shape-sm);
      }
    `,
  ];

  constructor() {
    super();
    this._items = load('shortcuts', DEFAULT_SHORTCUTS);
    this._menu = -1;
    this._editIndex = -1;
    this._form = { title: '', url: '' };
    this._dragIndex = -1;
    this._overIndex = -1;
    this._onDocClick = () => (this._menu = -1);
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('click', this._onDocClick);
  }

  disconnectedCallback() {
    document.removeEventListener('click', this._onDocClick);
    super.disconnectedCallback();
  }

  get _dialog() {
    return this.renderRoot.querySelector('md-dialog');
  }

  _persist(items) {
    this._items = items;
    save('shortcuts', items);
  }

  async _openDialog(index) {
    this._editIndex = index;
    this._form = index >= 0 ? { ...this._items[index] } : { title: '', url: '' };
    this._menu = -1;
    await this.updateComplete;
    this._dialog.show();
  }

  _submit(e) {
    e?.preventDefault();
    const url = normalizeUrl(this._form.url);
    if (!url) return;
    const item = { title: this._form.title.trim() || hostLabel(url), url };
    const items = [...this._items];
    if (this._editIndex >= 0) items[this._editIndex] = item;
    else items.push(item);
    this._persist(items);
    this._dialog.close();
  }

  _remove(index) {
    this._persist(this._items.filter((_, i) => i !== index));
    this._menu = -1;
  }

  _move(from, to) {
    if (from < 0 || from === to) return;
    const items = [...this._items];
    const [moved] = items.splice(from, 1);
    items.splice(to, 0, moved);
    this._persist(items);
  }

  _renderTile(s, i) {
    const classes = [this._dragIndex === i && 'dragging', this._overIndex === i && this._dragIndex !== i && 'over']
      .filter(Boolean)
      .join(' ');
    return html`
      <div
        class="tile-wrap ${classes}"
        style=${styleMap({ '--i': i })}
        draggable="true"
        @dragstart=${(e) => {
          this._dragIndex = i;
          this._menu = -1;
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/uri-list', s.url);
        }}
        @dragover=${(e) => {
          if (this._dragIndex < 0) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
          this._overIndex = i;
        }}
        @dragleave=${() => this._overIndex === i && (this._overIndex = -1)}
        @drop=${(e) => {
          e.preventDefault();
          this._move(this._dragIndex, i);
        }}
        @dragend=${() => {
          this._dragIndex = -1;
          this._overIndex = -1;
        }}
      >
        <a class="tile" href=${s.url} title=${s.title} draggable="false">
          <md-focus-ring></md-focus-ring>
          <md-ripple></md-ripple>
          <span class="icon-wrap">
            <span class="glow-blur"></span>
            <span class="icon">
              <img
                src=${faviconUrl(s.url)}
                alt=""
                draggable="false"
                @load=${(e) => e.target.classList.remove('broken')}
                @error=${(e) => e.target.classList.add('broken')}
              />
              <span class="letter">${(s.title || '?').charAt(0).toUpperCase()}</span>
            </span>
            <span class="glow-ring"></span>
          </span>
          <span class="title">${s.title}</span>
        </a>
        <md-icon-button
          class="more ${this._menu === i ? 'active' : ''}"
          title="その他の操作"
          aria-label="その他の操作"
          @click=${(e) => {
            e.stopPropagation();
            this._menu = this._menu === i ? -1 : i;
          }}
        >
          ${icons.moreVert(18)}
        </md-icon-button>
        ${this._menu === i
          ? html`<div class="menu" role="menu" @click=${(e) => e.stopPropagation()}>
              <md-elevation></md-elevation>
              <button role="menuitem" @click=${() => this._openDialog(i)}>
                <md-ripple></md-ripple><md-focus-ring inward></md-focus-ring>${icons.edit(20)}ショートカットを編集
              </button>
              <button role="menuitem" @click=${() => this._remove(i)}>
                <md-ripple></md-ripple><md-focus-ring inward></md-focus-ring>${icons.close(20)}削除
              </button>
            </div>`
          : ''}
      </div>
    `;
  }

  render() {
    const editing = this._editIndex >= 0;
    const valid = !!normalizeUrl(this._form.url);

    return html`
      <div class="grid">
        ${repeat(
          this._items,
          (s) => s.url + '|' + s.title,
          (s, i) => this._renderTile(s, i)
        )}
        ${this._items.length < MAX_SHORTCUTS
          ? html`<div class="tile-wrap" style=${styleMap({ '--i': this._items.length })}>
              <button class="tile add" @click=${() => this._openDialog(-1)}>
                <md-focus-ring></md-focus-ring>
                <md-ripple></md-ripple>
                <span class="icon-wrap">
                  <span class="glow-blur"></span>
                  <span class="icon">${icons.add(26)}</span>
                  <span class="glow-ring"></span>
                </span>
                <span class="title">ショートカットを追加</span>
              </button>
            </div>`
          : ''}
      </div>

      <md-dialog>
        <span slot="icon" class="dialog-icon">${editing ? icons.edit(24) : icons.add(24)}</span>
        <div slot="headline">${editing ? 'ショートカットを編集' : 'ショートカットを追加'}</div>
        <form
          slot="content"
          @submit=${this._submit}
          @keydown=${(e) => e.key === 'Enter' && valid && this._submit(e)}
        >
          <md-outlined-text-field
            label="名前"
            .value=${this._form.title}
            @input=${(e) => (this._form = { ...this._form, title: e.target.value })}
          ></md-outlined-text-field>
          <md-outlined-text-field
            label="URL"
            inputmode="url"
            placeholder="example.com"
            .value=${this._form.url}
            @input=${(e) => (this._form = { ...this._form, url: e.target.value })}
          ></md-outlined-text-field>
        </form>
        <div slot="actions">
          <md-text-button @click=${() => this._dialog.close()}>キャンセル</md-text-button>
          <md-filled-button ?disabled=${!valid} @click=${() => this._submit()}>完了</md-filled-button>
        </div>
      </md-dialog>
    `;
  }
}

customElements.define('nt-shortcuts', NtShortcuts);
