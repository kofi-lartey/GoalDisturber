import { createContext, useContext, useEffect, useRef, useState } from 'react'
import api from '../lib/api'
import { clearCurriculumCache } from '../hooks/useResolvedCurriculum'

const AuthContext = createContext(null)

const STORAGE_KEYS = {
  ACCESS_TOKEN: 'gd_access_token',
  OTP_HINT: 'gd_otp_hint',
}

const OTP_CONFIG = {
  LENGTH: 6,
  EXPIRY_MS: 10 * 60 * 1000, // 10 minutes
  RESET_EXPIRY_MS: 15 * 60 * 1000, // 15 minutes
}

function remove(key) {
  localStorage.removeItem(key)
}

function withName(u) {
  if (!u) return u;
  // Backend users carry fullName/nickname, not `name`; much of the UI reads
  // user.name (greetings, profile), which otherwise always falls back.
  return { ...u, name: u.name || u.fullName || u.nickname || '' };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading')
  const accessTokenRef = useRef(null)

  useEffect(() => {
    let cancelled = false

    async function init() {
      const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)
      if (!token) {
        setStatus('anon')
        return
      }

      accessTokenRef.current = token

      try {
        const { user: meUser } = await api.get('/auth/me')
        if (!cancelled) {
          setUser(withName(meUser))
          setStatus('authed')
        }
      } catch (err) {
        // Access token expired or invalid — try refresh via cookie
        if (!cancelled) {
          try {
            const { accessToken } = await api.post('/auth/refresh')
            accessTokenRef.current = accessToken
            localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken)
            const { user: meUser } = await api.get('/auth/me')
            if (!cancelled) {
              setUser(withName(meUser))
              setStatus('authed')
            }
          } catch (refreshErr) {
            if (!cancelled) {
              remove(STORAGE_KEYS.ACCESS_TOKEN)
              accessTokenRef.current = null
              setStatus('anon')
            }
          }
        }
      }
    }

    init()
    return () => { cancelled = true }
  }, [])

  function startSession(accessToken, nextUser) {
    accessTokenRef.current = accessToken
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken)
    setUser(withName(nextUser))
    setStatus('authed')
  }

  function endSession() {
    accessTokenRef.current = null
    remove(STORAGE_KEYS.ACCESS_TOKEN)
    clearCurriculumCache()
    setUser(null)
    setStatus('anon')
  }

  async function signup({ age, fullName, sex, nickname, email, passcode }) {
    await api.post('/auth/signup', { fullName, nickname, email, age, sex, passcode })
    return { success: true }
  }

  async function resendOtp(nickname) {
    await api.post('/auth/otp/resend', { nickname })
    return { success: true }
  }

  async function verifyOtp({ nickname, code }) {
    const { accessToken, user: meUser } = await api.post('/auth/otp/verify', { nickname, code })
    startSession(accessToken, meUser)
    return { user: meUser }
  }

  async function login({ nickname, passcode }) {
    const { accessToken, user: meUser } = await api.post('/auth/login', { nickname, passcode })
    startSession(accessToken, meUser)
    return { user: meUser }
  }

  async function requestPasswordReset({ nickname }) {
    await api.post('/auth/password/forgot', { nickname })
    return { ok: true }
  }

  async function resetPassword({ nickname, code, newPasscode }) {
    await api.post('/auth/password/reset', { nickname, code, newPasscode })
    endSession()
    return { ok: true }
  }

  async function logout() {
    try {
      await api.post('/auth/logout')
    } catch {
      // Ignore errors on logout — clear local state regardless
    }
    endSession()
  }

  function updateUser(patch) {
    setUser((prev) => (prev ? withName({ ...prev, ...(patch || {}) }) : prev))
  }

  const value = {
    user,
    status,
    signup,
    resendOtp,
    verifyOtp,
    login,
    requestPasswordReset,
    resetPassword,
    logout,
    updateUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}
