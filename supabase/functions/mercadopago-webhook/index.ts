import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4'

const reply = (status: number, text = 'ok') => new Response(text, { status })

function parseSignature(header: string | null) {
  const values: Record<string, string> = {}
  for (const pair of (header ?? '').split(',')) {
    const [key, value] = pair.trim().split('=', 2)
    if (key && value) values[key] = value
  }
  return values
}

function constantTimeEqual(left: string, right: string) {
  if (left.length !== right.length) return false
  let diff = 0
  for (let index = 0; index < left.length; index++) diff |= left.charCodeAt(index) ^ right.charCodeAt(index)
  return diff === 0
}

async function hmacSha256Hex(secret: string, value: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const bytes = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value))
  return Array.from(new Uint8Array(bytes)).map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

async function getMercadoPagoResource(path: string, accessToken: string) {
  const response = await fetch(`https://api.mercadopago.com${path}`, { headers: { Authorization: `Bearer ${accessToken}` } })
  if (!response.ok) throw new Error(`mercadopago_resource_${response.status}`)
  return await response.json()
}

function isPaidStatus(value: unknown) {
  return ['approved', 'processed', 'paid'].includes(String(value ?? '').toLowerCase())
}

function isFailedStatus(value: unknown) {
  return ['rejected', 'cancelled', 'canceled'].includes(String(value ?? '').toLowerCase())
}

async function findInvoiceForPayment(paymentId: string, accessToken: string) {
  const query = new URLSearchParams({ payment_id: paymentId })
  const response = await getMercadoPagoResource(`/authorized_payments/search?${query.toString()}`, accessToken)
  const results = Array.isArray(response?.results) ? response.results : []
  return results.find((item: any) => String(item?.payment?.id ?? '') === paymentId) ?? null
}

async function processAuthorizedInvoice(invoice: any, admin: any, accessToken: string) {
  const invoiceId = String(invoice?.id ?? '')
  const preapprovalId = String(invoice?.preapproval_id ?? '')
  if (!invoiceId || !preapprovalId) throw new Error('subscription_invoice_reference_missing')

  const { data: subscription, error: subscriptionError } = await admin.from('subscriptions')
    .select('id, organization_id, status, last_paid_at, grace_period_ends_at, current_period_end')
    .eq('mp_preapproval_id', preapprovalId)
    .maybeSingle()
  if (subscriptionError) throw new Error('subscription_lookup_failed')
  if (!subscription) return { ignored: true }

  const invoicePayment = invoice?.payment && typeof invoice.payment === 'object' ? invoice.payment : null
  let paymentDetails = invoicePayment
  if (invoicePayment?.id) {
    // A notificação e a fatura não são prova de pagamento. Consultamos o pagamento
    // final na API autenticada do Mercado Pago antes de conceder acesso.
    paymentDetails = await getMercadoPagoResource(`/v1/payments/${encodeURIComponent(String(invoicePayment.id))}`, accessToken)
  }

  const paymentStatus = String(paymentDetails?.status ?? '')
  const recordedStatus = paymentStatus || String(invoice?.status ?? 'unknown')
  const amount = Number(paymentDetails?.transaction_amount ?? invoice?.transaction_amount)
  const currency = String(paymentDetails?.currency_id ?? invoice?.currency_id ?? '')
  const paid = isPaidStatus(paymentStatus)
  const failed = isFailedStatus(paymentStatus)
  const paidAt = paid
    ? (paymentDetails?.date_approved ?? invoicePayment?.date_approved ?? invoice?.date_created ?? new Date().toISOString())
    : null

  if (paid && (!Number.isFinite(amount) || Math.abs(amount - 49.9) > 0.01 || currency !== 'BRL')) {
    throw new Error('payment_amount_or_currency_mismatch')
  }

  const { error: paymentError } = await admin.from('subscription_payments').upsert({
    organization_id: subscription.organization_id,
    subscription_id: subscription.id,
    mp_authorized_payment_id: invoiceId,
    status: recordedStatus,
    amount: Number.isFinite(amount) ? amount : null,
    currency_id: currency || 'BRL',
    paid_at: paidAt,
  }, { onConflict: 'mp_authorized_payment_id' })
  if (paymentError) throw new Error('payment_record_failed')

  if (paid) {
    const preapproval = await getMercadoPagoResource(`/preapproval/${encodeURIComponent(preapprovalId)}`, accessToken)
    const providerStatus = String(preapproval?.status ?? '').toLowerCase()
    const subscriptionStatus = ['cancelled', 'canceled'].includes(providerStatus) ? 'cancelled'
      : providerStatus === 'authorized' ? 'authorized'
        : providerStatus === 'paused' ? 'paused' : 'pending'
    const periodEnd = preapproval?.next_payment_date ?? subscription.current_period_end ?? null
    const { error: updateError } = await admin.from('subscriptions').update({
      status: subscriptionStatus,
      last_payment_status: paymentStatus,
      last_paid_at: paidAt,
      current_period_end: periodEnd,
      grace_period_ends_at: null,
      updated_at: new Date().toISOString(),
    }).eq('id', subscription.id)
    if (updateError) throw new Error('subscription_update_failed')

    if (subscriptionStatus === 'authorized') {
      // Um pagamento confirmado não remove bloqueio administrativo nem reabre empresa cancelada.
      const { error: organizationError } = await admin.from('organizations').update({
        status: 'active', updated_at: new Date().toISOString(),
      }).eq('id', subscription.organization_id).in('status', ['pending', 'active'])
      if (organizationError) throw new Error('organization_update_failed')
    }
  } else if (failed) {
    const providerSuspended = ['cancelled', 'paused'].includes(subscription.status)
    const previouslyPaid = Boolean(subscription.last_paid_at)
    const graceEnd = previouslyPaid && !providerSuspended
      ? (subscription.grace_period_ends_at ?? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString())
      : null
    const nextStatus = providerSuspended ? subscription.status : 'past_due'
    const { error: updateError } = await admin.from('subscriptions').update({
      status: nextStatus,
      last_payment_status: paymentStatus,
      grace_period_ends_at: graceEnd,
      updated_at: new Date().toISOString(),
    }).eq('id', subscription.id)
    if (updateError) throw new Error('subscription_update_failed')

    if (!previouslyPaid) {
      const { error: organizationError } = await admin.from('organizations').update({
        status: 'pending', updated_at: new Date().toISOString(),
      }).eq('id', subscription.organization_id).eq('status', 'pending')
      if (organizationError) throw new Error('organization_update_failed')
    }
  }
  // Statuses como scheduled/pending/in_process são registrados, mas não liberam nem
  // revogam acesso; aguardamos uma atualização final de pagamento.
  return { ignored: false }
}

Deno.serve(async (request) => {
  if (request.method !== 'POST') return reply(405, 'method_not_allowed')

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  const accessToken = Deno.env.get('MP_ACCESS_TOKEN')
  const webhookSecret = Deno.env.get('MP_WEBHOOK_SECRET')
  if (!supabaseUrl || !serviceRoleKey || !accessToken || !webhookSecret) return reply(503, 'webhook_not_configured')

  const url = new URL(request.url)
  const body = await request.json().catch(() => ({}))
  // Compatível com Webhooks data.id e notificações legadas que enviam ?id=.
  const rawId = url.searchParams.get('data.id') ?? url.searchParams.get('id') ?? String(body?.data?.id ?? body?.id ?? '')
  const dataId = rawId.toLowerCase()
  const requestId = request.headers.get('x-request-id') ?? ''
  const signature = parseSignature(request.headers.get('x-signature'))
  const timestamp = signature.ts ?? ''
  const suppliedSignature = signature.v1 ?? ''
  if (!dataId || !timestamp || !suppliedSignature) return reply(400, 'invalid_notification')

  // O manifesto do Mercado Pago usa data.id minúsculo; aceitar ts em segundos ou ms.
  const numericTimestamp = Number(timestamp)
  const timestampMs = numericTimestamp < 1_000_000_000_000 ? numericTimestamp * 1000 : numericTimestamp
  const toleranceMs = Number(Deno.env.get('MP_WEBHOOK_TOLERANCE_MS') ?? '600000')
  if (!Number.isFinite(toleranceMs) || toleranceMs < 30_000 || toleranceMs > 3_600_000) return reply(503, 'webhook_tolerance_misconfigured')
  if (!Number.isFinite(timestampMs) || Math.abs(Date.now() - timestampMs) > toleranceMs) return reply(401, 'stale_notification')
  const manifest = `id:${dataId};${requestId ? `request-id:${requestId};` : ''}ts:${timestamp};`
  const expectedSignature = await hmacSha256Hex(webhookSecret, manifest)
  if (!constantTimeEqual(expectedSignature, suppliedSignature.toLowerCase())) return reply(401, 'invalid_signature')

  const eventType = String(url.searchParams.get('type') ?? url.searchParams.get('topic') ?? body?.type ?? body?.topic ?? 'unknown')
  const eventKey = `${eventType}:${dataId}:${requestId || timestamp}`
  const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } })
  const now = new Date().toISOString()

  const { error: insertError } = await admin.from('mp_webhook_events').insert({
    event_key: eventKey,
    event_type: eventType,
    resource_id: dataId,
    processing_status: 'received',
  })
  if (insertError?.code === '23505') {
    const { data: prior, error: readError } = await admin.from('mp_webhook_events')
      .select('processing_status').eq('event_key', eventKey).maybeSingle()
    if (readError) return reply(500, 'event_read_failed')
    if (prior?.processing_status === 'processed' || prior?.processing_status === 'ignored') return reply(200)
    const { error: retryError } = await admin.from('mp_webhook_events')
      .update({ processing_status: 'received' }).eq('event_key', eventKey)
    if (retryError) return reply(500, 'event_retry_failed')
  } else if (insertError) return reply(500, 'event_record_failed')

  try {
    let invoice: any = null
    if (eventType === 'subscription_authorized_payment') {
      invoice = await getMercadoPagoResource(`/authorized_payments/${encodeURIComponent(rawId)}`, accessToken)
    } else if (eventType === 'payment' || eventType === 'payments') {
      const payment = await getMercadoPagoResource(`/v1/payments/${encodeURIComponent(rawId)}`, accessToken)
      invoice = await findInvoiceForPayment(String(payment.id ?? rawId), accessToken)
      if (!invoice) {
        // Um payment pode chegar antes de a busca de faturas refletir o vínculo.
        // Se o external_reference aponta para uma empresa PeBytes, provoque retry
        // em vez de marcar o evento como ignorado e perder uma renovação.
        const externalReference = String(payment?.external_reference ?? '')
        if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(externalReference)) {
          const { data: linkedSubscription, error: linkedSubscriptionError } = await admin.from('subscriptions')
            .select('id').eq('organization_id', externalReference).maybeSingle()
          if (linkedSubscriptionError) throw new Error('subscription_lookup_failed')
          if (linkedSubscription) throw new Error('subscription_invoice_not_indexed')
        }
        const { error: ignoredError } = await admin.from('mp_webhook_events').update({
          processing_status: 'ignored', processed_at: new Date().toISOString(),
        }).eq('event_key', eventKey)
        if (ignoredError) throw new Error('event_update_failed')
        return reply(200)
      }
    } else if (eventType === 'subscription_preapproval') {
      const preapproval = await getMercadoPagoResource(`/preapproval/${encodeURIComponent(rawId)}`, accessToken)
      const externalReference = String(preapproval.external_reference ?? '')
      let query = admin.from('subscriptions').select('id, organization_id, mp_preapproval_id, current_period_end')
      query = externalReference
        ? query.eq('organization_id', externalReference)
        : query.eq('mp_preapproval_id', String(preapproval.id ?? rawId))
      const { data: subscription, error } = await query.maybeSingle()
      if (error) throw new Error('subscription_lookup_failed')
      if (!subscription) {
        const { error: ignoredError } = await admin.from('mp_webhook_events').update({ processing_status: 'ignored', processed_at: new Date().toISOString() }).eq('event_key', eventKey)
        if (ignoredError) throw new Error('event_update_failed')
        return reply(200)
      }
      const providerId = String(preapproval.id ?? rawId)
      if (subscription.mp_preapproval_id && subscription.mp_preapproval_id !== providerId) throw new Error('preapproval_reference_mismatch')
      const providerStatus = String(preapproval.status ?? '').toLowerCase()
      const mappedStatus = providerStatus === 'authorized' ? 'authorized'
        : ['cancelled', 'canceled'].includes(providerStatus) ? 'cancelled'
          : providerStatus === 'paused' ? 'paused' : 'pending'
      const update: Record<string, unknown> = { status: mappedStatus, mp_preapproval_id: providerId, updated_at: now }
      if (preapproval.preapproval_plan_id) update.mp_preapproval_plan_id = String(preapproval.preapproval_plan_id)
      if (preapproval.next_payment_date) update.current_period_end = preapproval.next_payment_date
      const { error: updateError } = await admin.from('subscriptions').update(update).eq('id', subscription.id)
      if (updateError) throw new Error('subscription_update_failed')
    } else {
      const { error: ignoredError } = await admin.from('mp_webhook_events').update({ processing_status: 'ignored', processed_at: new Date().toISOString() }).eq('event_key', eventKey)
      if (ignoredError) throw new Error('event_update_failed')
      return reply(200)
    }

    if (invoice) {
      const result = await processAuthorizedInvoice(invoice, admin, accessToken)
      if (result.ignored) {
        const { error: ignoredError } = await admin.from('mp_webhook_events').update({ processing_status: 'ignored', processed_at: new Date().toISOString() }).eq('event_key', eventKey)
        if (ignoredError) throw new Error('event_update_failed')
        return reply(200)
      }
    }

    const { error: doneError } = await admin.from('mp_webhook_events').update({
      processing_status: 'processed', processed_at: new Date().toISOString(),
    }).eq('event_key', eventKey)
    if (doneError) throw new Error('event_update_failed')
    return reply(200)
  } catch (error) {
    console.error('Mercado Pago webhook processing failed:', error instanceof Error ? error.message : 'unknown')
    await admin.from('mp_webhook_events').update({ processing_status: 'failed' }).eq('event_key', eventKey)
    return reply(500, 'notification_processing_failed')
  }
})
