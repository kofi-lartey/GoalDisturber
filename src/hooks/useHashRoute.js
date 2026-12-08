import { useEffect, useState } from 'react'

const ROUTES = new Set([
  'home',
  'how-it-works',
  'features',
  'faqs',
  'goal-wall',
  'signup',
  'login',
  'verify-otp',
  'forgot-password',
  'reset-password',
  'account',
  'dashboard',
  'today',
  'calendar',
  'checklists',
  'month-detail',
  'import',
  'describe',
  'parse',
  'nudges',
  'alerts',
  'wall',
  'profile',
  'settings',
  'integrations',
  'feed',
  'accountability',
  'goals',
  'curriculum',
  'curriculum-month',
  'curriculum-checklist',
  'goal-detail',
])

function readRoute() {
  const raw = window.location.hash.replace(/^#\/?/, '')
  const [path, query] = raw.split('?')
  const name = ROUTES.has(path) ? path : 'home'
  const params = Object.fromEntries(new URLSearchParams(query || ''))
  return { name, params }
}

export function useHashRoute() {
  const [route, setRoute] = useState(readRoute)

  useEffect(() => {
    const onHashChange = () => setRoute(readRoute())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  return route
}