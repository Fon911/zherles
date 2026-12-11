// Связка экранов. Здесь только выбор экрана по адресу — логики нет.
// Владелец: Никита (он же собирает весь продукт вместе).
import { useRoute } from './router.js'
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
  const route = useRoute()
  const Screen = SCREENS[route.name] ?? NotFound
  return <Screen params={route.params} />
}
