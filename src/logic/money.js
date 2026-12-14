// Деньги на старте (#55): сколько остаётся новичку после аренды и проезда.
// Перенос MoneyCalculator.java Ислама (ветка islam/compare-money) на JS — сайт статический, Java в браузере нет.
//
// Договор с таблицей Феди (MoneyTable.jsx):
//   moneyLeft(path, cities, { tripsPerMonth, shared }) → { rows: [{ city, salary, rent, fare, left }], best }
//   city   — 'krg' | 'ast' | 'ala', всегда в этом порядке;
//   salary — { min, max } из paths.json или null, если данных нет или они битые;
//   rent   — аренда 1-комнатной в месяц; shared: true — половина;
//   fare   — проезд в месяц: цена поездки × tripsPerMonth;
//   left   — { min, max }: зарплата − аренда − проезд; null, если зарплаты нет («нет данных» ≠ 0);
//   best   — город, где середина остатка больше; null, если городов с данными меньше двух.
// Числа точные: округляет только таблица. Налоги не вычитаем — на сайте это подписано.

export const CITY_ORDER = ['krg', 'ast', 'ala']

// Зарплата годится, если оба числа — настоящие числа, «от» не меньше нуля и не больше «до».
// «Договорная», пустая или перепутанная вилка → null, то есть «нет данных».
export function validSalary(salary) {
  if (
    salary &&
    Number.isFinite(salary.min) &&
    Number.isFinite(salary.max) &&
    salary.min >= 0 &&
    salary.min <= salary.max
  ) {
    return { min: salary.min, max: salary.max }
  }
  return null
}

const middle = (row) => (row.left.min + row.left.max) / 2

// Город с самой большой серединой остатка. Строго «больше»: при равенстве остаётся город, который раньше в списке.
export function bestCity(rows) {
  const withData = rows.filter((row) => row.left)
  if (withData.length < 2) return null // сравнивать не с кем — честнее промолчать
  let best = withData[0]
  for (const row of withData) {
    if (middle(row) > middle(best)) best = row
  }
  return best.city
}

export function moneyLeft(path, cities, { tripsPerMonth, shared = false } = {}) {
  const rows = []
  for (const city of CITY_ORDER) {
    const costs = cities?.[city]
    if (!costs) continue // города нет в cities.json — строку не показываем
    const salary = validSalary(path?.salary?.[city])
    const rent = shared ? costs.rent1room / 2 : costs.rent1room
    const fare = costs.fareCashless * tripsPerMonth
    const left = salary ? { min: salary.min - rent - fare, max: salary.max - rent - fare } : null
    rows.push({ city, salary, rent, fare, left })
  }
  return { rows, best: bestCity(rows) }
}
