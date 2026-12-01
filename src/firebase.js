// Optional Firebase auth. If no keys are configured the app runs in
// local Demo Mode — fully working, zero configuration.

import { initializeApp } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
}

export const firebaseEnabled = Boolean(config.apiKey && config.projectId)

let auth = null
if (firebaseEnabled) {
  try {
    auth = getAuth(initializeApp(config))
  } catch (e) {
    console.warn('Firebase init failed, falling back to local mode:', e)
  }
}

export async function emailLogin(email, password) {
  if (!auth) throw new Error('Login is not configured — use Demo Mode.')
  const cred = await signInWithEmailAndPassword(auth, email, password)
  return cred.user
}

export async function emailSignup(email, password) {
  if (!auth) throw new Error('Signup is not configured — use Demo Mode.')
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  return cred.user
}

export async function logout() {
  if (auth) await signOut(auth)
}
