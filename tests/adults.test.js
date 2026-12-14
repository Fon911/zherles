// Э4, часть 2 (Ф4): кого показать на экране профессии и какие встречи ещё впереди.
import { describe, it, expect } from 'vitest'
import adults from '../src/data/adults.json'
import paths from '../src/data/paths.json'
import ru from '../src/i18n/ru.json'
import kk from '../src/i18n/kk.json'
import { adultFor, upcomingSlots, routeSteps, yearsKey, slotDate } from '../src/logic/adults.js'

const NOW = new Date('2026-12-15T12:00:00+05:00') // жюри смотрит сайт 15.12

describe('adultFor — взрослый для профессии', () => {
  it('электромонтёру — a1', () => {
    expect(adultFor(adults, 'electrician')?.id).toBe('a1')
  })
  it('неактивного взрослого не показываем (программист a3 выключен)', () => {
    expect(adultFor(adults, 'programmer')).toBe(null)
  })
  it('профессия без взрослого — null, а не ошибка', () => {
    expect(adultFor(adults, 'nope')).toBe(null)
    expect(adultFor([], 'electrician')).toBe(null)
  })
})

describe('upcomingSlots — ближайшие встречи', () => {
  const adult = {
    slots: [
      { id: 'late', start: '2026-12-18T15:00:00+05:00' },
      { id: 'past', start: '2026-12-14T10:00:00+05:00' },
      { id: 'soon', start: '2026-12-17T14:30:00+05:00' },
      { id: 'later', start: '2026-12-20T09:00:00+05:00' },
    ],
  }
  it('прошедшие убираем, остальные по порядку, не больше двух', () => {
    expect(upcomingSlots(adult, NOW).map((s) => s.id)).toEqual(['soon', 'late'])
  })
  it('нет слотов — пустой список (тогда кнопки записи нет)', () => {
    expect(upcomingSlots({ slots: [] }, NOW)).toEqual([])
    expect(upcomingSlots({}, NOW)).toEqual([])
  })
  it('у a1 на 15.12 обе встречи впереди', () => {
    expect(upcomingSlots(adultFor(adults, 'electrician'), NOW)).toHaveLength(2)
  })
})

describe('подписи', () => {
  it('путь взрослого режется по стрелкам на шаги', () => {
    expect(routeSteps('колледж в Караганде → 3 года в Астане → вернулся'))
      .toEqual(['колледж в Караганде', '3 года в Астане', 'вернулся'])
    expect(routeSteps('училась в Астане, работает в Караганде')).toEqual(['училась в Астане, работает в Караганде'])
  })
  it('«год / года / лет» по-русски', () => {
    expect([1, 2, 4, 5, 6, 11, 12, 21, 22, 25].map(yearsKey)).toEqual([
      'path.years1', 'path.years2', 'path.years2', 'path.years5', 'path.years5',
      'path.years5', 'path.years5', 'path.years1', 'path.years2', 'path.years5',
    ])
  })
  it('дата встречи — «17.12», время — как в данных', () => {
    expect(slotDate({ date: '2026-12-17', time: '14:30' })).toBe('17.12 · 14:30')
  })
})

describe('данные и тексты', () => {
  it('у каждой профессии есть «первый шаг» на двух языках', () => {
    expect(paths.filter((p) => !p.door?.text?.ru || !p.door?.text?.kk).map((p) => p.id)).toEqual([])
  })
  it('у каждого взрослого путь и место работы на двух языках, без имени и телефона', () => {
    for (const a of adults) {
      expect(a.route.ru && a.route.kk && a.employerType.ru && a.employerType.kk).toBeTruthy()
      expect(Object.keys(a)).not.toContain('name')
      expect(Object.keys(a)).not.toContain('phone')
    }
  })
  it('новые надписи есть и на русском, и на казахском', () => {
    const keys = Object.keys(ru).filter((k) => /^(path\.(talk|years|langs|lang\.|format\.|next|join|noSlots|noAdult|adult|group|door)|path\.route)/.test(k))
    expect(keys.length).toBeGreaterThan(12)
    expect(keys.filter((k) => !kk[k])).toEqual([])
  })
})
