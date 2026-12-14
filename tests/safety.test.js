// Э7 (Ф3): «Стереть мои данные» удаляет только ключи сайта — те, что начинаются на «zh.».
import { describe, it, expect } from 'vitest'
import { eraseMyData } from '../src/logic/eraseMyData.js'
import ru from '../src/i18n/ru.json'
import kk from '../src/i18n/kk.json'

// Маленький «localStorage» для теста: те же length, key(), removeItem()
function fakeStorage(data) {
  const store = { ...data }
  return {
    get length() { return Object.keys(store).length },
    key: (i) => Object.keys(store)[i] ?? null,
    removeItem: (k) => { delete store[k] },
    keys: () => Object.keys(store),
  }
}

describe('eraseMyData: стереть мои данные', () => {
  it('удаляет все zh.* и не трогает чужие ключи', () => {
    const s = fakeStorage({ 'zh.lang': 'kk', 'zh.answers': '{}', 'zh.request': '{}', 'other.site': '1', zhx: '2' })
    expect(eraseMyData(s)).toBe(3)
    expect(s.keys()).toEqual(['other.site', 'zhx'])
  })

  it('нечего стирать — 0', () => {
    expect(eraseMyData(fakeStorage({ a: '1' }))).toBe(0)
  })

  it('отличает пустое хранилище от отказа в удалении', () => {
    let failed = false
    const onError = () => { failed = true }
    eraseMyData(fakeStorage({}), onError)
    expect(failed).toBe(false)
    const locked = fakeStorage({ 'zh.answers': '{}' })
    locked.removeItem = () => { throw new Error('SecurityError') }
    eraseMyData(locked, onError)
    expect(failed).toBe(true)
  })

  it('нет localStorage или он запрещён — 0, а не падение', () => {
    expect(eraseMyData(null)).toBe(0)
    const broken = { get length() { throw new Error('SecurityError') } }
    expect(eraseMyData(broken)).toBe(0)
  })
})

describe('тексты экранов «Старт» и «Данные и безопасность»', () => {
  it('подзаголовок «Старта» — слово в слово из задания', () => {
    expect(ru['start.lead']).toBe('Узнай, кем можно работать в Караганде, и поговори 15 минут со взрослым из этой профессии — в своей школе, вместе с одноклассниками')
  })

  it('каждый ключ start.* и safety.* есть и в ru.json, и в kk.json', () => {
    const keys = Object.keys(ru).filter((k) => k.startsWith('start.') || k.startsWith('safety.'))
    expect(keys.length).toBeGreaterThan(30)
    expect(keys.filter((k) => !(k in kk))).toEqual([])
  })
})
