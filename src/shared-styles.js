import { css } from 'lit';

/**
 * Google 流光（Glow）エフェクト共通スタイル
 *
 * 使い方：親要素（position: relative / border-radius 指定）の中に
 *   <span class="glow-blur"></span>  … 背面のぼかし光（サーフェスより前に置く）
 *   <span class="glow-ring"></span>  … 回転するグラデーションの縁取り
 * を置き、--glow-o（ring）/ --glow-blur-o（blur）で強さを制御する。
 */
export const glowStyles = css`
  @keyframes nt-spin {
    to {
      --nt-angle: 360deg;
    }
  }

  .glow-ring,
  .glow-blur {
    position: absolute;
    inset: var(--glow-inset, 0);
    border-radius: inherit;
    background: conic-gradient(from var(--nt-angle), var(--nt-glow-stops));
    animation: nt-spin var(--glow-speed, 4s) linear infinite;
    animation-play-state: var(--nt-anim-play);
    pointer-events: none;
    transition: opacity var(--nt-dur-long) var(--nt-ease-standard);
  }

  .glow-ring {
    padding: var(--glow-width, 2px);
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
    opacity: calc(var(--glow-o, 0) * var(--nt-glow-strength));
  }

  .glow-blur {
    filter: blur(var(--glow-blur, 18px));
    opacity: calc(var(--glow-blur-o, 0) * var(--nt-glow-strength));
  }
`;

/** M3 のステートレイヤー付きボタンの基本 */
export const baseStyles = css`
  :host {
    font-family: var(--md-ref-typeface-plain);
  }

  button {
    font: inherit;
  }

  svg {
    display: block;
    flex: none;
  }

  md-icon-button {
    --md-icon-button-icon-color: var(--md-sys-color-on-surface-variant);
    --md-icon-button-hover-icon-color: var(--md-sys-color-on-surface);
    --md-icon-button-focus-icon-color: var(--md-sys-color-on-surface);
    --md-icon-button-pressed-icon-color: var(--md-sys-color-on-surface);
  }
`;
