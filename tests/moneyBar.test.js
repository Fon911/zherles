// «Живые деньги» (Ф2): полоска «куда уходит зарплата» и плавные цифры.
// Проверяем только расчёт: где какой кусок полоски и как число «бежит». Рисование — в MoneyTable.
import { describe, it, expect } from 'vitest'
import { moneyBar, barScale } from '../src/logic/moneyBar.js'
import { tweenAt } from '../src/logic/tween.js'
import { moneyLeft } from '../src/logic/moneyStub.js'
import paths from '../src/data/paths.json'
import cities from '../src/data/cities.json'

const electrician = paths.find((p) => p.id === 'electrician')
const rowsOf = (shared) => moneyLeft(electrician, cities, { tripsPerMonth: 44, shared }).rows
const krg = (shared) => rowsOf(shared).find((row) => row.city === 'krg')
const byType = (parts) => Object.fromEntries(parts.map((p) => [p.type, [p.from, p.to]]))

describe('moneyBar: полоска «куда уходит зарплата»', () => {
  it('масштаб — самая большая сумма среди городов с зарплатой (у электромонтёра — 400 000 в Астане)', () => {
    expect(barScale(rowsOf(false))).toBe(400000)
  })

  it('город без зарплаты в масштабе не участвует; нет ни одного — масштаб 0', () => {
    expect(barScale([{ salary: null, rent: 900000, fare: 0 }, { salary: { min: 1, max: 10 }, rent: 5, fare: 1 }])).toBe(10)
    expect(barScale([{ salary: null, rent: 100, fare: 1 }])).toBe(0)
  })

  it('Караганда, живу один: аренда, проезд, остаётся точно и «если зарплата выше»', () => {
    expect(byType(moneyBar(krg(false), 400000))).toEqual({
      rent: [0, 25],
      fare: [25, 26.3],
      left: [26.3, 50],
      maybe: [50, 65],
    })
  })

  it('вдвоём аренда вдвое короче, синий кусок начинается раньше', () => {
    const parts = byType(moneyBar(krg(true), 400000))
    expect(parts.rent).toEqual([0, 12.5])
    expect(parts.left[0]).toBe(13.8)
  })

  it('нет зарплаты или масштаба — полоски нет', () => {
    expect(moneyBar({ salary: null, rent: 100, fare: 1 }, 400000)).toBeNull()
    expect(moneyBar(krg(false), 0)).toBeNull()
  })

  it('то хватает, то нет: «может не хватить» поверх расходов, остаток — только «если зарплата выше»', () => {
    const row = { salary: { min: 100000, max: 300000 }, rent: 150000, fare: 5000 }
    const parts = byType(moneyBar(row, 300000))
    expect(parts.risk).toEqual([33.3, 51.7])
    expect(parts.maybe).toEqual([51.7, 100])
    expect(parts.left).toBeUndefined()
    expect(parts.short).toBeUndefined()
  })

  it('не хватает всегда: красный хвост за самой большой зарплатой, за 100 % ничего не вылезает', () => {
    const row = { salary: { min: 100000, max: 150000 }, rent: 240000, fare: 5000 }
    const parts = moneyBar(row, barScale([row]))
    expect(byType(parts).risk).toEqual([40.8, 61.2])
    expect(byType(parts).short).toEqual([61.2, 100])
    expect(byType(parts).left).toBeUndefined()
    for (const part of parts) expect(part.to).toBeLessThanOrEqual(100)
  })

  it('куски идут по порядку: аренда, проезд, остаток, потом красные', () => {
    const row = { salary: { min: 100000, max: 300000 }, rent: 150000, fare: 5000 }
    expect(moneyBar(row, 300000).map((p) => p.type)).toEqual(['rent', 'fare', 'maybe', 'risk'])
  })
})

describe('tweenAt: число «бежит» к новому значению', () => {
  it('начало, конец и выход за границы', () => {
    expect(tweenAt(0, 100, 0)).toBe(0)
    expect(tweenAt(0, 100, 1)).toBe(100)
    expect(tweenAt(0, 100, 2)).toBe(100)
    expect(tweenAt(0, 100, -1)).toBe(0)
  })

  it('сначала быстро, потом медленно (на середине пройдено 87.5 %); вниз тоже работает', () => {
    expect(tweenAt(100, 0, 0.5)).toBe(12.5)
  })

  it('нажали галочку посреди движения — число продолжает с текущего значения без скачков назад', () => {
    let last = -Infinity
    for (let i = 0; i <= 10; i++) {
      const value = tweenAt(40, 90, i / 10)
      expect(value).toBeGreaterThanOrEqual(last)
      last = value
    }
    expect(last).toBe(90)
  })
})
