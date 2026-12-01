import { useEffect, useState } from 'react'
import { Navigate, useLocation, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { PROJECT_FLOW } from '../../lib/projects'

const pending = <main style={{ minHeight: '100svh', background: '#130e0d' }} aria-busy="true" />

/** Pages behind sign-in: without a session the visitor goes to /login and comes back afterwards. */
export function RequireAuth({ children }) {
  const location = useLocation()
  const [state, setState] = useState('checking')

  useEffect(() => {
    let active = true
    supabase.auth.getSession().then(({ data }) => active && setState(data.session ? 'in' : 'out'))
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (active && (event === 'SIGNED_OUT' || !session)) setState('out')
    })
    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  if (state === 'checking') return pending
  if (state === 'out') return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}

const stageIndex = (stage) => PROJECT_FLOW.findIndex((step) => step.id === stage)

/**
 * A step of the flow opens only once the project has reached it; typing the
 * address of a later step sends the visitor back to the project page, which
 * offers "continue" at the right step.
 */
export function RequireStage({ min, children }) {
  const { id } = useParams()
  const [allowed, setAllowed] = useState(null)

  useEffect(() => {
    let active = true
    supabase.from('projects').select('stage').eq('id', id).maybeSingle().then(({ data }) => {
      // An unknown project is left to the page itself, which shows "not found".
      if (active) setAllowed(!data || stageIndex(data.stage ?? 'room-input') >= stageIndex(min))
    })
    return () => { active = false }
  }, [id, min])

  if (allowed === null) return pending
  if (!allowed) return <Navigate to={`/project/${id}`} replace />
  return children
}
