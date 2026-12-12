import { useSyncExternalStore } from 'react' // React узнаёт, когда сменился язык.
import ru from './ru.json'
import kk from './kk.json'

const texts = { ru, kk } // Два словаря с одинаковыми ключами.
const listeners = new Set() // Здесь React оставляет функции обновления экрана.
let language = 'ru' // При первом посещении открываем русский.

try {
  if (typeof window !== 'undefined' && window.localStorage.getItem('zh.lang') === 'kk')
    language = 'kk'
} catch {
  // Даже если браузер запретил хранение, переключатель работает в памяти.
}

function updateDocument() {
  if (typeof document !== 'undefined') document.documentElement.lang = language
}
updateDocument() // Экранная читалка сразу получает правильное произношение.

export function getLang() {
  return language
}

function subscribe(refresh) {
  listeners.add(refresh) // Подписываем открытый экран.
  return () => listeners.delete(refresh) // Отписываем при уходе.
}

export function useLang() {
  return useSyncExternalStore(subscribe, getLang, getLang)
}

export function setLang(code) {
  if (!(code === 'kk' || code === 'ru')) return // Других словарей нет.
  language = code
  updateDocument()
  try {
    localStorage.setItem('zh.lang', code) // Сохраняем только код языка.
  } catch {
    // Если запись недоступна, язык действует до перезагрузки.
  }
  listeners.forEach((refresh) => refresh()) // Обновляем подписи, оставляя ответы на месте.
}

export function t(key, values = {}) {
  const text = texts[language][key] || ru[key] || key // Пропущенный перевод не ломает экран.
  return text.replace(/\{(\w+)\}/g, (token, name) => values[name] ?? token) // Вставляем числа в текст.
}

export function pick(field) {
  return field?.[language] || field?.ru || '' // Название из JSON с данными о профессии.
}
