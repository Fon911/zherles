import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getLang, setLang } from '../src/i18n/index.js'
import { isSampleSalary, salarySource } from '../src/i18n/salary.js'

// В PR #65 у профессии стоит test: true, но сама вакансия имеет собственный источник.
const vacancy = {
  source: 'enbek.kz, Караганда, вакансии просмотрены вручную',
  test: false, date: '2026-12-14', n: 1,
}
const language = getLang()

beforeEach(() => {
  vi.stubGlobal('localStorage', { setItem: vi.fn() })
  setLang('ru')
})

afterEach(() => {
  setLang(language)
  vi.unstubAllGlobals()
})

describe('Подпись к зарплате', () => {
  it('различает пример, вакансию и отсутствие данных', () => {
    expect(isSampleSalary(vacancy)).toBe(false)
    expect(isSampleSalary({ ...vacancy, test: true })).toBe(true)
    expect(isSampleSalary({ ...vacancy, n: 0 })).toBe(true)
    expect(isSampleSalary({ ...vacancy, date: null })).toBe(true)
    expect(salarySource(null)).toBe('нет данных')
  })

  it('подписывает одну вакансию на выбранном языке и сохраняет дату', () => {
    expect(salarySource(vacancy)).toBe('enbek.kz, одна вакансия в Караганде, 14.12.2026')
    setLang('kk')
    expect(salarySource(vacancy)).toBe('enbek.kz, Қарағандыдағы бір бос жұмыс орны, 14.12.2026')
    expect(salarySource({ ...vacancy, test: true })).not.toContain('enbek.kz')
  })
})
