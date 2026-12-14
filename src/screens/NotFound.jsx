import Screen from '../components/Screen.jsx'
import Button from '../components/Button.jsx'
import { t } from '../i18n/index.js'

// Даже по старой ссылке можно сменить язык и вернуться к началу опроса.
export default function NotFound() {
  return (
    <Screen title={t('ui.city')}>
      <main>
        <h1>{t('ui.notFound')}</h1>
        <Button href="#/">{t('my.home')}</Button>
      </main>
    </Screen>
  )
}
