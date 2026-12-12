// Кнопка «Жерлес» (Ф1): большая, во всю ширину колонки, высота не меньше 48 px.
// variant: 'primary' — синяя, главная (одна на экран); 'secondary' — белая с синей рамкой.
// Есть href — получится ссылка <a> (переход на другой экран), нет — обычная <button>.
// Текст передаём внутрь: <Button href="#/q">{t('start.go')}</Button>
import './Button.css'

export default function Button({ variant = 'primary', href, type = 'button', disabled = false, onClick, children }) {
  const className = variant === 'secondary' ? 'btn btn-secondary' : 'btn btn-primary'

  // Ссылка не умеет быть неактивной, поэтому неактивная кнопка — всегда <button disabled>
  if (href && !disabled) {
    return (
      <a className={className} href={href} onClick={onClick}>
        {children}
      </a>
    )
  }

  return (
    <button className={className} type={type} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  )
}
