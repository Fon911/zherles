// Таблица «Деньги на старте» (Ф2). Владелец: Федя.
// Показывает, что посчитала функция денег: сколько остаётся новичку после аренды и проезда
// в Караганде, Астане и Алматы. Сама ничего не считает — только показывает и округляет.
// На узком экране таблица из 4 колонок не помещается, поэтому каждый город — отдельная карточка.
// «Живые деньги» (13.12): в карточке — полоска «куда уходит зарплата» (все города в одном масштабе),
// цифры при галочке «вдвоём» плавно доезжают до новых, у лучшего города — метка «★ Больше всего остаётся».
//   <MoneyTable pathId="electrician" />
import { useEffect, useRef, useState } from 'react'
import paths from '../data/paths.json'
import cities from '../data/cities.json'
import config from '../data/config.json'
import { moneyLeft } from '../logic/moneyStub.js' // заглушка — заменить на функцию Ислама
import { formatRange, formatSum, leftView, joinNames } from '../logic/formatMoney.js'
import { moneyBar, barScale } from '../logic/moneyBar.js'
import { t, pick } from './i18nStub.js' // заглушка — заменить на t() Нурали
import SourceNote from './SourceNote.jsx'
import { isSampleSalary, salarySource } from '../i18n/salary.js'
import { useTweened, reducedMotion } from './useTweened.js'
import './MoneyTable.css'

// Значок «не хватает» — тот же круг с крестиком, что у плашки ошибки
const SHORT_ICON = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6'

function ShortLine({ text }) {
  return (
    <p className="mshort">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d={SHORT_ICON} />
      </svg>
      <span>{text}</span>
    </p>
  )
}

// Откуда цифры в карточке города: тестовая цифра — «тестовая», настоящая — источник и дата
function sourceText(row, salary) {
  const city = cities[row.city]
  const dmy = (iso) => (iso ? iso.split('-').reverse().join('.') : null) // «2026-10-28» → «28.10.2026»
  const from = (test, source, date) => (test ? t('money.srcTest') : [source, dmy(date)].filter(Boolean).join(', '))
  return [
    t('money.srcSalary') + ' ' + salarySource(salary),
    t('money.srcRent') + ' ' + from(city.rentTest, city.rentSource, city.rentDate)
      + (city.rentChecked === false ? ' (' + t('money.rentUnverified') + ')' : ''),
    t('money.srcFare') + ' ' + (city.fareChecked === false
      ? city.fareSource.split(':')[0] + ' (' + t('money.fareUnverified') + ')'
      : from(city.fareTest, city.fareSource, null)),
  ].join('. ') + '.'
}

// Карточка «вырастает», когда впервые видна на экране хотя бы наполовину.
// Нет IntersectionObserver или «уменьшить движение» — сразу видна целиком.
function useSeen() {
  const ref = useRef(null)
  const [seen, setSeen] = useState(() => !globalThis.IntersectionObserver || reducedMotion())
  useEffect(() => {
    if (seen || !ref.current) return undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setSeen(true)
    }, { threshold: 0.5 })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [seen])
  return [ref, seen]
}

// Полоска — только помощь глазу: все цифры рядом написаны текстом, поэтому экранный диктор её пропускает.
// Пока карточку не видели, куски нулевой ширины — потом плавно вырастают (переход в MoneyTable.css).
function Bar({ parts, seen }) {
  return (
    <div className="mbar" aria-hidden="true">
      {parts.map((part) => (
        <i
          key={part.type}
          className={'mbar-' + part.type}
          style={seen ? { left: part.from + '%', width: part.to - part.from + '%' } : { left: 0, width: 0 }}
        />
      ))}
    </div>
  )
}

// Карточка одного города
function City({ row, path, shared, isBest, scale }) {
  const [ref, seen] = useSeen()
  // Аренда и остаток при галочке «вдвоём» не прыгают, а плавно доезжают до новых сумм
  const rent = useTweened(row.rent)
  const leftMin = useTweened(row.left ? row.left.min : null)
  const leftMax = useTweened(row.left ? row.left.max : null)
  const salary = path.salary[row.city]
  const view = leftView(row.left ? { min: leftMin, max: leftMax } : null)
  const parts = moneyBar(row, scale)
  const sampleCosts = cities[row.city].rentTest || cities[row.city].fareTest
  const samplePay = salary && isSampleSalary(salary)
  // Реальная вакансия может сочетаться с тестовой арендой или проездом.
  const tag = samplePay ? t('src.test') : sampleCosts ? t('money.partialTest') : null

  return (
    <article ref={ref} className={isBest ? 'city city-best' : 'city'}>
      <div className="city-head">
        <h3>{pick(cities[row.city].name)}</h3>
        {isBest && (
          <span className="mbest">
            <b aria-hidden="true">★</b> {t('money.bestBadge')}
          </span>
        )}
      </div>
      <dl>
        <div className="mrow">
          <dt>{t('money.salary')}</dt>
          <dd>{row.salary ? formatRange(row.salary) : t('money.noData')}</dd>
        </div>
        <div className="mrow">
          <dt className="mdot mdot-rent">{t(shared ? 'money.rentHalf' : 'money.rent')}</dt>
          <dd>−{' '}{formatSum(rent)}</dd>
        </div>
        <div className="mrow">
          <dt className="mdot mdot-fare">{t('money.fare', { trips: config.tripsPerMonth })}</dt>
          <dd>−{' '}{formatSum(row.fare)}</dd>
        </div>
      </dl>
      {parts && <Bar parts={parts} seen={seen} />}
      <div className="mleft">
        <span className={parts ? 'mdot mdot-left' : undefined}>{t('money.left')}</span>
        {view.kind === 'none' && <b className="mnodata">{t('money.noData')}</b>}
        {view.kind === 'ok' && <b>{view.sum}</b>}
        {view.kind === 'mixed' && <b>{t('money.upTo', { sum: view.sum })}</b>}
      </div>
      {view.kind === 'short' && <ShortLine text={t('money.short', { sum: view.sum })} />}
      {view.kind === 'mixed' && <ShortLine text={t('money.shortSome', { sum: view.short })} />}
      <SourceNote tag={tag}>{sourceText(row, salary)}</SourceNote>
    </article>
  )
}

export default function MoneyTable({ pathId }) {
  const [shared, setShared] = useState(false) // «Снимаю квартиру вдвоём» — аренда пополам
  const path = paths.find((p) => p.id === pathId)
  if (!path) return null

  const { rows, best } = moneyLeft(path, cities, { tripsPerMonth: config.tripsPerMonth, shared })
  const scale = barScale(rows) // один масштаб на все города — чтобы полоски можно было сравнить
  const noData = rows.filter((row) => !row.left).map((row) => pick(cities[row.city].name))

  return (
    <section className="money" aria-labelledby="money-title">
      <h2 id="money-title">{t('money.title')}</h2>
      <label className="mshared">
        <input type="checkbox" checked={shared} onChange={(e) => setShared(e.target.checked)} />
        <span>{t('money.shared')}</span>
      </label>
      <div className="cities">
        {rows.map((row) => (
          <City key={row.city} row={row} path={path} shared={shared} isBest={best === row.city} scale={scale} />
        ))}
      </div>
      {best && <p className="msum">{t('money.best', { city: pick(cities[best].name) })}</p>}
      {noData.length > 0 && <p className="msum">{t('money.noCompare', { cities: joinNames(noData, t('ui.and')) })}</p>}
      <p className="mnote">{t('money.note')}</p>
    </section>
  )
}
