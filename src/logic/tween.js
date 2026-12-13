// Плавный переход числа (Ф2, «Живые деньги»): где число должно быть, когда прошла доля progress пути.
// Сначала быстро, потом медленно (easeOutCubic) — так движение выглядит естественно.
// progress меньше 0 — ещё в начале, больше 1 — уже на месте.
export function tweenAt(from, to, progress) {
  const p = Math.min(1, Math.max(0, progress))
  const eased = 1 - (1 - p) ** 3
  return from + (to - from) * eased
}
