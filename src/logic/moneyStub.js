// ВРЕМЕННАЯ ЗАГЛУШКА расчёта денег — пока нет PR Ислама (задание И2).
// Владелец заглушки: Федя. Когда функция Ислама готова, MoneyTable берёт её, а этот файл удаляется.
//
// Предложение договора Феди и Ислама (утверждаем вдвоём в чате):
//   moneyLeft(path, cities, { tripsPerMonth, shared }) →
//     { rows: [{ city, salary, rent, fare, left }], best }
//   city   — 'krg' | 'ast' | 'ala' (в этом порядке);
//   salary — { min, max } из paths.json или null, если данных нет (или они битые);
//   rent   — аренда 1-комнатной за месяц; shared: true — половина;
//   fare   — проезд за месяц: цена × tripsPerMonth;
//   left   — { min, max }: зарплата − аренда − проезд; null, если зарплаты нет;
//   best   — город, где остаётся больше (по середине вилки), если сравнивать есть с кем — иначе null.
// Числа точные: округляет только таблица при показе.

export const CITY_ORDER = ['krg', 'ast', 'ala']

// Зарплата годится, если оба числа есть и «от» не больше «до»
function validSalary(s) {
  return s && Number.isFinite(s.min) && Number.isFinite(s.max) && s.min <= s.max ? { min: s.min, max: s.max } : null
}

export function moneyLeft(path, cities, { tripsPerMonth, shared = false }) {
  const rows = CITY_ORDER.map((city) => {
    const salary = validSalary(path?.salary?.[city])
    const rent = shared ? cities[city].rent1room / 2 : cities[city].rent1room
    const fare = cities[city].fareCashless * tripsPerMonth
    const left = salary ? { min: salary.min - rent - fare, max: salary.max - rent - fare } : null
    return { city, salary, rent, fare, left }
  })

  // Сравниваем только города с данными, и только если их хотя бы два
  const withData = rows.filter((row) => row.left)
  const middle = (row) => (row.left.min + row.left.max) / 2
  const best = withData.length >= 2 ? withData.reduce((a, b) => (middle(b) > middle(a) ? b : a)).city : null

  return { rows, best }
}
