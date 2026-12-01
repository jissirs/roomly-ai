import { supabase } from './supabase'

const USER_CACHE_KEY = 'roomlyai_user'

function cacheUser(user) {
  const firstName = user.user_metadata?.first_name
  const lastName = user.user_metadata?.last_name
  const name = [firstName, lastName].filter(Boolean).join(' ')
  const cached = { id: user.id, email: user.email, name: name || undefined }
  localStorage.setItem(USER_CACHE_KEY, JSON.stringify(cached))
  return cached
}

export async function register(email, password, { firstName, lastName } = {}) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { first_name: firstName, last_name: lastName } },
  })
  if (error) throw error
  // With "Confirm email" enabled in Supabase, signUp succeeds but returns no
  // session — the user can't reach /home until they click the emailed link.
  if (!data.session) {
    const pending = new Error('EMAIL_CONFIRMATION_REQUIRED')
    throw pending
  }
  return cacheUser(data.user)
}

export async function login(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return cacheUser(data.user)
}

export async function logout() {
  await supabase.auth.signOut()
  localStorage.removeItem(USER_CACHE_KEY)
}

export async function isAuthenticated() {
  const { data } = await supabase.auth.getSession()
  return Boolean(data.session)
}

/** Access token for calling the separate AI backend (OpenAI-backed endpoints). */
export async function getAccessToken() {
  const { data } = await supabase.auth.getSession()
  return data.session?.access_token ?? null
}

/** Cached synchronously from the last login/register — good enough for display (e.g. topbar). */
export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(USER_CACHE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/** Emails a one-time reset link (Supabase). The link opens /reset-password signed in for recovery only. */
export async function requestPasswordReset(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` })
  if (error) throw error
}

/** Sets the password of the account the recovery link signed in, then ends that session. */
export async function setNewPassword(password) {
  const { error } = await supabase.auth.updateUser({ password })
  if (error) throw error
  await supabase.auth.signOut()
  localStorage.removeItem(USER_CACHE_KEY)
}

/** Changes the display name shown in the app (stored on the Supabase user). */
export async function updateProfile({ firstName, lastName }) {
  const { data, error } = await supabase.auth.updateUser({ data: { first_name: firstName, last_name: lastName } })
  if (error) throw error
  return cacheUser(data.user)
}

/** Deletes the account, its projects and every stored picture, then signs out. */
export async function deleteAccount() {
  const { api } = await import('./api')
  await api.post('/account/delete', {})
  await supabase.auth.signOut().catch(() => {})
  localStorage.removeItem(USER_CACHE_KEY)
}
