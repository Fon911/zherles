import adults from '../data/adults.json'
import questions from '../data/questions.json'
import config from '../data/config.json'
import ru from '../i18n/ru.json'
import kk from '../i18n/kk.json'
import { getSchool } from '../school.js'
import { upcomingSlots } from './adults.js'

export const grades = ['8', '9', '10']

// В демо часы зафиксированы, как на экране подбора профессий.
export function meetings(school = getSchool(), people = adults) {
  const now = school.mode === 'local' ? Date.parse(config.demoNow) : Date.now()
  return people.filter(person => person.active && person.test).flatMap(person =>
    upcomingSlots(person, now, Infinity)
      .filter(slot => slot.school === school.id)
      .map(slot => ({ person, slot })),
  ).sort((a, b) => Date.parse(a.slot.start) - Date.parse(b.slot.start))
}

// Дата и время в файле уже указаны по Караганде. Часовой пояс телефона их не меняет.
export function formatSlot(slot, language) {
  // На части телефонов Intl для kk отдаёт английские дни и номера месяцев.
  const words = language === 'kk' ? kk : ru
  const date = new Date(slot.date)
  const weekday = words['date.wd.' + date.getUTCDay()]
  const month = words['date.m.' + (date.getUTCMonth() + 1)]
  return weekday + ', ' + date.getUTCDate() + ' ' + month + ' · ' + slot.time
}

// Случайный идентификатор заявки никак не связан с именем или телефоном.
export function makeCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = crypto.getRandomValues(new Uint8Array(8))
  return Array.from(bytes, n => alphabet[n % alphabet.length]).join('')
}

// В форму пропускаем только известные значения. Тексты ответов и контакты не нужны.
export function requestUrl({ code, slotId, grade, ids }, options = meetings()) {
  if (typeof code !== 'string' || !/^[A-HJ-NP-Z2-9]{8}$/.test(code) || !grades.includes(grade)) return null
  if (!options.some(item => item.slot.id === slotId)) return null
  if (!Array.isArray(ids) || !ids.length) return null
  const selected = questions.filter(q => ids.includes(q.id)).map(q => q.id)
  if (selected.length !== ids.length) return null

  const url = new URL(config.requestFormUrl)
  const fields = config.requestFormFields
  url.searchParams.set('usp', 'pp_url')
  url.searchParams.set(fields.code, code)
  url.searchParams.set(fields.slot, slotId)
  url.searchParams.set(fields.grade, grade)
  url.searchParams.set(fields.q, selected.join(','))
  // qOwn пропускаем, чтобы «Свой вопрос» остался пустым.
  return url.href
}
