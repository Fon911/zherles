// Хук «число бежит» (Ф2, «Живые деньги»): вместо скачка к новому значению число плавно доезжает за duration мс.
// Нажали галочку посреди движения — едет дальше с того места, где было, без скачков.
// null (нет данных), «уменьшить движение» в телефоне или нет браузера — значение ставится сразу.
import { useEffect, useRef, useState } from 'react'
import { tweenAt } from '../logic/tween.js'

export const reducedMotion = () => Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

export function useTweened(target, duration = 600) {
  const [shown, setShown] = useState(target)
  const last = useRef(target) // последнее показанное значение — с него начинается следующее движение

  useEffect(() => {
    const begin = last.current
    if (target === null || begin === null || begin === target || reducedMotion() || !globalThis.requestAnimationFrame) {
      last.current = target
      setShown(target)
      return undefined
    }
    const start = performance.now()
    let frame = requestAnimationFrame(function step(now) {
      const progress = (now - start) / duration
      // В конце ставим ровно target: дробная середина + разница может не совпасть с ним до последнего знака
      const value = progress >= 1 ? target : tweenAt(begin, target, progress)
      last.current = value
      setShown(value)
      if (progress < 1) frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [target, duration])

  return shown
}
