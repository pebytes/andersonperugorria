import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4'

function corsHeaders(request: Request) {
  const configured = [
    Deno.env.get('PEBYTES_APP_URL') ?? '',
    ...(Deno.env.get('PEBYTES_ALLOWED_ORIGINS') ?? '').split(','),
    'http://localhost:5173',
  ].map((value) => value.trim()).filter(Boolean)
  const origin = request.headers.get('Origin') ?? ''
  const allowed = origin && configured.includes(origin) ? origin : (Deno.env.get('PEBYTES_APP_URL') ?? 'http://localhost:5173')
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
    'Content-Type': 'application/json',
  }
}

function json(request: Request, status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders(request) })
}

function validMercadoPagoUrl(value: unknown) {
  if (typeof value !== 'string') return false
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && (
      url.hostname === 'mercadopago.com.br' || url.hostname.endsWith('.mercadopago.com.br') ||
      url.hostname === 'mercadopago.com' || url.hostname.endsWith('.mercadopago.com') ||
      url.hostname === 'mpago.la'
    )
  } catch { return false }
}

function paidStatus(status: unknown) {
  return ['processed', 'approved', 'paid'].includes(String(status ?? '').toLowerCase())
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(request) })
  if (request.method !== 'POST') return json(request, 405, { error: 'method_not_allowed' })

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const mpAccessToken = Deno.env.get('MP_ACCESS_TOKEN')
    if (!supabaseUrl || !anonKey || !serviceRoleKey || !mpAccessToken) {
      return json(request, 503, { error: 'billing_not_configured' })
    }

    const authorization = request.headers.get('Authorization')
    if (!authorization) return json(request, 401, { error: 'authentication_required' })
    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const { data: authData, error: authError } = await authClient.auth.getUser()
    if (authError || !authData.user) return json(request, 401, { error: 'invalid_session' })
    if (!authData.user.email || !authData.user.email_confirmed_at) {
      return json(request, 403, { error: 'verified_email_required' })
    }

    const body = await request.json().catch(() => ({}))
    const organizationId = typeof body?.organization_id === 'string' ? body.organization_id : ''
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(organizationId)) {
      return json(request, 400, { error: 'organization_id_invalid' })
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const { data: membership, error: membershipError } = await admin
      .from('organization_memberships')
      .select('role')
      .eq('organization_id', organizationId)
      .eq('user_id', authData.user.id)
      .maybeSingle()
    if (membershipError || !membership || membership.role !== 'owner') {
      return json(request, 403, { error: 'organization_owner_required' })
    }

    const { data: organization, error: organizationError } = await admin
      .from('organizations')
      .select('id, status')
      .eq('id', organizationId)
      .maybeSingle()
    if (organizationError || !organization) return json(request, 404, { error: 'organization_not_found' })
    if (['blocked', 'cancelled'].includes(organization.status)) {
      return json(request, 409, { error: 'organization_not_billable' })
    }

    const { data: subscription, error: subscriptionError } = await admin
      .from('subscriptions')
      .select('id, status, last_payment_status, last_paid_at, mp_preapproval_id, checkout_url')
      .eq('organization_id', organizationId)
      .maybeSingle()
    if (subscriptionError || !subscription) return json(request, 404, { error: 'subscription_not_found' })
    if (subscription.last_paid_at && subscription.status === 'authorized' && paidStatus(subscription.last_payment_status)) {
      return json(request, 409, { error: 'subscription_already_active' })
    }

    // Reutiliza um checkout existente enquanto a pré-aprovação segue pendente. Se o
    // Mercado Pago já encerrou o vínculo, limpa a referência para permitir nova tentativa.
    if (subscription.mp_preapproval_id) {
      const existingResponse = await fetch(`https://api.mercadopago.com/preapproval/${encodeURIComponent(subscription.mp_preapproval_id)}`, {
        headers: { Authorization: `Bearer ${mpAccessToken}` },
      })
      if (existingResponse.ok) {
        const existing = await existingResponse.json().catch(() => ({}))
        const status = String(existing?.status ?? '').toLowerCase()
        if (status === 'pending' && validMercadoPagoUrl(existing?.init_point)) {
          return json(request, 200, { checkout_url: existing.init_point })
        }
        if (status === 'pending' && validMercadoPagoUrl(subscription.checkout_url)) {
          return json(request, 200, { checkout_url: subscription.checkout_url })
        }
        if (status === 'authorized') {
          return json(request, 409, { error: 'payment_confirmation_pending' })
        }
        if (!['cancelled', 'canceled', 'rejected'].includes(status)) {
          return json(request, 503, { error: 'subscription_status_unavailable' })
        }
      } else if (existingResponse.status !== 404) {
        return json(request, 503, { error: 'subscription_status_unavailable' })
      }
      const { error: clearError } = await admin.from('subscriptions').update({
        mp_preapproval_id: null,
        mp_preapproval_plan_id: null,
        checkout_url: null,
        checkout_idempotency_key: null,
        status: subscription.last_paid_at ? 'past_due' : 'pending',
        checkout_creation_started_at: null,
        updated_at: new Date().toISOString(),
      }).eq('id', subscription.id)
      if (clearError) return json(request, 500, { error: 'subscription_reference_update_failed' })
    }

    const { data: claimData, error: claimError } = await admin.rpc('claim_subscription_checkout', {
      p_organization_id: organizationId,
    })
    const claim = Array.isArray(claimData) ? claimData[0] : claimData
    if (claimError || !claim) return json(request, 500, { error: 'checkout_reservation_failed' })
    if (!claim.claimed) {
      if (validMercadoPagoUrl(claim.checkout_url)) return json(request, 200, { checkout_url: claim.checkout_url })
      return json(request, 409, { error: 'checkout_creation_in_progress' })
    }
    const idempotencyKey = String(claim.checkout_idempotency_key ?? '')
    if (!/^pebytes-[0-9a-f-]{36}$/i.test(idempotencyKey)) {
      await admin.from('subscriptions').update({ checkout_creation_started_at: null }).eq('id', subscription.id)
      return json(request, 503, { error: 'checkout_idempotency_not_configured' })
    }

    const appUrl = Deno.env.get('PEBYTES_APP_URL') ?? 'http://localhost:5173'
    const notificationUrl = `${supabaseUrl}/functions/v1/mercadopago-webhook`
    // O fluxo escolhido é assinatura sem plano associado com pagamento pendente;
    // o valor vem do servidor, nunca do body enviado pelo navegador.
    const payload: Record<string, unknown> = {
      reason: 'Assinatura mensal PeBytes',
      external_reference: organizationId,
      payer_email: authData.user.email,
      back_url: `${appUrl.replace(/\/$/, '')}/pagamento/retorno`,
      notification_url: notificationUrl,
      status: 'pending',
      auto_recurring: {
        frequency: 1,
        frequency_type: 'months',
        transaction_amount: 49.9,
        currency_id: 'BRL',
      },
    }

    const mpResponse = await fetch('https://api.mercadopago.com/preapproval', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${mpAccessToken}`,
        'Content-Type': 'application/json',
        'X-Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify(payload),
    })
    const mpResult = await mpResponse.json().catch(() => ({}))
    if (!mpResponse.ok || !mpResult.id || !validMercadoPagoUrl(mpResult.init_point)) {
      await admin.from('subscriptions').update({ checkout_creation_started_at: null }).eq('id', subscription.id)
      // Não registrar token, corpo de resposta nem dados do pagador.
      console.error('Mercado Pago não criou a assinatura. Status HTTP:', mpResponse.status)
      return json(request, 502, { error: 'mercadopago_checkout_creation_failed' })
    }

    const { error: updateError } = await admin.from('subscriptions').update({
      status: 'pending',
      mp_preapproval_id: String(mpResult.id),
      mp_preapproval_plan_id: null,
      checkout_url: String(mpResult.init_point),
      checkout_creation_started_at: null,
      updated_at: new Date().toISOString(),
    }).eq('id', subscription.id)
    if (updateError) {
      console.error('Não foi possível salvar a referência da assinatura PeBytes.')
      return json(request, 500, { error: 'subscription_reference_save_failed' })
    }

    return json(request, 200, { checkout_url: String(mpResult.init_point) })
  } catch {
    return json(request, 500, { error: 'checkout_unavailable' })
  }
})
