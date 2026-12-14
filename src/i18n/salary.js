import { t } from './index.js'

// У профессии и у её зарплаты разные метки ТЕСТ. Источник проверяем у самой суммы.
export function isSampleSalary(salary) {
  return !(salary?.test === false && salary.source && salary.date && salary.n > 0)
}

// На Э3 и Э4 одинаково подписываем источник. Интервью в расчёт не входят.
export function salarySource(salary) {
  if (!salary) return t('money.noData')
  if (isSampleSalary(salary)) return t('money.srcTest')
  const date = salary.date.split('-').reverse().join('.')
  if (salary.n === 1 && salary.source.startsWith('enbek.kz, Караганда,')) {
    return t('money.enbek', { date })
  }
  return [salary.source, date].join(', ')
}
