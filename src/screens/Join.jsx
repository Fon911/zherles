// Э5. На этом экране можно только выбирать, произвольного ввода нет.
import { useState } from 'react'
import Screen from '../components/Screen.jsx'
import Button from '../components/Button.jsx'
import { Icon } from '../components/ChoiceIcon.jsx'
import { t, pick, useLang } from '../i18n/index.js'
import questions from '../data/questions.json'
import { formatSlot, grades, makeCode, meetings, requestUrl } from '../logic/meeting.js'
import { readApplication, saveApplication } from '../logic/application.js'
import { go } from '../router.js'
import './Meeting.css'

export default function Join({ params }) {
  const options = meetings().filter(item => item.person.id === params.adultId)
  const person = options[0]?.person
  const saved = readApplication()
  const previous = options.some(item => item.slot.id === saved?.slotId) ? saved : null
  return (
    <Screen title={t('join.short')} back={person ? '#/path/' + person.pathId : '#/paths'}>
      <main className="meeting">
        <h1>{t('join.heading')}</h1>
        {saved?.sent ? (
          <Button href="#/my">{t('my.title')}</Button>
        ) : person ? (
          <Booking key={person.id} person={person} options={options} previous={previous} />
        ) : (
          <>
            <p>{t('join.none')}</p>
            <Button href="#/paths">{t('path.toPaths')}</Button>
          </>
        )}
      </main>
    </Screen>
  )
}

function Booking({ person, options, previous }) {
  const language = useLang()
  const [code] = useState(() => previous?.code ?? makeCode())
  const [slotId, setSlot] = useState(previous?.slotId ?? '')
  const [grade, setGrade] = useState(previous?.grade ?? '')
  const [ids, setIds] = useState(previous?.ids ?? [])
  const choice = { code, slotId, grade, ids }
  const url = requestUrl(choice, options)
  const selected = options.find(item => item.slot.id === slotId)
  const missing = !slotId ? 'missingTime' : !grade ? 'missingGrade' : 'missingQ'

  function toggle(id) {
    setIds(current => current.includes(id) ? current.filter(q => q !== id) : [...current, id])
  }

  function openForm() {
    saveApplication(choice) // В этой вкладке остаётся код. Google открывается в соседней.
    go('/my')
  }

  return (
    <>
      <div className="meeting-intro">
        <Icon name="people" />
        <div>
          <strong>{pick(person.role)}</strong>
          <span>{t('join.about')}</span>
          <small>{t('join.demo')}</small>
        </div>
      </div>

      <fieldset>
        <legend>{t('join.time')}</legend>
        <p>{t('join.local')}</p>
        <div className="meeting-times">
          {options.map(({ slot }) => (
            <label key={slot.id} className={slot.id === slotId ? 'selected' : ''}>
              <input type="radio" name="time" checked={slot.id === slotId} onChange={() => setSlot(slot.id)} />
              <span><strong>{formatSlot(slot, language)}</strong>{t('join.' + slot.format)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>{t('join.grade')}</legend>
        <div className="meeting-grades">
          {grades.map(item => (
            <label key={item} className={item === grade ? 'selected' : ''}>
              <input type="radio" name="grade" checked={item === grade} onChange={() => setGrade(item)} />
              {item}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>{t('join.questions')}</legend>
        <p>{t('join.hint')}</p>
        <div className="meeting-questions">
          {questions.map(question => (
            <label key={question.id} className={ids.includes(question.id) ? 'selected' : ''}>
              <input type="checkbox" checked={ids.includes(question.id)} onChange={() => toggle(question.id)} />
              {pick(question)}
            </label>
          ))}
        </div>
        <p role="status">{t('join.count', { count: ids.length })}</p>
      </fieldset>

      <div className="meeting-send">
        {url ? (
          <>
            <p><strong>{t('join.code')} · {code}</strong>{formatSlot(selected.slot, language)}</p>
            <p>{t('join.next')}</p>
            <a className="btn btn-primary" href={url} target="_blank" rel="noopener noreferrer"
              onClick={openForm}>
              {t('join.send')}
            </a>
          </>
        ) : (
          <>
            <p role="status">{t('join.' + missing)}</p>
            <Button disabled>{t('join.send')}</Button>
          </>
        )}
      </div>
    </>
  )
}
