// Как таблица денег показывает числа (Ф2). Владелец: Федя.
// Функция Ислама отдаёт точные числа, а округляем мы — только при показе.
// Пробел между тысячами — неразрывный ( ): «95 000 ₸» не разорвётся на две строки.

const NBSP = ' '

// До тысяч: 94 720 → 95 000. Для минуса округляем так же, как для плюса: −56 500 → −57 000.
export function roundK(n) {
  const r = Math.sign(n) * Math.round(Math.abs(n) / 1000) * 1000
  return r === 0 ? 0 : r // без «−0»
}

// 1234567 → «1 234 567» (минус пишем настоящим знаком «−»)
export function groupDigits(n) {
  const digits = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP)
  return n < 0 ? '−' + digits : digits
}

// Одна сумма: 5280 → «5 000 ₸»
export function formatSum(n) {
  return groupDigits(roundK(n)) + NBSP + '₸'
}

// Вилка: { min: 94720, max: 154720 } → «95 000 – 155 000 ₸». Если после округления концы равны — одно число.
export function formatRange({ min, max }) {
  if (roundK(min) === roundK(max)) return formatSum(min)
  return groupDigits(roundK(min)) + ' – ' + formatSum(max)
}

// Что написать в строке «Остаётся»:
//   none  — зарплаты нет: «нет данных», а не 0;
//   ok    — хватает всегда: вилка;
//   short — не хватает всегда: сколько не хватает (вилка без минуса);
//   mixed — при большой зарплате хватает, при маленькой нет: «до …» и сколько не хватит.
export function leftView(left) {
  if (!left) return { kind: 'none' }
  if (left.min >= 0) return { kind: 'ok', sum: formatRange(left) }
  if (left.max < 0) return { kind: 'short', sum: formatRange({ min: -left.max, max: -left.min }) }
  return { kind: 'mixed', sum: formatSum(left.max), short: formatSum(-left.min) }
}

// «Астана», «Астана и Алматы», «Астана, Алматы и Шымкент»
export function joinNames(names, and) {
  if (names.length < 2) return names.join('')
  return names.slice(0, -1).join(', ') + and + names[names.length - 1]
}
