import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4'

const corsHeaders = {
  'Access-Control-Allow-Origin': Deno.env.get('PEBYTES_APP_URL') ?? 'http://localhost:5173',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Content-Type': 'application/json',
}
const json = (status: number, body: Record<string, unknown>) => new Response(JSON.stringify(body), { status, headers: corsHeaders })

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (request.method !== 'POST' && request.method !== 'GET') return json(405, { error: 'method_not_allowed' })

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

  const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data: superadmin, error: roleError } = await admin.from('pebytes_superadmins')
    .select('user_id').eq('user_id', auth.user.id).maybeSingle()
  if (roleError || !superadmin) return json(403, { error: 'superadmin_required' })

  const { data: organizations, error: organizationsError } = await admin.from('organizations')
    .select('id, name, preferred_sector, status, created_at')
    .order('created_at', { ascending: false })
    .limit(500)
  if (organizationsError) return json(500, { error: 'admin_query_failed' })
  const organizationIds = (organizations ?? []).map((row) => row.id)
  const { data: subscriptions, error: subscriptionsError } = organizationIds.length
    ? await admin.from('subscriptions').select('organization_id, amount, status, last_paid_at, current_period_end, grace_period_ends_at').in('organization_id', organizationIds)
    : { data: [], error: null }
  if (subscriptionsError) return json(500, { error: 'admin_query_failed' })
  const subscriptionByOrganization = new Map((subscriptions ?? []).map((row) => [row.organization_id, row]))

  // Não devolve email, telefone, CPF/CNPJ, endereço ou credenciais ao painel.
  const accounts = (organizations ?? []).map((organization) => {
    const subscription = subscriptionByOrganization.get(organization.id)
    return {
      organization_id: organization.id,
      company_name: organization.name,
      preferred_sector: organization.preferred_sector,
      organization_status: organization.status,
      subscription_status: subscription?.status ?? 'missing',
      amount: subscription?.amount ?? 49.9,
      last_paid_at: subscription?.last_paid_at ?? null,
      grace_period_ends_at: subscription?.grace_period_ends_at ?? null,
      created_at: organization.created_at,
    }
  })
  return json(200, { accounts })
})
