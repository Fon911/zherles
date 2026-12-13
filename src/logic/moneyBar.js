// «Живые деньги» (Ф2): полоска «куда уходит зарплата». Владелец: Федя.
// Только расчёт — рисует MoneyTable. Все города одной профессии рисуем в ОДНОМ масштабе,
// поэтому синие куски можно сравнить на глаз: чей длиннее, там и остаётся больше.
//
// Куски полоски (слева направо, в процентах от масштаба):
//   rent  — аренда, fare — проезд (серые);
//   left  — остаётся при любой зарплате из вилки (синий);
//   maybe — остаётся, только если зарплата выше минимума (светло-синий);
//   risk  — эту часть расходов маленькая зарплата не покроет (светло-красный, поверх серого);
//   short — не хватит даже при самой большой зарплате (красный, поверх серого).

// Масштаб — самая большая сумма среди городов с зарплатой: зарплата «до» или все расходы.
// 0 — рисовать нечего.
export function barScale(rows) {
  return rows.reduce((top, row) => (row.salary ? Math.max(top, row.salary.max, row.rent + row.fare) : top), 0)
}

// Куски полоски одного города: [{ type, from, to }], проценты с одним знаком после запятой.
// Нет зарплаты или масштаба — null: полоску не рисуем, в карточке и так написано «нет данных».
export function moneyBar(row, scale) {
  if (!row?.salary || !(scale > 0)) return null
  const { min, max } = row.salary
  const costs = row.rent + row.fare
  const percent = (sum) => Math.round((sum / scale) * 1000) / 10

  const parts = [
    { type: 'rent', from: 0, to: row.rent },
    { type: 'fare', from: row.rent, to: costs },
    { type: 'left', from: costs, to: min },
    { type: 'maybe', from: Math.max(costs, min), to: max },
    { type: 'risk', from: min, to: Math.min(costs, max) },
    { type: 'short', from: max, to: costs },
  ]
  // Кусок, у которого конец не правее начала, — пустой: такого случая у города нет
  return parts
    .filter((part) => part.to > part.from)
    .map((part) => ({ type: part.type, from: percent(part.from), to: percent(part.to) }))
}
