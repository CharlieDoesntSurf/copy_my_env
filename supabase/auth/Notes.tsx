import { type FormEvent, useEffect, useState } from 'react'
import { createClient, type Session } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
if (!url || !key?.startsWith('sb_publishable_')) {
  throw new Error('Check your Supabase URL and publishable key in .env.local')
}
const client = createClient(url, key)

export default function Notes({ enableCount = false }: { enableCount?: boolean }) {
  const [session, setSession] = useState<Session | null>()
  useEffect(() => {
    const { data } = client.auth.onAuthStateChange((_event, current) => setSession(current))
    return () => data.subscription.unsubscribe()
  }, [])

  if (session === undefined) return <p>Opening notes…</p>
  if (!session) return <SignIn />
  // Switching accounts unmounts the previous account's notes and pending UI.
  return <Notebook key={session.user.id} email={session.user.email} enableCount={enableCount} />
}

function SignIn() {
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const email = String(values.get('email')).trim()
    const password = String(values.get('password'))
    const create = (event.nativeEvent as SubmitEvent).submitter?.id === 'create'
    setBusy(true)
    const { data, error } = create
      ? await client.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: location.origin + location.pathname },
      })
      : await client.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) setMessage(error.message)
    else if (!data.session) setMessage('Check your inbox to confirm your email, then sign in.')
  }

  return (
    <form onSubmit={submit}>
      <h1>Private notes</h1>
      <label>
        Email <input type='email' name='email' autoComplete='email' required />
      </label>
      <label>
        Password <input type='password' name='password' required />
      </label>
      <button disabled={busy}>Sign in</button>
      <button id='create' disabled={busy}>Create account</button>
      <p role='status'>{message}</p>
    </form>
  )
}

type Note = { id: string; body: string }

function Notebook({ email, enableCount }: { email?: string; enableCount: boolean }) {
  const [notes, setNotes] = useState<Note[] | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    client.from('notes').select('id,body').order('created_at', { ascending: false }).limit(20)
      .then(({ data, error }) => {
        if (!active) return
        if (error) setMessage('Could not load notes. Check access and refresh.')
        setNotes(data ?? [])
      })
    return () => {
      active = false
    }
  }, [])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const body = String(new FormData(form).get('body')).trim()
    if (!body) return setMessage('Type a note first.')
    setBusy(true)
    const { data, error } = await client.from('notes').insert({ body }).select('id,body').single()
    setBusy(false)
    if (error) return setMessage('Save failed. Check the table grants and insert policy.')
    setNotes((current) => [data, ...(current ?? [])].slice(0, 20))
    form.reset()
    setMessage('Saved.')
  }

  async function countAll() {
    setBusy(true)
    const { data, error } = await client.functions.invoke<{ count: number }>('note-count')
    setBusy(false)
    setMessage(
      error || !data
        ? 'Count failed. Check the function deployment.'
        : `Total notes: ${data.count}`,
    )
  }

  async function signOut() {
    const { error } = await client.auth.signOut({ scope: 'local' })
    if (error) setMessage('Sign out failed. Try again.')
  }

  return (
    <main>
      <h1>Private notes</h1>
      <p>
        {email} <button onClick={signOut}>Sign out</button>
      </p>
      <form onSubmit={save}>
        <label>
          New note <input name='body' maxLength={500} required disabled={busy} />
        </label>
        <button disabled={busy || !notes}>Save</button>
      </form>
      {enableCount && <button disabled={busy} onClick={countAll}>Count all my notes</button>}
      <p role='status'>{message}</p>
      <h2>Latest 20</h2>
      {!notes
        ? <p>Loading…</p>
        : notes.length === 0
        ? <p>No notes to show.</p>
        : <ul>{notes.map((note) => <li key={note.id}>{note.body}</li>)}</ul>}
    </main>
  )
}
