// Текущая школа — из ссылки учителя: …/zherles/?s=krg-pilot (QR-код).
// Экраны и send.js берут школу и режим ТОЛЬКО отсюда, сами адрес не разбирают.
//
// getSchool() → { id, name, mode, unknown }
//   id      — 'demo' или id школы из config.json (поле schools);
//   name    — название объектом { ru, kk };
//   mode    — 'local' (демо: всё хранится в браузере) или 'remote' (настоящая школа);
//   unknown — true, если в ссылке есть ?s=, но такой школы нет в config.json.
//             Тогда школа — демо, а Э1 показывает «Ссылка устарела или с ошибкой» (Э1-6).
// Без ?s= или с ?s=demo — демо.
//
// Слоты взрослых показываем только своей школы: slot.school === getSchool().id.
//
// В тестах адрес передают строкой: getSchool('?s=krg-pilot').

import config from './data/config.json'

const DEMO_ID = 'demo'

export function getSchool(search = globalThis.location?.search ?? '') {
  const wanted = (new URLSearchParams(String(search ?? '')).get('s') ?? '').trim()
  const found = config.schools.find((school) => school.id === wanted)
  const school = found ?? config.schools.find((item) => item.id === DEMO_ID)
  return {
    id: school.id,
    name: school.name,
    mode: school.mode,
    unknown: wanted !== '' && !found,
  }
}
