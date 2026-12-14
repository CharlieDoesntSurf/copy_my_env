import { withSupabase } from 'npm:@supabase/server@1.10.0'

export default {
  fetch: withSupabase({ auth: 'user' }, async (request, ctx) => {
    if (request.method !== 'POST') {
      return new Response(null, { status: 405, headers: { Allow: 'POST' } })
    }

    // The caller's session and database policies determine which notes count.
    const { count, error } = await ctx.supabase
      .from('notes')
      .select('id', { count: 'exact', head: true })

    if (error || count === null) {
      return Response.json({ error: 'Could not count notes' }, { status: 500 })
    }
    return Response.json({ count }, { headers: { 'Cache-Control': 'no-store' } })
  }),
}
