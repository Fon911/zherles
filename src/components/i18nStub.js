// ВРЕМЕННАЯ ЗАГЛУШКА перевода — пока нет PR Нурали с t() и setLang (Issue №11).
// Договор тот же, что в задании: язык лежит в localStorage под ключом zh.lang ('kk' или 'ru'),
// тексты — в src/i18n/ru.json и kk.json. Когда PR Нурали слит, в моих экранах меняется
// одна строка импорта, а этот файл удаляется.
import ru from '../i18n/ru.json'
import kk from '../i18n/kk.json'

// Текущий язык. Нет браузера (тесты) или localStorage запрещён — русский.
export function getLang() {
  try {
    return globalThis.localStorage?.getItem('zh.lang') === 'kk' ? 'kk' : 'ru'
  } catch {
    return 'ru'
  }
}

// t('money.title') → строка на текущем языке. Нет казахского перевода — берём русский,
// нет и его — показываем сам ключ (так пропуск сразу виден).
// {city} в строке заменяется значением из vars: t('money.best', { city: 'Астана' }).
export function t(key, vars = {}) {
  const text = (getLang() === 'kk' && kk[key]) || ru[key] || key
  return Object.entries(vars).reduce((s, [name, value]) => s.replaceAll(`{${name}}`, value), text)
}

// Текст из данных вида { ru: '…', kk: '…' } на текущем языке.
export function pick(both) {
  if (!both) return ''
  return (getLang() === 'kk' && both.kk) || both.ru || ''
}
