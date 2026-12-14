// Фильтр контактов (#55): вопрос школьника взрослому не должен содержать контактов —
// телефона, ИИН, почты, ника, названия соцсети или ссылки. Это про безопасность детей:
// школьник и взрослый общаются только на встрече при учителе.
// Перенос ContactFilter.java Ислама (ветка islam/sanitize) на JS.
//
//   sanitize(text) → { ok, found }
//   ok    — true, если текст можно отправить;
//   found — что нашлось: 'phone' | 'iin' | 'email' | 'nick' | 'social' | 'link' | 'tooLong'.
// Коды, а не тексты: что сказать школьнику на казахском или русском, решает экран.
//
// В JS \w и \b понимают только латиницу, даже с флагом u. Поэтому «буква» здесь — [\p{L}\p{N}_],
// а границу слова проверяем сами: L — «перед нами не буква», R — «после нас не буква».

export const MAX_LENGTH = 500 // вопрос взрослому — пара предложений

const W = '[\\p{L}\\p{N}_]'
const L = `(?<!${W})`
const R = `(?!${W})`

// Почта: что-то@домен.зона
const EMAIL_SOURCE = `[\\p{L}\\p{N}_.+-]+@[\\p{L}\\p{N}_-]+(\\.[\\p{L}\\p{N}_-]+)+`
const EMAIL = new RegExp(EMAIL_SOURCE, 'u') // проверка: есть ли почта
const EMAIL_ALL = new RegExp(EMAIL_SOURCE, 'gu') // замена: вырезать все адреса (флаг g — «все», а не первый)

// Телефон: необязательно +7 / 8, затем группы 3-3-2-2 с пробелами, дефисами, скобками.
// До и после — не цифра, поэтому «2020 2021 2022» номером не считается.
const PHONE = /(?<!\d)(\+?[78][\s\-()]*)?\d{3}[\s\-()]*\d{3}[\s\-]*\d{2}[\s\-]*\d{2}(?!\d)/u

// Номер «по одной цифре через пробел»: 8 7 0 1 1 2 3 4 5 6 7 (10+ цифр, между каждой — разделитель)
const SPACED_DIGITS = /(?<!\d)(?:\d[\s.\-]){9,}\d(?!\d)/u

// Номер словами: 7 и больше цифр-слов подряд, на русском или казахском
const DIGIT_WORDS = '(?:ноль|нуль|один|одна|два|две|три|четыре|пять|шесть|семь|восемь|девять|нөл|бір|екі|үш|төрт|бес|алты|жеті|сегіз|тоғыз)'
const PHONE_WORDS = new RegExp(`${L}${DIGIT_WORDS}(?:[\\s,.-]+${DIGIT_WORDS}){6,}${R}`, 'iu')

// ИИН: ровно 12 цифр подряд
const IIN = /(?<!\d)\d{12}(?!\d)/u

// Ник: @ и минимум 2 символа; перед @ не буква (иначе это почта)
const NICK = new RegExp(`${L}@[\\p{L}\\p{N}_.]{2,}`, 'u')

// Ник без @: «ник nurali_2010», «мой логин: test_student»
const NICK_WORD = new RegExp(`${L}(?:ник|никнейм|логин|nick|username)${R}[\\s:—-]+[\\p{L}\\p{N}_.]{3,}`, 'iu')

// Соцсети словами (Ислам дописал «инсте / инсту / инсты»)
const SOCIAL = new RegExp(
  `${L}(?:инстаграм${W}*|инст[аеуы]|insta${W}*|тикток${W}*|tiktok|телеграм${W}*|телег[аеиу]|telegram|тг|tg|ватсап${W}*|вотсап${W}*|whatsapp)${R}`,
  'iu',
)

// Ссылки: http(s)://, www., t.me/, или слово.kz / .ru / .com / .org / .net
const LINK = new RegExp(`https?://|www\\.|t\\.me/|${L}[\\p{L}\\p{N}_-]+\\.(?:kz|ru|com|org|net)${R}`, 'iu')

export function sanitize(text) {
  if (text == null || String(text).trim() === '') return { ok: true, found: [] }
  const str = String(text)
  if (str.length > MAX_LENGTH) return { ok: false, found: ['tooLong'] }

  const found = []
  // Почту ищем первой и вырезаем: иначе «a.b@mail.ru» нашлось бы ещё как ник и как ссылка
  let rest = str
  if (EMAIL.test(rest)) {
    found.push('email')
    rest = rest.replace(EMAIL_ALL, ' ')
  }
  if (PHONE.test(rest) || SPACED_DIGITS.test(rest) || PHONE_WORDS.test(rest)) found.push('phone')
  if (IIN.test(rest)) found.push('iin')
  if (NICK.test(rest) || NICK_WORD.test(rest)) found.push('nick')
  if (SOCIAL.test(rest)) found.push('social')
  if (LINK.test(rest)) found.push('link')
  return { ok: found.length === 0, found }
}
