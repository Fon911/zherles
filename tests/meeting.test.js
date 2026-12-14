import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import Path from '../src/screens/Path.jsx'
import Paths from '../src/screens/Paths.jsx'
import { getLang, setLang } from '../src/i18n/index.js'
import { getSchool } from '../src/school.js'
import { formatSlot, makeCode, meetings, requestUrl } from '../src/logic/meeting.js'
import questions from '../src/data/questions.json'
import config from '../src/data/config.json'

const demo = getSchool('')
const options = meetings(demo)
const draft = { code: 'ABC23456', slotId: 'demo-a1-s1', grade: '9', ids: ['q1', 'q3'] }

describe('Переход из карточки профессии на Э5', () => {
  const card = id => renderToStaticMarkup(createElement(Path, { params: { id } }))

  it('показывает обе встречи и одну кнопку записи к электромонтёру', () => {
    const html = card('electrician')
    expect(html).toContain('17.12 · 14:30')
    expect(html).toContain('18.12 · 15:00')
    expect(html.match(/href="#\/join\/a1"/g)).toHaveLength(1)
  })

  it('скрывает запись без встреч или активного специалиста', () => {
    expect(card('nurse')).not.toContain('#/join/')
    expect(card('programmer')).not.toContain('#/join/')
  })

  it.each([
    ['nurse', '6 лет в профессии', '120 000 – 160 000 ₸', 'После практики устроилась на работу'],
    ['welder', '8 лет в профессии', '200 000 – 220 000 ₸', 'Нашёл работу через знакомых'],
  ])('показывает только анонимное интервью без записи для %s', (id, years, estimate, lastStep) => {
    const html = card(id).replaceAll('\u00a0', ' ')
    expect(html).toContain(years)
    expect(html).toContain(lastStep)
    expect(html).toContain(estimate)
    expect(html).toContain('Личная оценка из интервью от 12.12.2026')
    expect(html).toContain('Записи на встречу нет')
    expect(html).not.toContain('#/join/')
    expect(html).not.toContain('училась в Астане')
    expect(meetings().some(({ person }) => person.pathId === id)).toBe(false)
  })

  it('объясняет источник оценки в подборке и в обеих историях на казахском', () => {
    const before = getLang()
    vi.stubGlobal('window', { location: { hash: '#/paths' } })
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: vi.fn() })
    try {
      setLang('kk')
      const results = renderToStaticMarkup(createElement(Paths))
      expect(results).toContain('Сұхбат')
      expect(results).toContain('12.12.2026')
      expect(results).toContain('Маманның бағалауынша, бастапқы жалақы')
      expect(card('nurse')).toContain('Тәжірибеден кейін жұмысқа орналасты')
      expect(card('welder')).toContain('Таныстары арқылы жұмыс тапты')
      for (const id of ['nurse', 'welder']) {
        expect(card(id)).toContain('12.12.2026 күнгі сұхбаттағы бір адамның пікірі')
        expect(card(id)).toContain('Кездесуге жазылу мүмкін емес')
        expect(card(id)).not.toContain('#/join/')
      }
    } finally {
      setLang(before)
      vi.unstubAllGlobals()
    }
  })

  it('не предлагает демо-встречи другой школе', () => {
    vi.stubGlobal('location', { search: '?s=krg-pilot' })
    try {
      const html = card('electrician')
      expect(html).not.toContain('#/join/')
      expect(html).not.toContain('17.12')
    } finally {
      vi.unstubAllGlobals()
    }
  })
})

describe('Встречи своей школы', () => {
  it('в демо доступны два времени электромонтёра', () => {
    expect(options.map(({ slot }) => slot.id)).toEqual(['demo-a1-s1', 'demo-a1-s2'])
    expect(meetings(getSchool('?s=krg-pilot'))).toEqual([])
  })
  it('скрывает неактивных, реальные профили, чужие и прошедшие встречи', () => {
    const { slot, person } = options[0]
    const host = { ...person, slots: [slot, { ...slot, school: 'other' }, { ...slot, start: config.demoNow }] }
    expect(meetings(demo, [host, { ...host, active: false }, { ...host, test: false }])).toEqual([{ person: host, slot }])
  })
  it('показывает время Караганды в обоих языках', () => {
    expect(formatSlot(options[0].slot, 'ru')).toBe('чт, 17 декабря · 14:30')
    expect(formatSlot(options[0].slot, 'kk')).toBe('бс, 17 желтоқсан · 14:30')
  })
})

describe('Э5 — ссылка Кости', () => {
  it('передаёт только код, слот, класс и выбранные ID в нужных полях', () => {
    const url = new URL(requestUrl(draft, options))
    expect(url.origin + url.pathname).toBe('https://docs.google.com/forms/d/e/1FAIpQLSeOq9U_bRTPR9EVTd6X6-7strY4ZkJptrloOAGd05K7cU81hA/viewform')
    expect(Object.fromEntries(url.searchParams)).toEqual({
      usp: 'pp_url', 'entry.1704110397': draft.code, 'entry.815722195': 'demo-a1-s1',
      'entry.1614031914': '9', 'entry.1376131992': 'q1,q3',
    })
    expect(config.requestFormFields.qOwn).toBe('entry.2101809663')
    expect(config.complaintFormUrl).toContain('1FAIpQLScFT3h4DoqA2RvKsaKdcROBTGvyFDWCzjxgA3haW4NG28ocVA')
  })
  it('использует шесть готовых вопросов и все три класса', () => {
    const ids = questions.map(q => q.id)
    expect(ids).toEqual(['q1','q2','q3','q4','q5','q6'])
    for (const grade of ['8', '9', '10']) {
      const url = requestUrl({ ...draft, grade, ids, code: makeCode() }, options)
      expect(new URL(url).searchParams.get(config.requestFormFields.q)).toBe(ids.join(','))
    }
  })
  it.each([{ ids: [] }, { ids: ['q1','q1'] }, { ids: ['q2','@test'] }, { grade: '11' },
    { slotId: 'other' }, { code: 'invalid' }])('отклоняет ошибочный ввод %j', change => {
    expect(requestUrl({ ...draft, ...change }, options)).toBeNull()
  })
})
