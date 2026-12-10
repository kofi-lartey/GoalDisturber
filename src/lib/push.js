import { api } from '../lib/api'

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = atob(base64)
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)))
}

export async function registerWebPush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) throw new Error('Web Push not supported in this browser')
  const reg = await navigator.serviceWorker.register('/sw.js')
  const perm = await Notification.requestPermission()
  if (perm !== 'granted') throw new Error('Notification permission denied')
  const keyRes = await api.get('/notifications/push/vapid-public-key')
  const publicKey = keyRes?.publicKey
  if (!publicKey) throw new Error('VAPID public key not configured')
  const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(publicKey) })
  const json = sub.toJSON()
  await api.post('/notifications/push-subscriptions', { endpoint: json.endpoint, keys: json.keys, userAgent: navigator.userAgent, platform: 'web' })
  return { ok: true }
}
