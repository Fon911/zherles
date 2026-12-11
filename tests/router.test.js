// Пример теста «вход → ожидаемый выход». Так же пишутся тесты всех функций в src/logic/.
import { describe, it, expect } from 'vitest'
import { parseHash } from '../src/router.js'

describe('parseHash: адрес после # → экран', () => {
  it('пустой адрес и #/ — старт', () => {
    expect(parseHash('')).toEqual({ name: 'start', params: {} })
    expect(parseHash('#/')).toEqual({ name: 'start', params: {} })
  })

  it('простые экраны', () => {
    expect(parseHash('#/q').name).toBe('questions')
    expect(parseHash('#/paths').name).toBe('paths')
    expect(parseHash('#/my').name).toBe('my')
    expect(parseHash('#/safety').name).toBe('safety')
  })

  it('экраны с параметром', () => {
    expect(parseHash('#/path/electrician')).toEqual({ name: 'path', params: { id: 'electrician' } })
    expect(parseHash('#/join/a1')).toEqual({ name: 'join', params: { adultId: 'a1' } })
  })

  it('хвост ?… после адреса не мешает', () => {
    expect(parseHash('#/paths?x=1').name).toBe('paths')
  })

  it('неизвестное и битое — «не найдено», а не падение', () => {
    expect(parseHash('#/nope').name).toBe('notFound')
    expect(parseHash('#/path').name).toBe('notFound')
    expect(parseHash('#/path/a/b').name).toBe('notFound')
    expect(parseHash('#/path/%E0%A4%A').name).toBe('notFound')
    expect(parseHash(null).name).toBe('start')
  })
})
