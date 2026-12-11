// Неизвестный адрес после #. Показываем понятный текст, а не белый экран.
export default function NotFound() {
  return (
    <main className="stub">
      <h1>Такой страницы нет</h1>
      <p><a href="#/">На старт</a></p>
    </main>
  )
}
