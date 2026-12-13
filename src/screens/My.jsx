// Э6. У Google Формы нет обратного вызова. Ученик сам отмечает отправку.
import { useState } from 'react'
import Screen from '../components/Screen.jsx'
import Button from '../components/Button.jsx'
import StatusBanner from '../components/StatusBanner.jsx'
import { t, pick, useLang } from '../i18n/index.js'
import { meetings, requestUrl, formatSlot } from '../logic/meeting.js'
import { readApplication, saveApplication, removeApplication, isTemporary } from '../logic/application.js'
import './Meeting.css'

export default function My() {
  const language = useLang()
  const [data, setData] = useState(readApplication)
  const [mode, setMode] = useState('view')
  const item = meetings().find(({ slot }) => slot.id === data?.slotId)

  function confirmSent() {
    const updated = { ...data, sent: true }
    saveApplication(updated)
    setData(updated)
  }

  function cancel() {
    if (!removeApplication()) return setMode('failed')
    setData(null)
    setMode('removed')
  }

  return (
    <Screen back={item ? '#/path/' + item.person.pathId : '#/'}>
      <main className="meeting">
        <h1>{t('my.title')}</h1>
        {!item ? (
          <>
            <p role="status">{t(mode === 'removed' ? 'my.removed' : 'my.empty')}</p>
            <Button href="#/">{t('my.home')}</Button>
          </>
        ) : (
          <>
            <div className="meeting-intro">
              <div>
                <strong>{pick(item.person.role)}</strong>
                <span>{formatSlot(item.slot, language)}</span>
                <span>{t('join.' + item.slot.format)} · {t('join.local')}</span>
                <small>{t('join.demo')}</small>
              </div>
            </div>
            <div className="meeting-send">
              <p>{t('join.code')}</p>
              <strong className="meeting-code">{data.code}</strong>
              {isTemporary() && <StatusBanner type="warn">{t('my.saveCode')}</StatusBanner>}
              {mode === 'ask' ? (
                <>
                  <StatusBanner type="warn" title={t('my.ask')}>
                    {t('my.warning', { code: data.code })}
                  </StatusBanner>
                  <Button onClick={() => setMode('view')}>{t('my.keep')}</Button>
                  <Button variant="secondary" onClick={cancel}>{t('my.remove')}</Button>
                </>
              ) : (
                <>
                  {data.sent ? (
                    <StatusBanner title={t('my.wait')}>{t('my.note')}</StatusBanner>
                  ) : (
                    <>
                      <p><strong>{t('join.draft')}</strong>{t('my.check')}</p>
                      <Button onClick={confirmSent}>{t('my.confirm')}</Button>
                      <a className="btn btn-secondary" href={requestUrl(data)} target="_blank" rel="noopener noreferrer">
                        {t('join.reopen')}
                      </a>
                      <Button variant="secondary" href={'#/join/' + item.person.id}>{t('my.edit')}</Button>
                    </>
                  )}
                  {mode === 'failed' && <StatusBanner type="error">{t('my.failed')}</StatusBanner>}
                  <Button variant="secondary" onClick={() => setMode('ask')}>{t('my.cancel')}</Button>
                </>
              )}
            </div>
          </>
        )}
      </main>
    </Screen>
  )
}
