import { useState } from 'react'
import { sb } from './lib'
export default function Auth() {
  const [signup, setSignup] = useState(false), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault(); setBusy(true); setMsg('')
    const { email, password } = Object.fromEntries(new FormData(e.target))
    const { data, error } = signup ? await sb.auth.signUp({ email, password }) : await sb.auth.signInWithPassword({ email, password })
    setMsg(error ? error.message : signup && !data.session ? 'Check your email to confirm your account.' : ''); setBusy(false)
  }
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-3">
        <div className="flex flex-col items-center mb-1 text-center">
          <img src="/logo.png" alt="MVP Live Selling Logo" className="h-16 w-16 object-contain mb-2" />
          <h1 className="text-2xl font-bold text-brand">MVP LIVE SELLING</h1>
        </div>
        <label className="block">Email<input className="input" name="email" type="email" required /></label>
        <label className="block">Password<input className="input" name="password" type="password" minLength="8" required /></label>
        {msg && <p role="alert">{msg}</p>}
        <button className="btn w-full" disabled={busy}>{signup ? 'Create merchant account' : 'Sign in'}</button>
        <button type="button" className="ghost w-full" onClick={() => setSignup(!signup)}>{signup ? 'I already have an account' : 'Create an account'}</button>
      </form>
    </main>
  )
}
