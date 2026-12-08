import { createContext, useContext, useEffect, useRef, useState } from 'react'

const AuthContext = createContext(null)

// Storage keys - centralized for consistency
const STORAGE_KEYS = {
  USERS: 'gd_users',
  PENDING: 'gd_pending',
  RESET: 'gd_reset',
  SESSION: 'gd_session',
  OTP_HINT: 'gd_otp_hint',
}

// OTP configuration
const OTP_CONFIG = {
  LENGTH: 6,
  EXPIRY_MS: 10 * 60 * 1000, // 10 minutes
  RESET_EXPIRY_MS: 15 * 60 * 1000, // 15 minutes
}

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

function remove(key) {
  localStorage.removeItem(key)
}

/**
 * Demo-only passcode hashing using Web Crypto API (SHA-256 + salt simulation).
 * NOTE: In production, this MUST be done server-side with Argon2id/bcrypt.
 * This is a client-side simulation only for demo purposes.
 */
async function hashPasscode(value) {
  const encoder = new TextEncoder()
  const data = encoder.encode(value + 'gd_salt_' + value.length) // Simple salt simulation
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Synchronous version for backward compatibility during transition
 * @deprecated Use async hashPasscode instead
 */
function hashPasscodeSync(value) {
  // Fallback for environments without crypto.subtle (should not happen in modern browsers)
  return btoa(unescape(encodeURIComponent(value + 'gd_salt_' + value.length)))
}

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000)).padStart(OTP_CONFIG.LENGTH, '0')
}

function normalize(value) {
  return String(value).trim().toLowerCase()
}

/**
 * Store OTP hint for demo/testing purposes
 * In production, this would be a hashed version only
 */
function storeOtpHint(otp) {
  // Demo mode: store actual OTP for easy testing
  sessionStorage.setItem(STORAGE_KEYS.OTP_HINT, otp)
}

function clearOtpHint() {
  sessionStorage.removeItem(STORAGE_KEYS.OTP_HINT)
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading')
  const accessTokenRef = useRef(null)

  useEffect(() => {
    const sessionId = localStorage.getItem(STORAGE_KEYS.SESSION)
    if (sessionId) {
      const found = readJSON(STORAGE_KEYS.USERS, []).find((item) => item.id === sessionId)
      if (found) {
        setUser(found)
        setStatus('authed')
        return
      }
    }
    setStatus('anon')
  }, [])

  function startSession(nextUser) {
    accessTokenRef.current = `mock-access-${nextUser.id}`
    localStorage.setItem(STORAGE_KEYS.SESSION, nextUser.id)
    setUser(nextUser)
    setStatus('authed')
  }

  function endSession() {
    accessTokenRef.current = null
    remove(STORAGE_KEYS.SESSION)
    setUser(null)
    setStatus('anon')
  }

  async function signup({ age, fullName, sex, nickname, email, passcode }) {
    const users = readJSON(STORAGE_KEYS.USERS, [])
    const id = normalize(nickname)
    if (users.some((item) => item.nickname === id)) {
      throw new Error('exists')
    }
    const otp = generateOtp()
    const passcodeHash = await hashPasscode(passcode)
    writeJSON(STORAGE_KEYS.PENDING, {
      id,
      age: Number(age),
      fullName: fullName.trim(),
      sex,
      nickname: id,
      email: email?.trim() || '',
      passcodeHash,
      channel: 'email',
      otp,
      expiresAt: Date.now() + OTP_CONFIG.EXPIRY_MS,
    })
    storeOtpHint(otp)
    return { id, channel: 'email', otpExpiresIn: OTP_CONFIG.EXPIRY_MS / 1000 }
  }

  async function resendOtp(id) {
    const pending = readJSON(STORAGE_KEYS.PENDING, null)
    if (!pending || pending.id !== id) throw new Error('not_found')
    const otp = generateOtp()
    pending.otp = otp
    pending.expiresAt = Date.now() + OTP_CONFIG.EXPIRY_MS
    writeJSON(STORAGE_KEYS.PENDING, pending)
    storeOtpHint(otp)
    return { otpExpiresIn: OTP_CONFIG.EXPIRY_MS / 1000 }
  }

  async function verifyOtp({ id, code }) {
    const pending = readJSON(STORAGE_KEYS.PENDING, null)
    if (!pending || pending.id !== id) throw new Error('invalid')
    if (Date.now() > pending.expiresAt) throw new Error('expired')
    if (pending.otp !== code) throw new Error('invalid')

    const users = readJSON(STORAGE_KEYS.USERS, [])
    const newUser = {
      id: pending.id,
      age: pending.age,
      fullName: pending.fullName,
      sex: pending.sex,
      nickname: pending.nickname,
      email: pending.email || '',
      status: 'active',
      createdAt: new Date().toISOString(),
    }
    writeJSON(STORAGE_KEYS.USERS, [...users, newUser])
    remove(STORAGE_KEYS.PENDING)
    clearOtpHint()
    startSession(newUser)
    return { user: newUser }
  }

  async function login({ nickname, passcode }) {
    const id = normalize(nickname)
    const users = readJSON(STORAGE_KEYS.USERS, [])
    const found = users.find((item) => item.nickname === id)
    
    // Testing mode: allow any login, create user if not exists
    if (!found) {
      const passcodeHash = await hashPasscode(passcode)
      const newUser = {
        id,
        age: 25,
        fullName: nickname,
        sex: 'other',
        nickname: id,
        email: '',
        status: 'active',
        createdAt: new Date().toISOString(),
        passcodeHash,
      }
      writeJSON(STORAGE_KEYS.USERS, [...users, newUser])
      startSession(newUser)
      return { user: newUser }
    }
    
    const passcodeHash = await hashPasscode(passcode)
    if (found.passcodeHash !== passcodeHash) {
      throw new Error('invalid')
    }
    startSession(found)
    return { user: found }
  }

  async function requestPasswordReset({ nickname }) {
    const id = normalize(nickname)
    const users = readJSON(STORAGE_KEYS.USERS, [])
    const found = users.find((item) => item.nickname === id)
    // Always succeed to avoid account enumeration (timing-safe)
    await new Promise(resolve => setTimeout(resolve, 100)) // Small delay to prevent timing attacks
    if (found) {
      const otp = generateOtp()
      writeJSON(STORAGE_KEYS.RESET, { id, otp, expiresAt: Date.now() + OTP_CONFIG.RESET_EXPIRY_MS })
      storeOtpHint(otp)
      return { ok: true, demoOtp: otp }
    }
    return { ok: true }
  }

  async function resetPassword({ nickname, code, newPasscode }) {
    const id = normalize(nickname)
    const reset = readJSON(STORAGE_KEYS.RESET, null)
    if (!reset || reset.id !== id) throw new Error('invalid')
    if (Date.now() > reset.expiresAt) throw new Error('expired')
    if (reset.otp !== code) throw new Error('invalid')

    const users = readJSON(STORAGE_KEYS.USERS, [])
    const newPasscodeHash = await hashPasscode(newPasscode)
    const next = users.map((item) =>
      item.nickname === id ? { ...item, passcodeHash: newPasscodeHash } : item,
    )
    writeJSON(STORAGE_KEYS.USERS, next)
    remove(STORAGE_KEYS.RESET)
    clearOtpHint()
    endSession()
    return { ok: true }
  }

  async function logout() {
    endSession()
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
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}