import { getSchool } from '../school.js'
import { requestUrl } from './meeting.js'

// Одна тестовая заявка на школу. При запрете localStorage держим её до перезагрузки.
const key = () => 'zh.request.' + getSchool().id
let temporary = null

export function readApplication() {
  if (temporary?.key === key()) return temporary.data
  try {
    const data = JSON.parse(localStorage.getItem(key()))
    return data && requestUrl(data) ? data : null
  } catch {
    return null // Повреждённая запись или закрытое хранилище.
  }
}

export function saveApplication(data) {
  if (!requestUrl(data)) return false
  const { code, slotId, grade, ids, sent } = data
  const record = { code, slotId, grade, ids, sent: sent === true }
  try {
    localStorage.setItem(key(), JSON.stringify(record))
    temporary = null
    return true
  } catch {
    temporary = { key: key(), data: record }
    return false
  }
}

export function isTemporary() {
  return temporary?.key === key()
}

export function clearTemporaryApplication() {
  temporary = null
}

export function removeApplication() {
  try {
    localStorage.removeItem(key())
  } catch {
    if (!isTemporary()) return false
  }
  clearTemporaryApplication()
  return true
}
