export type Role = 'officer' | 'teller' | 'citizen'

export interface AuthUser {
  name: string
  email: string
  role: Role
}

const STORAGE_KEY = 'kavach_auth'

// Demo credentials for the hackathon prototype. In production these would be
// validated against the backend / Supabase Auth.
const DEMO_USERS: Record<string, { password: string; user: AuthUser }> = {
  'officer@kavach.in': {
    password: 'kavach123',
    user: { name: 'Inspector Sharma', email: 'officer@kavach.in', role: 'officer' },
  },
  'teller@kavach.in': {
    password: 'kavach123',
    user: { name: 'Bank Teller', email: 'teller@kavach.in', role: 'teller' },
  },
  'citizen@kavach.in': {
    password: 'kavach123',
    user: { name: 'Citizen User', email: 'citizen@kavach.in', role: 'citizen' },
  },
}

export function login(email: string, password: string): AuthUser {
  const entry = DEMO_USERS[email.trim().toLowerCase()]
  if (!entry || entry.password !== password) {
    throw new Error('Invalid email or password')
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entry.user))
  return entry.user
}

export function loginAs(role: Role): AuthUser {
  const map: Record<Role, string> = {
    officer: 'officer@kavach.in',
    teller: 'teller@kavach.in',
    citizen: 'citizen@kavach.in',
  }
  const user = DEMO_USERS[map[role]].user
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
  return user
}

export function logout(): void {
  localStorage.removeItem(STORAGE_KEY)
}

export function getCurrentUser(): AuthUser | null {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as AuthUser
  } catch {
    return null
  }
}

export function isAuthenticated(): boolean {
  return getCurrentUser() !== null
}
