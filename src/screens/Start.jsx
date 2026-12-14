// Э1. Старт — #/  (Ф3, Issue №12). Владелец: Федя.
// Главное — кнопка «Начать»: она стоит сразу под подзаголовком, чтобы на телефоне 360 px
// её было видно без прокрутки. Пункты «что тут будет» — уже под ней.
// Шапка с переключателем языка и подвал — от Нурали (её Screen), здесь только содержимое.
import { getSchool } from '../school.js'
import { readApplication } from '../logic/application.js'
import { t } from '../components/i18nStub.js' // заглушка — заменить на t() Нурали
import Button from '../components/Button.jsx'
import StatusBanner from '../components/StatusBanner.jsx'
import Sun from '../components/Sun.jsx'
import './Start.css'

const POINTS = ['start.p1', 'start.p2', 'start.p3']

export default function Start() {
  const school = getSchool() // ?s= в ссылке учителя; неизвестная школа → демо (Э1-6)

  return (
    <main className="start">
      {school.unknown && (
        <StatusBanner type="error" title={t('start.badLink')}>{t('start.badLinkText')}</StatusBanner>
      )}

      {/* Синяя шапка (стиль «Небо»): название, подзаголовок и «Начать» */}
      <div className="start-hero">
        <h1 className="start-title"><Sun /> {t('start.title')}</h1>
        <p className="start-lead">{t('start.lead')}</p>
        <Button href="#/q">{t('start.go')}</Button>
      </div>

      {readApplication() && <Button variant="secondary" href="#/my">{t('my.title')}</Button>}
      <h2>{t('start.whatTitle')}</h2>
      <ol className="start-points">
        {POINTS.map((key) => <li key={key}>{t(key)}</li>)}
      </ol>

      <p className="start-safe">
        {t('start.privacy')} <a href="#/safety">{t('start.safetyLink')}</a>
      </p>
    </main>
  )
}
