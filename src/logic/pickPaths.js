import { cleanLikes } from './answers.js'

// Браузерная версия PathPicker.java из islam/path-picker (f820cf3).
// Балл за слот даём только активному специалисту из нужной школы.
export function pathsWithSlots(adults, school, now) {
  const available = adults.filter(
    (person) =>
      person.active &&
      person.slots.some((slot) => slot.school === school && Date.parse(slot.start) > now),
  )
  return new Set(available.map((person) => person.pathId))
}

export function pickPaths(answers, paths, pathsWithAdults) {
  if (!paths?.length) return []
  const likes = cleanLikes(answers?.likes)
  const { where, when } = answers || {}

  function score(path) {
    let points = 0
    const why = [] // Записываем причины в том же порядке, что в Java.
    for (const like of likes) {
      if (path.tags?.includes(like)) {
        points += 3
        why.push('like:' + like)
      }
    }
    if (where && path.workStyles?.includes(where)) {
      points += 2
      why.push('where:' + where)
    }
    if (when && when !== 'any' && path.levels?.includes(when)) {
      points += 1 // Уровень учёбы влияет на порядок, но не исключает профессию.
      why.push('when:' + when)
    }
    if (pathsWithAdults?.has(path.id)) {
      points += 1
      why.push('adult')
    }
    return { id: path.id, order: path.order, points, why }
  }

  return paths
    .map(score) // Создаём новый список, исходный каталог не меняется.
    .sort((a, b) => b.points - a.points || a.order - b.order) // Ничья решается по order.
    .slice(0, 3)
    .map(({ id, why }) => ({ id, why: why.length ? why : ['default'] }))
}
