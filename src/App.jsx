// Связка экранов. Здесь только выбор экрана по адресу — логики нет.
// Владелец: Никита (он же собирает весь продукт вместе).
import { useEffect, useRef } from 'react'
import { useRoute } from './router.js'
import Frame from './components/Screen.jsx'
import { t, useLang } from './i18n/index.js'
import Start from './screens/Start.jsx'
import Questions from './screens/Questions.jsx'
import Paths from './screens/Paths.jsx'
import Path from './screens/Path.jsx'
import Join from './screens/Join.jsx'
import My from './screens/My.jsx'
import Safety from './screens/Safety.jsx'
import NotFound from './screens/NotFound.jsx'

const SCREENS = {
  start: Start,
  questions: Questions,
  paths: Paths,
  path: Path,
  join: Join,
  my: My,
  safety: Safety,
}

export default function App() {
  useLang() // Перерисовываем также экраны Феди, когда ученик меняет язык.
  const route = useRoute()
  const lastPage = useRef('#/') // Если раздел безопасности открыт напрямую, возвращаемся на старт.
  useEffect(() => {
    if (route.name !== 'safety') lastPage.current = window.location.hash || '#/'
  }, [route])
  const Screen = SCREENS[route.name] ?? NotFound
  const page = <Screen key={route.params.id} params={route.params} />
  // На старте уже есть ссылка на безопасность. Вторую внизу не добавляем.
  if (route.name === 'start') return <Frame home title={t('ui.city')} footer={false}>{page}</Frame>
  if (route.name === 'path') return <Frame title={t('ui.path')} back="#/paths">{page}</Frame>
  if (route.name === 'safety') return <Frame back={lastPage.current} footer={false}>{page}</Frame>
  return page // У вопросов и результатов свои настройки шапки.
}
