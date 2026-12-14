// «Стереть мои данные с телефона» (Э7). Владелец: Федя.
// Удаляет из localStorage всё, что сайт сохранил: у нас все ключи начинаются на «zh.».
// Чужие ключи (других сайтов на том же адресе) не трогаем.
// storage передаём параметром — так функцию можно проверить в тесте без браузера.
// Возвращает, сколько ключей удалено. localStorage запрещён или его нет — 0, без падения.
export function eraseMyData(storage, onError) {
  try {
    if (storage === undefined) storage = globalThis.localStorage // Доступ сам может вызвать исключение.
    if (!storage) return 0
    const mine = []
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i)
      if (key && key.startsWith('zh.')) mine.push(key)
    }
    // Удаляем после обхода: если удалять внутри цикла, номера ключей сдвинутся
    for (const key of mine) storage.removeItem(key)
    return mine.length
  } catch {
    // Ноль также возвращается при пустом хранилище. Об ошибке сообщаем отдельно.
    onError?.()
    return 0
  }
}
