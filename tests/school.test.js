// getSchool: строка адреса (?s=…) → школа и режим. Школы — из src/data/config.json.
import { describe, it, expect } from 'vitest'
import { getSchool } from '../src/school.js'

describe('getSchool: ?s= в адресе → школа', () => {
  it('без ?s= — демо', () => {
    expect(getSchool('')).toMatchObject({ id: 'demo', mode: 'local', unknown: false })
    expect(getSchool().id).toBe('demo') // в тестах адреса страницы нет — тоже демо, а не падение
  })

  it('?s=demo — демо', () => {
    expect(getSchool('?s=demo')).toMatchObject({ id: 'demo', mode: 'local', unknown: false })
  })

  it('?s=krg-pilot — пилотная школа, режим remote; другие параметры не мешают', () => {
    const school = getSchool('?s=krg-pilot')
    expect(school).toMatchObject({ id: 'krg-pilot', mode: 'remote', unknown: false })
    expect(typeof school.name.ru).toBe('string')
    expect(getSchool('?from=qr&s=krg-pilot').id).toBe('krg-pilot')
  })

  it('неизвестная школа — демо и unknown: true (Э1 показывает ошибку)', () => {
    expect(getSchool('?s=xyz')).toMatchObject({ id: 'demo', mode: 'local', unknown: true })
  })
})
