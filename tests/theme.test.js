// theme.css (Ф1): 1) имена токенов — договор с Нурали, их не меняем;
// 2) текст хорошо читается — контраст текста с его фоном не меньше 4.5 (правило WCAG AA).
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

// Читаем файл и убираем комментарии /* … */, чтобы слова в них не мешали
const css = readFileSync(new URL('../src/styles/theme.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

// Все блоки :root { … }: первый — телефон, второй — компьютер (внутри @media)
const blocks = [...css.matchAll(/:root\s*\{([^}]*)\}/g)].map((m) => m[1])

// Блок текста → { '--c-bg': '#ffffff', … }
function readVars(block) {
  const vars = {}
  for (const m of block.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) vars[m[1]] = m[2].trim()
  return vars
}

const phone = readVars(blocks[0])
const desktop = readVars(blocks[1] ?? '')

// Имена из каркаса Никиты — ровно эти, не больше и не меньше
const NAMES = [
  '--font',
  '--fs-caption', '--lh-caption', '--fs-body', '--lh-body', '--fs-lead', '--lh-lead',
  '--fs-h2', '--lh-h2', '--fs-h1', '--lh-h1', '--fs-num', '--lh-num',
  '--c-bg', '--c-surface', '--c-text', '--c-text-2', '--c-primary', '--c-primary-press',
  '--c-selected-bg', '--c-accent', '--c-ok', '--c-ok-bg', '--c-warn-text', '--c-warn-bg',
  '--c-error', '--c-error-bg', '--c-border-input', '--c-divider', '--c-disabled-text', '--c-disabled-bg',
  '--sp-1', '--sp-2', '--sp-3', '--sp-4', '--sp-5', '--sp-6',
  '--r-sm', '--r-md', '--r-pill', '--tap', '--col',
]

// Яркость цвета #rrggbb по формуле WCAG: от 0 (чёрный) до 1 (белый)
function luminance(hex) {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// Контраст двух цветов: от 1 (одинаковые) до 21 (чёрный на белом)
function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

describe('theme.css: имена — договор с Нурали', () => {
  it('все имена каркаса на месте и новых нет', () => {
    expect(Object.keys(phone).sort()).toEqual([...NAMES].sort())
  })

  it('блок для компьютера меняет только существующие имена', () => {
    for (const name of Object.keys(desktop)) expect(NAMES).toContain(name)
  })

  it('все цвета записаны как #rrggbb', () => {
    for (const name of NAMES.filter((n) => n.startsWith('--c-'))) expect(phone[name]).toMatch(/^#[0-9a-f]{6}$/i)
  })
})

describe('theme.css: текст читается — контраст не меньше 4.5', () => {
  // [цвет текста, цвет фона, где так бывает]
  const PAIRS = [
    ['--c-text', '--c-bg', 'основной текст'],
    ['--c-text', '--c-surface', 'текст в карточке'],
    ['--c-text-2', '--c-bg', 'подпись на фоне страницы'],
    ['--c-text-2', '--c-surface', 'подпись в карточке'],
    ['--c-surface', '--c-primary', 'текст на синей кнопке'],
    ['--c-surface', '--c-primary-press', 'текст на нажатой кнопке'],
    ['--c-primary', '--c-bg', 'ссылка на фоне страницы'],
    ['--c-primary', '--c-surface', 'ссылка в карточке и белая кнопка'],
    ['--c-primary-press', '--c-surface', 'белая кнопка в синей шапке «Старта»'],
    ['--c-primary', '--c-selected-bg', 'синий на выбранной плитке'],
    ['--c-text', '--c-selected-bg', 'текст на плашке «информация»'],
    ['--c-ok', '--c-ok-bg', 'плашка «готово»'],
    ['--c-warn-text', '--c-warn-bg', 'плашка «внимание»'],
    ['--c-error', '--c-error-bg', 'плашка «ошибка»'],
    ['--c-error', '--c-surface', '«не хватает» в карточке города'],
    ['--c-disabled-text', '--c-disabled-bg', 'неактивная кнопка'],
  ]

  for (const [text, bg, where] of PAIRS) {
    it(`${where}: ${text} на ${bg}`, () => {
      expect(contrast(phone[text], phone[bg])).toBeGreaterThanOrEqual(4.5)
    })
  }

  it('сама проверка считает верно: чёрный на белом = 21', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5)
  })
})
