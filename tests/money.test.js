// Таблица денег (Ф2): как показываем числа + заглушка расчёта по договору с Исламом.
import { describe, it, expect } from 'vitest'
import { roundK, groupDigits, formatSum, formatRange, leftView, joinNames } from '../src/logic/formatMoney.js'
import { moneyLeft } from '../src/logic/moneyStub.js'
import { t, pick } from '../src/components/i18nStub.js'
import ru from '../src/i18n/ru.json'
import kk from '../src/i18n/kk.json'

const S = ' ' // неразрывный пробел

describe('formatMoney: округление до тысяч и запись', () => {
  it('пример из задания: 94 720 → 95 000', () => {
    expect(roundK(94720)).toBe(95000)
    expect(formatSum(94720)).toBe(`95${S}000${S}₸`)
  })

  it('проезд 120 × 44 = 5 280 → 5 000; меньше 500 → 0, без «−0»', () => {
    expect(formatSum(5280)).toBe(`5${S}000${S}₸`)
    expect(roundK(499)).toBe(0)
    expect(Object.is(roundK(-499), 0)).toBe(true)
  })

  it('минус округляется как плюс и пишется знаком «−»', () => {
    expect(roundK(-56500)).toBe(-57000)
    expect(groupDigits(-57000)).toBe(`−57${S}000`)
  })

  it('миллион — с двумя пробелами', () => {
    expect(groupDigits(1234567)).toBe(`1${S}234${S}567`)
  })

  it('вилка; одинаковые после округления концы — одно число', () => {
    expect(formatRange({ min: 94720, max: 154720 })).toBe(`95${S}000 – 155${S}000${S}₸`)
    expect(formatRange({ min: 200100, max: 199900 + 300 })).toBe(`200${S}000${S}₸`)
  })
})

describe('leftView: что писать в строке «Остаётся»', () => {
  it('нет зарплаты — «нет данных», а не 0', () => {
    expect(leftView(null)).toEqual({ kind: 'none' })
  })
  it('хватает всегда', () => {
    expect(leftView({ min: 10000, max: 50000 }).kind).toBe('ok')
  })
  it('не хватает всегда: сколько — без минуса, от меньшего к большему', () => {
    expect(leftView({ min: -80000, max: -56000 })).toEqual({ kind: 'short', sum: `56${S}000 – 80${S}000${S}₸` })
  })
  it('то хватает, то нет', () => {
    expect(leftView({ min: -30000, max: 50000 })).toEqual({ kind: 'mixed', sum: `50${S}000${S}₸`, short: `30${S}000${S}₸` })
  })
})

describe('joinNames: список городов словами', () => {
  it('один, два, три', () => {
    expect(joinNames(['Астана'], ' и ')).toBe('Астана')
    expect(joinNames(['Астана', 'Алматы'], ' и ')).toBe('Астана и Алматы')
    expect(joinNames(['А', 'Б', 'В'], ' и ')).toBe('А, Б и В')
  })
})

describe('moneyLeft (заглушка по договору с Исламом)', () => {
  const cities = {
    krg: { rent1room: 100000, fareCashless: 120 },
    ast: { rent1room: 240000, fareCashless: 150 },
    ala: { rent1room: 227500, fareCashless: 200 },
  }
  const electrician = { salary: { krg: { min: 200000, max: 260000 }, ast: { min: 300000, max: 400000 }, ala: null } }

  it('пример из задания: электромонтёр в Караганде — от 94 720 до 154 720', () => {
    const krg = moneyLeft(electrician, cities, { tripsPerMonth: 44 }).rows[0]
    expect(krg).toEqual({ city: 'krg', salary: { min: 200000, max: 260000 }, rent: 100000, fare: 5280, left: { min: 94720, max: 154720 } })
  })

  it('нет зарплаты — left: null; best — где середина вилки больше', () => {
    const { rows, best } = moneyLeft(electrician, cities, { tripsPerMonth: 44 })
    expect(rows.map((r) => r.city)).toEqual(['krg', 'ast', 'ala'])
    expect(rows[2].left).toBe(null)
    expect(best).toBe('krg') // середина вилки: 124 720 в Караганде против 103 400 в Астане
  })

  it('вдвоём аренда пополам — и выигрывает Астана', () => {
    const { rows, best } = moneyLeft(electrician, cities, { tripsPerMonth: 44, shared: true })
    expect(rows[1].rent).toBe(120000)
    expect(best).toBe('ast')
  })

  it('данные только по одному городу — сравнивать не с чем, best: null', () => {
    const nurse = { salary: { krg: { min: 170000, max: 220000 }, ast: null, ala: null } }
    expect(moneyLeft(nurse, cities, { tripsPerMonth: 44 }).best).toBe(null)
  })

  it('битая зарплата (минимум больше максимума, «договорная») — как «нет данных»', () => {
    const odd = { salary: { krg: { min: 300000, max: 200000 }, ast: { min: 'договорная', max: null }, ala: null } }
    expect(moneyLeft(odd, cities, { tripsPerMonth: 44 }).rows.map((r) => r.left)).toEqual([null, null, null])
  })
})

describe('тексты таблицы денег', () => {
  it('без браузера язык русский; {city} подставляется; нет перевода — виден ключ', () => {
    expect(t('money.best', { city: 'Астана' })).toBe('Где остаётся больше: Астана.')
    expect(t('nope.key')).toBe('nope.key')
    expect(pick({ ru: 'Караганда', kk: '' })).toBe('Караганда')
  })

  it('каждый ключ money.* есть и в ru.json, и в kk.json', () => {
    const keys = Object.keys(ru).filter((k) => k.startsWith('money.'))
    expect(keys.length).toBeGreaterThan(10)
    expect(keys.filter((k) => !(k in kk))).toEqual([])
  })

  it('подпись под таблицей — слово в слово из задания', () => {
    expect(ru['money.note']).toBe('Налоги не вычтены. Уехать — тоже нормальный выбор: здесь только цифры, решать тебе.')
  })
})
