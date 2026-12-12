import { useState } from 'react'
import Screen from '../components/Screen.jsx'
import Button from '../components/Button.jsx'
import StatusBanner from '../components/StatusBanner.jsx'
import { Icon } from '../components/ChoiceIcon.jsx'
import { t, useLang } from '../i18n/index.js'
import { options, readAnswers, saveAnswers, changeAnswer, stepNumber } from '../logic/answers.js'
import './Questions.css'

const fields = ['likes', 'where', 'when'] // Порядок вопросов совпадает с полями Ислама.
const links = ['#/q', '#/q?step=2', '#/q?step=3', '#/paths']

export default function Questions() {
  useLang() // Переводим вопрос и варианты без сброса выбора.
  const [answers, setAnswers] = useState(readAnswers) // Восстанавливаем ответы при открытии.
  const [saved, setSaved] = useState(true)
  const step = stepNumber(window.location.hash, answers)
  const field = fields[step - 1] // Нумерация массива начинается с нуля.
  const multiple = field === 'likes'
  const count = answers.likes.length
  const ready = multiple ? count === 2 : Boolean(answers[field])

  function choose(value) {
    const next = changeAnswer(answers, field, value)
    setAnswers(next) // Обновляем галочки на экране.
    setSaved(saveAnswers(next)) // Сохраняем сразу, даже до кнопки «Дальше».
  }

  return (
    <Screen title={t('q.title')} back={step === 1 ? '#/' : links[step - 2]}>
      <main className="quiz">
        <div className="quiz-progress" aria-hidden="true">
          {fields.map((name, index) => (
            <span key={name} className={index < step ? 'filled' : ''} />
          ))}
        </div>
        <div aria-live="polite">
          <strong className="quiz-step">{t('q.step', { step })}</strong>
          <h1 id="question">{t('q.' + field)}</h1>
        </div>
        <div className="quiz-hint" id="hint">
          <span>{t(multiple ? 'q.pick' : 'q.one')}</span>
          {multiple && <b role="status">{t('q.count', { count })}</b>}
        </div>
        {/* Подпись делает всю белую карточку доступной для нажатия. */}
        <div
          className="choices"
          role={multiple ? 'group' : 'radiogroup'}
          aria-labelledby="question"
          aria-describedby="hint"
        >
          {options[field].map((value) => {
            const checked = multiple ? answers.likes.includes(value) : answers[field] === value
            const locked = multiple && ready && !checked // После двух отметок можно только снять выбор.
            return (
              <label key={value} className={'choice' + (checked ? ' chosen' : '')}>
                <input
                  type={multiple ? 'checkbox' : 'radio'}
                  name={field}
                  value={value}
                  checked={checked}
                  disabled={locked}
                  onChange={() => choose(value)}
                />
                <span className="choice-picture">
                  <Icon name={value} />
                </span>
                <span>{t('option.' + value)}</span>
                <span className="choice-mark">{checked && <Icon name="check" />}</span>
              </label>
            )
          })}
        </div>
        {!saved && <StatusBanner type="warn">{t('q.unsaved')}</StatusBanner>}
        <div className="quiz-actions">
          {multiple && ready && <p role="status">{t('q.limit')}</p>}
          <Button disabled={!ready} href={links[step]}>
            {t(step === 3 ? 'q.show' : 'q.next')}
          </Button>
        </div>
      </main>
    </Screen>
  )
}
