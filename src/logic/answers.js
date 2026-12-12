// Названия полей взяты из Answers.java Ислама. В браузер записываем только коды.
export const options = {
  likes: ['fix', 'build', 'heal', 'teach', 'code', 'draw'],
  where: ['people', 'tech', 'outdoor', 'computer'],
  when: ['after9', 'after11', 'any'],
}

const key = 'zh.answers'
let temporary = null // Если запись запрещена, сохраняем ответы до закрытия страницы.

export function cleanLikes(likes) {
  if (!Array.isArray(likes)) return []
  const known = likes.filter((value) => options.likes.includes(value)) // Пропускаем неизвестное.
  return [...new Set(known)].slice(0, 2) // Берём первые два разных занятия.
}

export function normalize(data) {
  return {
    likes: cleanLikes(data?.likes),
    where: options.where.includes(data?.where) ? data.where : null,
    when: options.when.includes(data?.when) ? data.when : null,
  }
}

export function readAnswers() {
  if (temporary) return temporary
  try {
    return normalize(JSON.parse(localStorage.getItem(key))) // При первом запуске получим пустой выбор.
  } catch {
    return normalize(null) // Повреждённая запись не должна закрывать опрос.
  }
}

export function saveAnswers(data) {
  const answers = normalize(data)
  try {
    localStorage.setItem(key, JSON.stringify(answers)) // В хранилище помещается строка.
    temporary = null
    return true
  } catch {
    temporary = answers
    return false
  }
}

export function clearTemporaryAnswers() {
  temporary = null // Вызываем и при удалении данных через экран безопасности.
}

export function isComplete(answers) {
  return answers.likes.length === 2 && Boolean(answers.where && answers.when)
}

export function changeAnswer(answers, field, value) {
  if (field !== 'likes') return normalize({ ...answers, [field]: value })
  const before = answers.likes
  const likes = before.includes(value)
    ? before.filter((item) => item !== value) // Повторное нажатие снимает галочку.
    : [...before, value] // Новый выбор попадает в конец списка.
  return normalize({ ...answers, likes })
}

export function stepNumber(hash, answers) {
  // В адресе хранится только шаг. Сами ответы остаются на устройстве.
  const step = new URLSearchParams(hash.split('?')[1] || '').get('step')
  if (answers.likes.length !== 2) return 1
  if (step === '3' && answers.where) return 3
  return step === '2' || step === '3' ? 2 : 1
}
