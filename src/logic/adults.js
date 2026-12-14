// Э4, часть 2 (Ф4): взрослый из профессии и его ближайшие встречи.
// Только расчёты — без React, чтобы проверять тестами (tests/adults.test.js).

// Первый активный взрослый этой профессии, или null — тогда экран честно пишет «пока не нашли»
export function adultFor(adults, pathId) {
  return adults.find((a) => a.active && a.pathId === pathId) ?? null
}

// Встречи, которые ещё впереди: по времени, не больше limit. Прошедшие не показываем — на них не записаться
export function upcomingSlots(adult, now = new Date(), limit = 2) {
  return (adult?.slots ?? [])
    .filter((slot) => new Date(slot.start) > now)
    .sort((a, b) => new Date(a.start) - new Date(b.start))
    .slice(0, limit)
}

// «колледж в Караганде → 3 года в Астане → вернулся» → три шага для линии пути
export function routeSteps(route) {
  return route.split('→').map((step) => step.trim()).filter(Boolean)
}

// По-русски: 1 год, 2 года, 5 лет, 11 лет, 21 год. По-казахски у всех трёх ключей одно слово «жыл»
export function yearsKey(n) {
  const last = n % 10
  const lastTwo = n % 100
  if (last === 1 && lastTwo !== 11) return 'path.years1'
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return 'path.years2'
  return 'path.years5'
}

// { date: '2026-12-17', time: '14:30' } → «17.12 · 14:30» — цифрами, одинаково на обоих языках
export function slotDate(slot) {
  const [, month, day] = slot.date.split('-')
  return `${day}.${month} · ${slot.time}`
}
