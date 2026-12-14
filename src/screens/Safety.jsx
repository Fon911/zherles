// Э7. Данные и безопасность — #/safety  (Ф3, Issue №12). Владелец: Федя.
// Что хранится, что не собираем, как проходят встречи, куда звонить, и кнопка «Стереть».
// Стирание — в два шага: сначала «Точно стереть?», потом «Готово». Случайно не нажмёшь.
// Шапка и подвал — от Нурали (её Screen), здесь только содержимое.
import { useState } from 'react'
import config from '../data/config.json'
import { eraseMyData } from '../logic/eraseMyData.js'
import { clearTemporaryAnswers } from '../logic/answers.js'
import { clearTemporaryApplication } from '../logic/application.js'
import { t } from '../components/i18nStub.js' // заглушка — заменить на t() Нурали
import Button from '../components/Button.jsx'
import StatusBanner from '../components/StatusBanner.jsx'
import SourceNote from '../components/SourceNote.jsx'
import './Safety.css'

const STORED = ['safety.stored1', 'safety.stored2', 'safety.stored3']
const MEET = ['safety.meet1', 'safety.meet2', 'safety.meet3']
// Где сверяли номер 111 (задание Ф3: «перед сдачей сверить на gov.kz»)
const SOURCE_111 = 'https://www.gov.kz/situations/677/1457?lang=ru'

export default function Safety() {
  // Показываем «Готово» только после успешного доступа к хранилищу.
  const [erase, setErase] = useState('idle')

  function confirmErase() {
    let failed = false
    eraseMyData(undefined, () => { failed = true })
    clearTemporaryAnswers() // Удаляем и выбор, сделанный с заблокированным хранилищем.
    clearTemporaryApplication()
    setErase(failed ? 'failed' : 'done')
  }

  return (
    <main className="safety">
      <h1>{t('safety.title')}</h1>

      <h2>{t('safety.storedTitle')}</h2>
      <p>{t('safety.storedText')}</p>
      <ul className="safety-list">
        {STORED.map((key) => <li key={key}>{t(key)}</li>)}
      </ul>

      <h2>{t('safety.notTitle')}</h2>
      <p>{t('safety.notText')}</p>

      <h2>{t('safety.meetTitle')}</h2>
      <ul className="safety-list">
        {MEET.map((key) => <li key={key}>{t(key, { min: config.minGroup, max: config.maxGroup })}</li>)}
      </ul>

      <h2>{t('safety.helpTitle')}</h2>
      <p>{t('safety.helpText')}</p>
      <Button href="tel:111">{t('safety.call')}</Button>
      <SourceNote>
        <a href={SOURCE_111} target="_blank" rel="noopener noreferrer">{t('safety.callSource')}</a>
      </SourceNote>

      {/* Оба языка ведут в одну форму Фёдора. Ответы ученика в ссылку не добавляем. */}
      {config.complaintFormUrl && (
        <section className="report" aria-labelledby="report-title">
          <h2 id="report-title">{t('report.title')}</h2>
          <p>{t('report.hint')}</p>
          <ol className="safety-list">
            <li>{t('report.what')}</li>
            <li>{t('report.screen')}</li>
          </ol>
          <Button variant="secondary" href={config.complaintFormUrl}>
            {t('safety.report')}
          </Button>
        </section>
      )}

      <h2>{t('safety.eraseTitle')}</h2>
      {erase === 'failed' && <StatusBanner type="error">{t('safety.eraseFailed')}</StatusBanner>}
      {(erase === 'idle' || erase === 'failed') && (
        <>
          <p>{t('safety.eraseText')}</p>
          <Button variant="secondary" onClick={() => setErase('ask')}>{t('safety.erase')}</Button>
        </>
      )}
      {erase === 'ask' && (
        <StatusBanner type="warn" title={t('safety.eraseAsk')}>
          {t('safety.eraseAskText')}
          <Button onClick={confirmErase}>{t('safety.eraseYes')}</Button>
          <Button variant="secondary" onClick={() => setErase('idle')}>{t('safety.eraseNo')}</Button>
        </StatusBanner>
      )}
      {erase === 'done' && (
        <StatusBanner type="ok" title={t('safety.erased')}>{t('safety.erasedText')}</StatusBanner>
      )}

      <div className="safety-leave">
        <b>{t('safety.leave')}</b> {t('safety.leaveText')}
      </div>
    </main>
  )
}
