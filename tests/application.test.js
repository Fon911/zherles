import { it, afterEach, expect, vi } from 'vitest'
import { readApplication, saveApplication, isTemporary, removeApplication, clearTemporaryApplication } from '../src/logic/application.js'
import { eraseMyData } from '../src/logic/eraseMyData.js'

const sample = { code: 'B234CDEF', slotId: 'demo-a1-s2', grade: '8', ids: ['q4'] }

function storage() {
  const map = new Map()
  vi.stubGlobal('localStorage', {
    get length() { return map.size },
    key: i => [...map.keys()][i],
    setItem: (key, value) => map.set(key, value),
    getItem: key => map.get(key) ?? null,
    removeItem: key => map.delete(key),
  })
  return map
}

afterEach(() => {
  vi.unstubAllGlobals()
  clearTemporaryApplication()
})

it('открытие формы сохраняет только выбор, отметка об отправке ставится отдельно', () => {
  storage()
  expect(saveApplication({ ...sample, extra: 'лишнее' })).toBe(true)
  expect(readApplication()).toEqual({ ...sample, sent: false })
  saveApplication({ ...sample, sent: true })
  expect(readApplication().sent).toBe(true)
  expect(removeApplication()).toBe(true)
  expect(readApplication()).toBeNull()
})

it('привязка к школе и удаление через экран безопасности', () => {
  const store = storage()
  saveApplication(sample)
  vi.stubGlobal('location', { search: '?s=krg-pilot' })
  expect(readApplication()).toBeNull()
  expect(eraseMyData()).toBe(1)
  expect(store.size).toBe(0)
})

it('битые данные и неизвестные вопросы не проходят', () => {
  storage().set('zh.request.demo', '{')
  expect(readApplication()).toBeNull()
  expect(saveApplication({ ...sample, ids: ['q18'] })).toBe(false)
})

it('при недоступном хранилище работает до перезагрузки и стирается', () => {
  vi.stubGlobal('localStorage', undefined)
  expect(saveApplication(sample)).toBe(false)
  expect(isTemporary()).toBe(true)
  expect(readApplication().code).toBe(sample.code)
  clearTemporaryApplication()
  expect(readApplication()).toBeNull()
})
