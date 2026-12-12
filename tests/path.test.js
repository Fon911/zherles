// Э4 (Ф4): у экрана профессии есть всё, что он показывает, на двух языках.
import { describe, it, expect } from 'vitest'
import paths from '../src/data/paths.json'
import ru from '../src/i18n/ru.json'
import kk from '../src/i18n/kk.json'

describe('экран профессии', () => {
  it('каждый ключ path.* есть и в ru.json, и в kk.json', () => {
    const keys = Object.keys(ru).filter((k) => k.startsWith('path.'))
    expect(keys.length).toBeGreaterThan(8)
    expect(keys.filter((k) => !(k in kk))).toEqual([])
  })

  it('у каждой профессии есть то, что рисует экран: название, учёба, работодатели, зарплаты', () => {
    const broken = paths.filter((p) =>
      typeof p.name?.ru !== 'string' || !Array.isArray(p.study) || typeof p.employers?.types?.ru !== 'string' ||
      !Array.isArray(p.employers?.examples) || !p.salary || !('krg' in p.salary))
    expect(broken.map((p) => p.id)).toEqual([])
  })

  it('уровень учёбы — только after9 или after11: по нему выбирается подпись «После 9 / 11 класса»', () => {
    const levels = paths.flatMap((p) => p.study.map((s) => s.level))
    expect(levels.filter((l) => l !== 'after9' && l !== 'after11')).toEqual([])
  })
})
