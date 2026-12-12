// Солнце — логотип «Жерлес» (Ф5). Тот же рисунок, что public/sun.svg (значок вкладки).
// Цвет берёт от текста вокруг (currentColor), поэтому красится через CSS: color: var(--c-primary).
// Картинка-украшение: рядом всегда написано «Жерлес», поэтому для экранной читалки она скрыта.
const RAYS = 'M51 32L59 32M45.4 45.4L51.1 51.1M32 51L32 59M18.6 45.4L12.9 51.1M13 32L5 32M18.6 18.6L12.9 12.9M32 13L32 5M45.4 18.6L51.1 12.9'

export default function Sun({ size = 40 }) {
  return (
    <svg className="sun" viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" focusable="false">
      <circle cx="32" cy="32" r="12" fill="currentColor" />
      <path d={RAYS} stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}
