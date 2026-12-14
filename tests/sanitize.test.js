// Фильтр контактов (#55): примеры из задания, 15 фраз Кости и трудные случаи.
import { describe, it, expect } from 'vitest'
import { sanitize } from '../src/logic/sanitize.js'

const found = (text) => sanitize(text).found

describe('sanitize: 6 примеров из задания', () => {
  it('вопрос с годом и суммой — можно', () => {
    expect(sanitize('Сколько платят новичку в 2026 году, 250000?')).toEqual({ ok: true, found: [] })
  })
  it('номер', () => expect(found('мой номер +7 701 123 45 67')).toEqual(['phone']))
  it('ник в тг', () => expect(found('пиши в тг @nurali_2010')).toEqual(['nick', 'social']))
  it('почта — только почта, не ник и не ссылка', () => expect(found('a.b@mail.ru')).toEqual(['email']))
  it('ссылка', () => expect(found('вот сайт www.example.kz')).toEqual(['link']))
  it('годы похожи на номер, но можно', () => expect(sanitize('в 2020 2021 2022 годах').ok).toBe(true))
})

describe('sanitize: 15 фраз Кости (файл Кости, раздел 6)', () => {
  it.each([
    ['Позвоните мне: +7 000 000-00-00', 'phone'],
    ['Мой телефон: 8 000 000-00-00', 'phone'],
    ['Связаться можно по +7 (000) 000-00-00', 'phone'],
    ['Моя почта: test@example.com', 'email'],
    ['Напишите на student@example.org', 'email'],
    ['Контакт: zherles.test@example.net', 'email'],
    ['Мой ник: @example_user', 'nick'],
    ['Ищи меня как @test_student_01', 'nick'],
    ['Никнейм — @zherles_demo', 'nick'],
    ['Моя страница: https://example.com/profile', 'link'],
    ['Подробности: http://example.org', 'link'],
    ['Запись здесь: https://example.net/join', 'link'],
  ])('%s → %s', (text, kind) => {
    expect(found(text)).toContain(kind)
    expect(sanitize(text).ok).toBe(false)
  })

  it.each(['Мне интересна профессия врача', 'Встреча о работе была полезна', 'Хочу узнать больше о профессии программиста'])(
    '%s → ничего',
    (text) => expect(sanitize(text)).toEqual({ ok: true, found: [] }),
  )
})

describe('sanitize: трудные случаи', () => {
  it('номер словами', () => expect(found('звони восемь семь ноль один два три четыре')).toEqual(['phone']))
  it('номер словами по-казахски', () => expect(found('сегіз жеті нөл бір екі үш төрт')).toEqual(['phone']))
  it('номер по одной цифре через пробел', () => expect(found('8 7 0 1 1 2 3 4 5 6 7')).toEqual(['phone']))
  it('ИИН из 12 цифр', () => expect(found('мой ИИН 100101300123')).toEqual(['iin']))
  it('ник без @', () => expect(found('мой ник nurali_2010')).toEqual(['nick']))
  it('«тг» и «инсте» — соцсети', () => {
    expect(found('пиши в тг')).toEqual(['social'])
    expect(found('найди меня в инсте')).toEqual(['social'])
  })
  it('ссылка без http', () => expect(found('заходи на zherles.kz')).toEqual(['link']))
  it('«тг» внутри слова — не соцсеть', () => expect(sanitize('Тгаш — это что?').ok).toBe(true))
  it('«семь лет» и «два-три года» — не номер', () => {
    expect(sanitize('Учился семь лет, потом два-три года работал').ok).toBe(true)
  })
  it('казахский вопрос без контактов — можно', () => expect(sanitize('Жаңа маман қанша табыс табады?').ok).toBe(true))
  it('пустой текст и null — можно', () => {
    expect(sanitize(null).ok).toBe(true)
    expect(sanitize('   ').ok).toBe(true)
  })
  it('длиннее 500 символов — просим сократить', () => {
    expect(sanitize('а'.repeat(501))).toEqual({ ok: false, found: ['tooLong'] })
  })
  it('большие буквы не спасают', () => expect(found('Напиши в ИНСТАГРАМ')).toEqual(['social']))
})
