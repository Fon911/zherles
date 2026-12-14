// Деньги (#55): те же случаи, что в MoneyCalculatorTest.java, плюс случаи для JS.
import { describe, it, expect } from 'vitest'
import { moneyLeft, validSalary, bestCity } from '../src/logic/money.js'
import cityData from '../src/data/cities.json'
import config from '../src/data/config.json'

// Тестовые цифры — копия cities.json на 13.12, чтобы тест не ломался от правки данных
const cities = {
  krg: { rent1room: 100000, fareCashless: 120 },
  ast: { rent1room: 240000, fareCashless: 150 },
  ala: { rent1room: 227500, fareCashless: 200 },
}
const electrician = { salary: { krg: { min: 200000, max: 260000 }, ast: { min: 300000, max: 400000 }, ala: null } }
const row = (result, city) => result.rows.find((r) => r.city === city)

describe('moneyLeft: расчёт остатка', () => {
  it('пример из задания: электромонтёр в Караганде — 94 720 … 154 720', () => {
    const krg = row(moneyLeft(electrician, cities, { tripsPerMonth: 44 }), 'krg')
    expect(krg.fare).toBe(5280)
    expect(krg.left).toEqual({ min: 94720, max: 154720 })
  })

  it('вдвоём аренда пополам: Караганда 50 000, остаток 144 720 … 204 720', () => {
    const krg = row(moneyLeft(electrician, cities, { tripsPerMonth: 44, shared: true }), 'krg')
    expect(krg.rent).toBe(50000)
    expect(krg.left).toEqual({ min: 144720, max: 204720 })
  })

  it('нечётная аренда вдвоём не теряет полтенге', () => {
    const odd = { krg: { rent1room: 100001, fareCashless: 120 } }
    expect(moneyLeft(electrician, odd, { tripsPerMonth: 44, shared: true }).rows[0].rent).toBe(50000.5)
  })

  it('строки всегда в порядке krg, ast, ala', () => {
    expect(moneyLeft({}, cities, { tripsPerMonth: 44 }).rows.map((r) => r.city)).toEqual(['krg', 'ast', 'ala'])
  })

  it('нет зарплаты — null, а не 0', () => {
    const ala = row(moneyLeft(electrician, cities, { tripsPerMonth: 44 }), 'ala')
    expect(ala.salary).toBe(null)
    expect(ala.left).toBe(null)
  })

  it('не хватает денег — остаток отрицательный, а не 0', () => {
    const poor = { salary: { ast: { min: 200000, max: 200000 } } }
    expect(row(moneyLeft(poor, cities, { tripsPerMonth: 44 }), 'ast').left).toEqual({ min: -46600, max: -46600 })
  })

  it('пустой path и пустые параметры не роняют функцию', () => {
    expect(moneyLeft(null, cities).rows).toHaveLength(3)
    expect(moneyLeft(null, null, { tripsPerMonth: 44 })).toEqual({ rows: [], best: null })
  })

  it('на настоящих данных проезд Караганды = цена × tripsPerMonth', () => {
    const krg = row(moneyLeft(electrician, cityData, { tripsPerMonth: config.tripsPerMonth }), 'krg')
    expect(krg.fare).toBe(cityData.krg.fareCashless * config.tripsPerMonth)
  })
})

describe('validSalary: когда зарплате не верим', () => {
  it('нормальная вилка проходит', () => {
    expect(validSalary({ min: 1, max: 2, source: 'hh.kz' })).toEqual({ min: 1, max: 2 })
  })
  it('min > max, отрицательная, «договорная», null — нет данных', () => {
    expect(validSalary({ min: 300000, max: 200000 })).toBe(null)
    expect(validSalary({ min: -1, max: 2 })).toBe(null)
    expect(validSalary({ min: 'договорная', max: null })).toBe(null)
    expect(validSalary(null)).toBe(null)
  })
})

describe('bestCity: где остаётся больше', () => {
  it('Караганда (середина 124 720) больше Астаны (103 400)', () => {
    expect(moneyLeft(electrician, cities, { tripsPerMonth: 44 }).best).toBe('krg')
  })
  it('вдвоём выигрывает Астана', () => {
    expect(moneyLeft(electrician, cities, { tripsPerMonth: 44, shared: true }).best).toBe('ast')
  })
  it('один город с данными — null', () => {
    const nurse = { salary: { krg: { min: 170000, max: 220000 } } }
    expect(moneyLeft(nurse, cities, { tripsPerMonth: 44 }).best).toBe(null)
  })
  it('при равной середине остаётся первый город', () => {
    const rows = [
      { city: 'krg', left: { min: 100, max: 200 } },
      { city: 'ast', left: { min: 50, max: 250 } },
    ]
    expect(bestCity(rows)).toBe('krg')
  })
})
