import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4'

const headers = {
  'Access-Control-Allow-Origin': Deno.env.get('PEBYTES_APP_URL') ?? 'http://localhost:5173',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
}
const json = (status: number, body: Record<string, unknown>) => new Response(JSON.stringify(body), { status, headers })

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers })
  if (request.method !== 'POST') return json(405, { error: 'method_not_allowed' })
  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !anonKey || !serviceRoleKey) return json(503, { error: 'admin_not_configured' })

  const authorization = request.headers.get('Authorization')
  if (!authorization) return json(401, { error: 'authentication_required' })
  const authClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { data: auth, error: authError } = await authClient.auth.getUser()
  if (authError || !auth.user) return json(401, { error: 'invalid_session' })

  const body = await request.json().catch(() => ({}))
  const organizationId = typeof body?.organization_id === 'string' ? body.organization_id : ''
  const status = body?.status
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(organizationId)) return json(400, { error: 'organization_id_invalid' })
  if (status !== 'active' && status !== 'blocked') return json(400, { error: 'status_invalid' })

  const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data: superadmin, error: roleError } = await admin.from('pebytes_superadmins')
    .select('user_id').eq('user_id', auth.user.id).maybeSingle()
  if (roleError || !superadmin) return json(403, { error: 'superadmin_required' })

  const { data: updated, error: updateError } = await admin.rpc('admin_set_organization_status', {
    p_organization_id: organizationId,
    p_status: status,
    p_actor_user_id: auth.user.id,
  })
  if (updateError) {
    const code = updateError.message.includes('organization_not_found') ? 404
      : updateError.message.includes('cancelled_organization_cannot_be_reactivated_here') ? 409
        : 500
    return json(code, { error: 'organization_status_update_failed' })
  }
  return json(200, { success: Boolean(updated) })
})
