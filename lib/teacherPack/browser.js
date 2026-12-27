'use client'

// Browser side of the Teacher Pack: sign-in (Supabase Auth, email link or 6-digit code),
// the teacher's status, saved word lists and the PDF download.
//
// The status lives in one small store shared by every component on the page
// (useTeacherPack), so the bar under a tool and the account page agree. While the pack is on,
// <body data-wu-member> is set, which hides the "Made free at" line on printed sheets
// (app/teacher-pack.css).

import { createClient } from '@supabase/supabase-js'
import { useSyncExternalStore } from 'react'
import { SUPABASE_PUBLIC_KEY, SUPABASE_URL } from '@/lib/supabaseEnv'

let client = null
export function getSupabase() {
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true, // the email link lands on /account with the session in the address
        storageKey: 'wordunscramblr-auth',
      },
    })
  }
  return client
}

// ---- Shared status store ----------------------------------------------------------------------

const SIGNED_OUT = { ready: true, signedIn: false, active: false }
let state = { ready: false, signedIn: false, active: false }
const listeners = new Set()
let started = false

function setState(next) {
  state = next
  if (typeof document !== 'undefined') {
    if (next.active) document.body.dataset.wuMember = '1'
    else delete document.body.dataset.wuMember
  }
  for (const l of listeners) l()
}

async function accessToken() {
  const { data } = await getSupabase().auth.getSession()
  return data.session?.access_token || null
}

/** fetch() with the teacher's sign-in attached. */
export async function authFetch(path, options = {}) {
  const token = await accessToken()
  const headers = { ...(options.headers || {}) }
  if (token) headers.Authorization = `Bearer ${token}`
  return fetch(path, { ...options, headers })
}

export async function refreshStatus() {
  const token = await accessToken()
  if (!token) {
    setState(SIGNED_OUT)
    return state
  }
  try {
    const res = await authFetch('/api/teacher-pack/status', { cache: 'no-store' })
    const body = await res.json()
    if (!res.ok) throw new Error(body.error || 'status failed')
    setState({ ready: true, ...body })
  } catch (err) {
    setState({ ...state, ready: true, signedIn: true, error: err.message })
  }
  return state
}

function start() {
  if (started || typeof window === 'undefined') return
  started = true
  const supabase = getSupabase()
  supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') setState(SIGNED_OUT)
    else if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'USER_UPDATED') {
      // Run outside the auth callback: Supabase warns against awaiting its calls inside it.
      setTimeout(refreshStatus, 0)
    }
  })
}

function subscribe(listener) {
  start()
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const SERVER_STATE = { ready: false, signedIn: false, active: false }

/** { ready, signedIn, active, email?, status?, currentPeriodEnd?, cancelAtPeriodEnd?, hasBilling?, configured? } */
export function useTeacherPack() {
  return useSyncExternalStore(subscribe, () => state, () => SERVER_STATE)
}

// ---- Sign-in ----------------------------------------------------------------------------------

export async function sendSignInEmail(email) {
  const { error } = await getSupabase().auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${window.location.origin}/account`, shouldCreateUser: true },
  })
  if (error) throw new Error(error.message)
}

export async function verifyCode(email, code) {
  const { error } = await getSupabase().auth.verifyOtp({ email, token: code.trim(), type: 'email' })
  if (error) throw new Error(error.message)
  await refreshStatus()
}

export async function signOut() {
  await getSupabase().auth.signOut()
  setState(SIGNED_OUT)
}

// ---- Saved word lists (row level security keeps each teacher to their own) --------------------

export async function listWordLists() {
  const { data, error } = await getSupabase()
    .from('teacher_word_lists')
    .select('id, name, words, updated_at')
    .order('updated_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data
}

/** Saves under a name; saving the same name again replaces that list. */
export async function saveWordList(name, words) {
  const { error } = await getSupabase()
    .from('teacher_word_lists')
    .upsert({ name: name.trim(), words }, { onConflict: 'user_id,name' })
  if (error) {
    if (/row-level security/i.test(error.message)) throw new Error('Saving lists is part of the Teacher Pack.')
    throw new Error(error.message)
  }
}

export async function deleteWordList(id) {
  const { error } = await getSupabase().from('teacher_word_lists').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

// ---- Billing and PDFs ---------------------------------------------------------------------------

/** POSTs to a Teacher Pack route that answers { url } and goes there. */
export async function goTo(path) {
  const res = await authFetch(path, { method: 'POST' })
  const body = await res.json().catch(() => ({}))
  if (!res.ok || !body.url) throw new Error(body.error || 'Something went wrong. Please try again.')
  window.location.assign(body.url)
}

export async function downloadPdf(request, filename) {
  const res = await authFetch('/api/teacher-pack/pdf', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || 'The PDF couldn’t be made. Please try again.')
  }
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}
