import { describe, it, expect, vi, afterEach } from 'vitest'
import {
  changeAnswer,
  cleanLikes,
  normalize,
  stepNumber,
  options,
  saveAnswers,
  readAnswers,
  clearTemporaryAnswers,
  isComplete,
} from '../src/logic/answers.js'
import { pickPaths, pathsWithSlots } from '../src/logic/pickPaths.js'
import paths from '../src/data/paths.json'
import ru from '../src/i18n/ru.json'
import kk from '../src/i18n/kk.json'

const pick = (likes, where, when, ids = []) =>
  pickPaths({ likes, where, when }, paths, new Set(ids))

// Сценарии из PathPickerTest.java (f820cf3) с реальным каталогом команды.
describe('Совместимость с подбором Ислама', () => {
  it('программирование и компьютер', () => {
    expect(pick(['code'], 'computer', 'after11')[0]).toEqual({
      id: 'programmer',
      why: ['like:code', 'where:computer', 'when:after11'],
    })
  })
  it('три карточки', () => expect(pick(['heal'], 'people', 'any')).toHaveLength(3))
  it('порядок примеров и причины', () => {
    const cards = pick([])
    expect(cards.map((item) => item.id)).toEqual(['electrician', 'nurse', 'programmer'])
    expect(cards.every((item) => item.why.join() === 'default')).toBe(true)
  })
  it('null вместо анкеты', () => expect(pickPaths(null, paths, null)).toHaveLength(3))
  it('при равных баллах смотрим на order', () => {
    expect(
      pick(['fix'], 'tech')
        .slice(0, 2)
        .map((p) => p.id),
    ).toEqual(['electrician', 'welder'])
  })
  it('интерес к преподаванию после 9 класса сохраняется', () => {
    expect(pick(['teach'], null, 'after9')[0]).toEqual({ id: 'teacher', why: ['like:teach'] })
  })
  it('слот даёт балл', () => {
    expect(pick(['fix'], 'tech', null, ['welder'])[0]).toEqual({
      id: 'welder',
      why: ['like:fix', 'where:tech', 'adult'],
    })
  })
  it('третью метку не учитываем', () => {
    const list = pick(['heal', 'teach', 'code', 'draw'])
    expect(list.map((p) => p.id).slice(0, 2)).toEqual(['nurse', 'teacher'])
    expect(list.flatMap((p) => p.why)).not.toContain('like:code')
  })
  it('незнакомые метки и дубликаты', () => {
    expect(cleanLikes(['hack', null, 'code', 'code', 'draw'])).toEqual(['code', 'draw'])
  })
  it('за «пока не знаю» нет баллов', () => expect(pick([], null, 'any')).toEqual(pick([])))
  it('нет каталога', () => expect(pickPaths(null, [], null)).toEqual([]))
  it('помощь людям', () => {
    expect(pick(['heal'], 'people')[0]).toEqual({ id: 'nurse', why: ['like:heal', 'where:people'] })
  })
})

describe('Выбор, хранение и перевод', () => {
  afterEach(() => {
    clearTemporaryAnswers()
    vi.unstubAllGlobals()
  })
  it('снять выбор, заменить занятие и ограничить шаги', () => {
    const initial = normalize({ likes: ['fix', 'draw'] })
    expect(changeAnswer(initial, 'likes', 'code')).toEqual(initial)
    const one = changeAnswer(initial, 'likes', 'fix')
    expect(stepNumber('#/q?step=3', one)).toBe(1)
    const two = changeAnswer(one, 'likes', 'code')
    expect(two.likes).toEqual(['draw', 'code'])
    expect(stepNumber('#/q?step=3', two)).toBe(2)
    expect(stepNumber('#/q?step=3', changeAnswer(two, 'where', 'tech'))).toBe(3)
  })
  it('даже при блокировке памяти можно пройти опрос и стереть ответы', () => {
    vi.stubGlobal('localStorage', {
      setItem() {
        throw new Error()
      },
      getItem() {
        throw new Error()
      },
    })
    expect(saveAnswers({ likes: ['draw', 'teach'], where: 'people', when: 'any' })).toBe(false)
    expect(isComplete(readAnswers())).toBe(true)
    clearTemporaryAnswers()
    expect(isComplete(readAnswers())).toBe(false)
  })
  it('прошедшие, чужие и неактивные встречи не дают балл', () => {
    const adult = { active: true, pathId: 'a', slots: [{ school: 'demo', start: '2026-12-17' }] }
    expect([
      ...pathsWithSlots([adult, { ...adult, active: false, pathId: 'b' }], 'demo', 0),
    ]).toEqual(['a'])
    expect(pathsWithSlots([adult], 'other', 0).size).toBe(0)
    expect(pathsWithSlots([adult], 'demo', Date.parse('2026-12-18')).size).toBe(0)
  })
  it('все 180 вариантов анкеты дают три разные карточки с переводами', () => {
    let count = 0
    const { likes, where, when } = options
    for (const [i, a] of likes.entries())
      for (const b of likes.slice(i + 1)) {
        for (const w of where)
          for (const level of when) {
            const list = pick([a, b], w, level, ['electrician'])
            expect(new Set(list.map((p) => p.id)).size).toBe(3)
            for (const code of list.flatMap((p) => p.why)) {
              const key = code === 'default' ? 'paths.other' : 'why.' + code
              expect(ru[key] && kk[key]).toBeTruthy()
            }
            count++
          }
      }
    expect(count).toBe(180)
  })
})
