// Роутер на хэше.
// Адрес вида  …/zherles/#/path/electrician  превращается в  { name: 'path', params: { id: 'electrician' } }.
//
// Почему хэш, а не обычные адреса: GitHub Pages отдаёт только готовые файлы.
// Часть после # на сервер не уходит, поэтому любая страница открывается по прямой ссылке,
// а кнопка «назад» на Android работает сама.

import { useEffect, useState } from 'react'

export const ROUTES = [
  { name: 'start', pattern: '/' }, //            Э1
  { name: 'questions', pattern: '/q' }, //       Э2
  { name: 'paths', pattern: '/paths' }, //       Э3
  { name: 'path', pattern: '/path/:id' }, //     Э4
  { name: 'join', pattern: '/join/:adultId' }, // Э5
  { name: 'my', pattern: '/my' }, //             Э6
  { name: 'safety', pattern: '/safety' }, //     Э7
]

// Чистая функция: строка хэша → { name, params }. Проверяется тестом tests/router.test.js.
export function parseHash(hash) {
  const raw = String(hash ?? '').replace(/^#/, '')
  const pathOnly = raw.split('?')[0]
  const parts = pathOnly.split('/').filter(Boolean)

  for (const route of ROUTES) {
    const want = route.pattern.split('/').filter(Boolean)
    if (want.length !== parts.length) continue

    const params = {}
    let ok = true
    for (let i = 0; i < want.length; i++) {
      if (want[i].startsWith(':')) {
        try {
          params[want[i].slice(1)] = decodeURIComponent(parts[i])
        } catch {
          ok = false // битая ссылка вроде %E0 — не падаем, а показываем «не найдено»
        }
      } else if (want[i] !== parts[i]) {
        ok = false
      }
      if (!ok) break
    }
    if (ok) return { name: route.name, params }
  }
  return { name: 'notFound', params: {} }
}

// Хук для React: текущий экран, обновляется при смене хэша.
export function useRoute() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash))

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange) // уборка при выходе
  }, [])

  return route
}

// Перейти на экран из кода: go('/paths')
export function go(path) {
  window.location.hash = path
}
