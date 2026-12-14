import Screen from '../components/Screen.jsx'
import Button from '../components/Button.jsx'
import SourceNote from '../components/SourceNote.jsx'
import StatusBanner from '../components/StatusBanner.jsx'
import { Icon } from '../components/ChoiceIcon.jsx'
import { t, useLang, pick } from '../i18n/index.js'
import { readAnswers, isComplete } from '../logic/answers.js'
import { pickPaths, pathsWithSlots } from '../logic/pickPaths.js'
import { formatRange } from '../logic/formatMoney.js'
import { getSchool } from '../school.js'
import paths from '../data/paths.json'
import adults from '../data/adults.json'
import interviews from '../data/interviews.json'
import config from '../data/config.json'
import './Paths.css'

const symbols = {
  electrician: 'tech',
  nurse: 'heal',
  programmer: 'code',
  teacher: 'teach',
  welder: 'fix',
  designer: 'draw',
}

function Salary({ path }) {
  // Наблюдение из интервью показываем только с источником, отдельно от демо-расчётов.
  const story = interviews[path.id]
  if (story) {
    return (
      <div className="result-pay">
        <span>{t('path.interviewPay')}</span>
        <strong>{formatRange(story.estimate)}</strong>
        <SourceNote tag={t('path.interviewTag')}>{story.date.split('-').reverse().join('.')}</SourceNote>
      </div>
    )
  }
  const salary = path.salary?.krg // На карточке показываем только Караганду.
  if (!Number.isFinite(salary?.min) || !Number.isFinite(salary?.max) || salary.min > salary.max) {
    return <SourceNote>{t('paths.noSalary')}</SourceNote>
  }
  const test = path.test || salary.test
  const date = salary.date?.split('-').reverse().join('.')
  return (
    <div className="result-pay">
      <span>{t('paths.salary')}</span>
      <strong>{formatRange(salary)}</strong>
      {test ? (
        <SourceNote tag={t('src.test')}>{t('src.notReal')}</SourceNote>
      ) : (
        <SourceNote>
          {[salary.source || t('paths.noSource'), date].filter(Boolean).join(', ')}
        </SourceNote>
      )}
    </div>
  )
}

function Card({ path, why, answers }) {
  const name = pick(path.name)
  const matches = why.filter((code) => code !== 'adult' && code !== 'default')
  // Ислам даёт балл за класс, но не исключает другие варианты. Объясняем разницу.
  const mismatch = answers.when && answers.when !== 'any' && !path.levels.includes(answers.when)
  return (
    <article className="result" aria-labelledby={path.id}>
      <h2 id={path.id}>
        <span className="result-icon">
          <Icon name={symbols[path.id] || 'jobs'} />
        </span>
        {name}
      </h2>
      {matches.length > 0 && (
        <>
          <b>{t('paths.why')}</b>
          <ul>
            {matches.map((code) => (
              <li key={code}>{t('why.' + code)}</li>
            ))}
          </ul>
        </>
      )}
      {why.includes('default') && <p>{t('paths.other')}</p>}
      {why.includes('adult') && <p>{t('why.adult')}</p>}
      {mismatch && <StatusBanner type="warn">{t('paths.only.' + path.levels[0])}</StatusBanner>}
      <Salary path={path} />
      <Button variant="secondary" href={'#/path/' + path.id}>
        {t('paths.more')}
        <span className="sr-profession">{' ' + name}</span>
      </Button>
    </article>
  )
}

export default function Paths() {
  useLang()
  const answers = readAnswers()
  const school = getSchool()
  const now = school.mode === 'local' ? Date.parse(config.demoNow) : Date.now()
  const available = pathsWithSlots(adults, school.id, now)
  const results = isComplete(answers) ? pickPaths(answers, paths, available) : []
  const personal = results.length > 0
  const cards = personal ? results : pickPaths(null, paths) // Примеры не выдаём за рекомендации.

  return (
    <Screen back="#/q" title={t('paths.header')}>
      <main className="results">
        <h1>{t(personal ? 'paths.title' : 'paths.examples')}</h1>
        {personal ? <p>{t('paths.intro')}</p> : <StatusBanner>{t('paths.empty')}</StatusBanner>}
        {cards.map(({ id, why }) => {
          const path = paths.find((item) => item.id === id) // Код профессии связывает подбор с каталогом.
          return (
            path && (
              <Card
                key={id}
                path={path}
                why={personal ? why : []}
                answers={personal ? answers : {}}
              />
            )
          )
        })}
        <Button href="#/q">{t(personal ? 'paths.edit' : 'paths.begin')}</Button>
      </main>
    </Screen>
  )
}
