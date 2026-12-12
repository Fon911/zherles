# LangSwitch

Переключатель языка ҚАЗ | РУС: бегунок переезжает за 220ms, текст экрана мягко сменяется.

## Правила
- Стоит на первом экране справа сверху и в шапке; выбор запоминается в `localStorage`.
- Первым идёт «ҚАЗ». По умолчанию — язык телефона: `navigator.language` начинается с `kk` — казахский, иначе русский.
- При смене ставь `<html lang="kk">` или `lang="ru"` — так экранный диктор читает правильно.
- После смены добавь заголовку и тексту класс `zh-swap` — появление снизу на 8px.

## Разметка
```html
<div class="zh-lang" data-lang="kk" role="group" aria-label="Тіл / Язык">
  <span class="zh-lang-thumb" aria-hidden="true"></span>
  <button type="button" aria-pressed="true">ҚАЗ</button>
  <button type="button" aria-pressed="false">РУС</button>
</div>
```
Скрипт меняет `data-lang` и `aria-pressed`; бегунок двигает CSS.
