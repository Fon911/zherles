// Проверка файлов данных: src/data/*.json, src/i18n/*.json и фикстуры tests/fixtures/f1.json.
// CI гоняет её на каждом PR. Правила — спецификация, раздел 4.
//
// KK_REQUIRED: после перевода проверяем оба словаря и данные.
// Нурали ставит true в своём PR с переводом (Issue №29). На финальной приёмке
// здесь обязано стоять true, иначе С-4 не принят.
const KK_REQUIRED = true

// Все три ссылки и поля заявки заполнены. Проверяем их при каждом запуске.
const FORMS_REQUIRED = true

import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

const load = (path) => JSON.parse(readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8'))

const config = load('data/config.json')
const paths = load('data/paths.json')
const cities = load('data/cities.json')
const adults = load('data/adults.json')
const interviews = load('data/interviews.json')
const questions = load('data/questions.json')
const codes = load('data/codes.json')
const ru = load('i18n/ru.json')
const kk = load('i18n/kk.json')

const files = { config, paths, cities, adults, interviews, questions, codes }

// Обходит весь JSON и зовёт visit(ключ, значение, путь) для каждого поля.
function walk(node, visit, path = '') {
  if (Array.isArray(node)) {
    node.forEach((item, i) => {
      visit(String(i), item, `${path}[${i}]`)
      walk(item, visit, `${path}[${i}]`)
    })
  } else if (node && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      visit(key, value, `${path}.${key}`)
      walk(value, visit, `${path}.${key}`)
    }
  }
}

// Находит все места, где visit вернул true. Возвращает список путей —
// так в отчёте теста сразу видно, какое поле и в каком файле.
function findAll(node, visit) {
  const found = []
  walk(node, (key, value, path) => {
    if (visit(key, value, path)) found.push(path)
  })
  return found
}

const has = (obj, key) => obj !== null && typeof obj === 'object' && key in obj

describe('данные о людях: имён, телефонов, почты и фото нет', () => {
  for (const [file, data] of Object.entries(files)) {
    it(`${file}.json: нет ключей phone, photo, email`, () => {
      expect(findAll(data, (key) => ['phone', 'photo', 'email'].includes(key))).toEqual([])
    })

    it(`${file}.json: name — только название объектом { ru, kk }, не строка`, () => {
      expect(findAll(data, (key, value) => key === 'name' && typeof value === 'string')).toEqual([])
    })

    it(`${file}.json: в значениях нет похожего на e-mail или номер телефона`, () => {
      // Ссылки, хэши и даты пропускаем: там цифры и @ законны.
      const skip = ['url', 'source', 'hash', 'start', 'validFrom', 'validTo', 'date', 'demoNow',
        'requestFormUrl', 'appsScriptUrl', 'complaintFormUrl', 'baselineFormUrl', 'checkedAt']
      const email = /[^\s@]+@[^\s@]+\.[^\s@]+/
      const phone = /\+?\d[\d\s\-()]{8,}\d/
      const bad = findAll(data, (key, value, path) => {
        if (skip.includes(key) || typeof value !== 'string') return false
        // Цифры в точных ID полей Google Forms — служебные, не телефоны.
        if (file === 'config' && path.startsWith('.requestFormFields.') && /^entry\.\d+$/.test(value)) return false
        const digits = (value.match(phone)?.[0] ?? '').replace(/\D/g, '')
        return email.test(value) || digits.length >= 10
      })
      expect(bad).toEqual([])
    })
  }

  it('adults.json: ключа name нет совсем — имя взрослого хранится только в закрытой таблице «Гости»', () => {
    expect(findAll(adults, (key) => key === 'name')).toEqual([])
  })
})

describe('config.json', () => {
  it('есть все обязательные ключи (проверяет только наличие; заполненность ссылок — тест FORMS_REQUIRED ниже)', () => {
    const required = ['minGroup', 'maxGroup', 'codeValidDays', 'decideBeforeHours', 'tripsPerMonth',
      'deductionsPct', 'appsScriptUrl', 'requestFormUrl', 'requestFormFields', 'demoNow', 'schools',
      'holidays', 'complaintFormUrl', 'baselineFormUrl']
    expect(required.filter((key) => !has(config, key))).toEqual([])
    expect(['code', 'slot', 'grade', 'q', 'qOwn'].filter((key) => !has(config.requestFormFields, key))).toEqual([])
  })

  it.runIf(FORMS_REQUIRED)('ссылки на три формы — https://, id полей формы «Заявки» — вида entry.…', () => {
    const urls = ['requestFormUrl', 'complaintFormUrl', 'baselineFormUrl']
    expect(urls.filter((key) => !String(config[key]).startsWith('https://'))).toEqual([])
    expect(new Set(urls.map(key => config[key])).size).toBe(3)
    const fields = Object.entries(config.requestFormFields)
    expect(fields.filter(([, value]) => !String(value).startsWith('entry.')).map(([key]) => key)).toEqual([])
  })

  it('порог группы не больше максимума', () => {
    expect(config.minGroup).toBeLessThanOrEqual(config.maxGroup)
  })

  it('есть демо-школа и пилотная школа', () => {
    const ids = config.schools.map((s) => s.id)
    expect(ids).toContain('demo')
    expect(ids).toContain('krg-pilot')
  })
})

describe('paths.json', () => {
  it('у каждого пути есть обязательные поля', () => {
    const missing = []
    for (const p of paths) {
      const checks = {
        id: typeof p.id === 'string',
        'name.ru': typeof p.name?.ru === 'string' && p.name.ru !== '',
        'name.kk': has(p.name, 'kk'),
        tags: Array.isArray(p.tags) && p.tags.length > 0,
        workStyles: Array.isArray(p.workStyles),
        levels: Array.isArray(p.levels) && p.levels.length > 0,
        'study[≥1]': Array.isArray(p.study) && p.study.length >= 1,
        'salary.krg': has(p.salary, 'krg'),
        'door.text.ru': typeof p.door?.text?.ru === 'string' && p.door.text.ru !== '',
        'door.url': typeof p.door?.url === 'string' && p.door.url !== '',
      }
      for (const [field, ok] of Object.entries(checks)) if (!ok) missing.push(`${p.id ?? '?'}: ${field}`)
    }
    expect(missing).toEqual([])
  })

  it('id путей не повторяются', () => {
    const ids = paths.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('на каждый уровень (after9, after11) не меньше трёх путей', () => {
    for (const level of ['after9', 'after11']) {
      expect(paths.filter((p) => p.levels.includes(level)).length, level).toBeGreaterThanOrEqual(3)
    }
  })

  it('настоящая цифра (test: false) идёт с источником и датой — иначе это ТЕСТ', () => {
    const bad = []
    for (const p of paths) {
      for (const [city, s] of Object.entries(p.salary ?? {})) {
        if (s && s.test === false && !(s.source && s.date && s.n)) bad.push(`${p.id}: salary.${city}`)
      }
      if (p.door?.test === false && !(p.door.url?.startsWith('https://') && p.door.checkedAt)) bad.push(`${p.id}: door`)
    }
    expect(bad).toEqual([])
  })
})

describe('cities.json', () => {
  it('у трёх городов есть аренда и проезд числом', () => {
    for (const city of ['krg', 'ast', 'ala']) {
      expect(typeof cities[city]?.rent1room, `${city}.rent1room`).toBe('number')
      expect(typeof cities[city]?.fareCashless, `${city}.fareCashless`).toBe('number')
    }
  })
})

describe('adults.json', () => {
  const pathIds = paths.map((p) => p.id)
  const schoolIds = config.schools.map((s) => s.id)

  it('у каждого взрослого pathId — один из путей: к другой профессии ученик через Э3 → Э4 → Э5 не дойдёт', () => {
    expect(adults.filter((a) => !pathIds.includes(a.pathId)).map((a) => a.id)).toEqual([])
  })

  it('обязательные поля: id, test, active, pathId, role.ru, slots', () => {
    const bad = adults.filter((a) => !(a.id && typeof a.test === 'boolean' && typeof a.active === 'boolean'
      && a.pathId && a.role?.ru && Array.isArray(a.slots)))
    expect(bad.map((a) => a.id ?? '?')).toEqual([])
  })

  it('тестовый a1 со слотом demo-a1-s1 на месте — без него не пройти демо (С-2)', () => {
    const a1 = adults.find((a) => a.id === 'a1')
    expect(a1?.test).toBe(true)
    expect(a1?.slots.map((s) => s.id)).toContain('demo-a1-s1')
  })

  it('у слотов уникальные id, известная школа, дата и время строками', () => {
    const slots = adults.flatMap((a) => a.slots)
    const ids = slots.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(slots.filter((s) => !schoolIds.includes(s.school)).map((s) => s.id)).toEqual([])
    expect(slots.filter((s) => !/^\d{4}-\d{2}-\d{2}$/.test(s.date) || !/^\d{2}:\d{2}$/.test(s.time)).map((s) => s.id)).toEqual([])
  })
})

describe('questions.json', () => {
  it('у подсказок уникальные id и непустой русский текст', () => {
    const ids = questions.map((q) => q.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(questions.filter((q) => !q.ru || !has(q, 'kk')).map((q) => q.id)).toEqual([])
  })
})

describe('codes.json: самих кодов нет, только хэши', () => {
  const slotIds = adults.flatMap((a) => a.slots.map((s) => s.id))

  it('у каждой записи только разрешённые поля', () => {
    const allowed = ['slotId', 'demo', 'hash', 'validFrom', 'validTo']
    expect(codes.flatMap((c) => Object.keys(c).filter((key) => !allowed.includes(key)))).toEqual([])
  })

  it('хэш — 64 символа SHA-256, слот существует', () => {
    expect(codes.filter((c) => !/^[0-9a-f]{64}$/.test(c.hash)).map((c) => c.slotId)).toEqual([])
    expect(codes.filter((c) => !slotIds.includes(c.slotId)).map((c) => c.slotId)).toEqual([])
  })
})

// Фикстура tests/fixtures/f1.json — данные для тестов F1 и F5 (спецификация, раздел 3).
// Тесты F1 и F5 берут пути и взрослых отсюда, а не из src/data: src/data потом заменят реальными.
// Пример 6 F1 добавляет взрослого у teacher прямо в своём тесте: [...fixture.adults, { … }].
// F5: старт слота — a1.slots[0].start (17.12 14:30); max = 6 (maxGroup) пишется в самом тесте.
describe('tests/fixtures/f1.json', () => {
  const fixture = JSON.parse(readFileSync(new URL('./fixtures/f1.json', import.meta.url), 'utf8'))
  const demoNow = '2026-12-15T10:00:00+05:00' // now примеров F1 (спецификация, раздел 3)

  it('разбирается: 6 путей и 2 взрослых, все помечены test: true', () => {
    expect(fixture.paths.map((p) => p.id)).toEqual(['electrician', 'nurse', 'programmer', 'teacher', 'welder', 'designer'])
    expect(fixture.adults.map((a) => a.id)).toEqual(['a1', 'a2'])
    expect([...fixture.paths, ...fixture.adults].filter((item) => item.test !== true).map((item) => item.id)).toEqual([])
  })

  it('pathId каждого взрослого есть среди путей фикстуры', () => {
    const pathIds = fixture.paths.map((p) => p.id)
    expect(fixture.adults.filter((a) => !pathIds.includes(a.pathId)).map((a) => a.id)).toEqual([])
  })

  it('как в таблице: у a1 есть слот позже now, у a2 слотов нет', () => {
    const [a1, a2] = fixture.adults
    expect(a1.slots.filter((s) => new Date(s.start) > new Date(demoNow)).length).toBeGreaterThan(0)
    expect(a2.slots).toEqual([])
  })

  it('нет ключей name, phone, photo, email', () => {
    expect(findAll(fixture, (key) => ['name', 'phone', 'photo', 'email'].includes(key))).toEqual([])
  })
})

describe('казахский (включается флагом KK_REQUIRED)', () => {
  it.runIf(KK_REQUIRED)('у каждой строки ru в данных есть непустая kk', () => {
    const missing = []
    for (const [file, data] of Object.entries(files)) {
      walk(data, (key, value, path) => {
        if (value && typeof value === 'object' && !Array.isArray(value) && typeof value.ru === 'string') {
          if (typeof value.kk !== 'string' || value.kk.trim() === '') missing.push(`${file}${path}`)
        }
      })
    }
    expect(missing).toEqual([])
  })

  it.runIf(KK_REQUIRED)('у каждого ключа ru.json есть непустой перевод в kk.json', () => {
    expect(Object.keys(ru).filter((key) => typeof kk[key] !== 'string' || kk[key].trim() === '')).toEqual([])
  })

  it('в обоих словарях есть десять пунктов анкеты SUS', () => {
    const keys = Array.from({ length: 10 }, (_, i) => 'sus.' + (i + 1))
    for (const dict of [ru, kk]) {
      expect(keys.filter(key => !dict[key]?.trim())).toEqual([])
    }
  })

  it('при переводе сохраняются ключи и все подставляемые значения', () => {
    const fields = text => (text.match(/\{\w+\}/g) ?? []).sort()
    expect(Object.keys(kk).sort()).toEqual(Object.keys(ru).sort())
    for (const key of Object.keys(ru)) {
      expect(fields(kk[key]), key).toEqual(fields(ru[key]))
    }
  })

  it('нигде нет слова TODO — пустой перевод пишется пустой строкой', () => {
    const all = JSON.stringify({ files, ru, kk })
    expect(all.includes('TODO')).toBe(false)
  })
})
