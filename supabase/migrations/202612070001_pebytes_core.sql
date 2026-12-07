-- PeBytes core — migration inicial para o novo projeto vazio.
-- Não aplicar nos bancos dos sistemas antigos. Sem dados de negócio pré-carregados.
-- Acesso a tabelas de negócio futuras deve usar can_access_organization(organization_id)
-- em suas policies RLS; nunca confiar apenas em filtros do frontend.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (length(full_name) <= 160),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 2 and 160),
  preferred_sector text check (preferred_sector is null or preferred_sector in (
    'commerce_physical', 'technical_assistance', 'visual_communication', 'photography_studio'
  )),
  status text not null default 'pending' check (status in ('pending', 'active', 'blocked', 'cancelled')),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organization_memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'admin', 'manager', 'operator')),
  last_active_sector text check (last_active_sector is null or last_active_sector in (
    'commerce_physical', 'technical_assistance', 'visual_communication', 'photography_studio'
  )),
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create index if not exists organization_memberships_user_idx
  on public.organization_memberships(user_id);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null unique references public.organizations(id) on delete cascade,
  plan_code text not null default 'pebytes-unified-monthly',
  amount numeric(10,2) not null default 49.90 check (amount >= 0),
  currency_id text not null default 'BRL' check (currency_id = 'BRL'),
  status text not null default 'pending' check (status in ('pending', 'authorized', 'past_due', 'cancelled', 'paused')),
  last_payment_status text,
  last_paid_at timestamptz,
  current_period_end timestamptz,
  grace_period_ends_at timestamptz,
  mp_preapproval_id text unique,
  mp_preapproval_plan_id text,
  checkout_url text,
  checkout_creation_started_at timestamptz,
  checkout_idempotency_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscription_payments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  subscription_id uuid not null references public.subscriptions(id) on delete cascade,
  mp_authorized_payment_id text unique,
  status text not null,
  amount numeric(10,2),
  currency_id text default 'BRL',
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists subscription_payments_org_created_idx
  on public.subscription_payments(organization_id, created_at desc);

create table if not exists public.mp_webhook_events (
  id uuid primary key default gen_random_uuid(),
  event_key text not null unique,
  event_type text not null,
  resource_id text,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  processing_status text not null default 'received' check (processing_status in ('received', 'processed', 'ignored', 'failed'))
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete set null,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Sem policy de escrita/leitura para clientes. O primeiro superadmin é provisionado
-- pelo proprietário, no SQL Editor autenticado do projeto Supabase.
create table if not exists public.pebytes_superadmins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

 drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
 drop trigger if exists organizations_set_updated_at on public.organizations;
create trigger organizations_set_updated_at before update on public.organizations
  for each row execute function public.set_updated_at();
 drop trigger if exists subscriptions_set_updated_at on public.subscriptions;
create trigger subscriptions_set_updated_at before update on public.subscriptions
  for each row execute function public.set_updated_at();

create or replace function public.is_pebytes_superadmin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (select 1 from public.pebytes_superadmins s where s.user_id = auth.uid());
$$;

create or replace function public.is_organization_member(p_organization_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.organization_memberships m
    where m.organization_id = p_organization_id and m.user_id = auth.uid()
  );
$$;

create or replace function public.can_manage_organization(p_organization_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.is_pebytes_superadmin() or exists (
    select 1 from public.organization_memberships m
    where m.organization_id = p_organization_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
  );
$$;

-- Regra aprovada: acesso após pagamento confirmado; em renovação inadimplente,
-- tolerância de 7 dias contada da primeira confirmação de falha. A primeira cobrança
-- pendente/recusada nunca concede acesso, pois last_paid_at ainda estará vazio.
create or replace function public.can_access_organization(p_organization_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.is_pebytes_superadmin() or exists (
    select 1
    from public.organizations o
    join public.subscriptions s on s.organization_id = o.id
    where o.id = p_organization_id
      and o.status = 'active'
      and (
        (s.status = 'authorized'
          and s.last_paid_at is not null
          and lower(coalesce(s.last_payment_status, '')) in ('processed', 'approved', 'paid'))
        or
        (s.status = 'past_due'
          and s.last_paid_at is not null
          and s.grace_period_ends_at is not null
          and s.grace_period_ends_at > now())
        or
        (s.status = 'cancelled'
          and s.last_paid_at is not null
          and s.current_period_end is not null
          and s.current_period_end > now())
      )
  );
$$;

-- Entrega ao cliente apenas o estado mínimo de acesso, sem expor o ID do Mercado Pago,
-- link de checkout ou detalhes dos pagamentos na tabela de assinaturas.
create or replace function public.get_organization_access_state(p_organization_id uuid)
returns table (
  organization_status text,
  subscription_status text,
  access_allowed boolean,
  grace_period_ends_at timestamptz,
  current_period_end timestamptz
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_org_status text;
  v_subscription_status text;
  v_last_payment_status text;
  v_last_paid_at timestamptz;
  v_grace_end timestamptz;
  v_period_end timestamptz;
  v_allowed boolean := false;
begin
  if auth.uid() is null then raise exception 'authentication_required'; end if;
  if not public.is_pebytes_superadmin() and not public.is_organization_member(p_organization_id) then
    raise exception 'organization_access_denied';
  end if;

  select o.status, s.status, s.last_payment_status, s.last_paid_at, s.grace_period_ends_at, s.current_period_end
  into v_org_status, v_subscription_status, v_last_payment_status, v_last_paid_at, v_grace_end, v_period_end
  from public.organizations o
  left join public.subscriptions s on s.organization_id = o.id
  where o.id = p_organization_id;

  if not found then
    return query select null::text, null::text, false, null::timestamptz, null::timestamptz;
    return;
  end if;

  v_allowed := v_org_status = 'active' and (
    (v_subscription_status = 'authorized' and v_last_paid_at is not null
      and lower(coalesce(v_last_payment_status, '')) in ('processed', 'approved', 'paid'))
    or (v_subscription_status = 'past_due' and v_last_paid_at is not null
      and v_grace_end is not null and v_grace_end > now())
    or (v_subscription_status = 'cancelled' and v_last_paid_at is not null
      and v_period_end is not null and v_period_end > now())
  );

  return query select v_org_status, v_subscription_status, coalesce(v_allowed, false), v_grace_end, v_period_end;
end;
$$;

-- Cria a empresa, papel owner e assinatura pendente em uma transação. Uma repetição
-- para o mesmo usuário retorna a empresa já existente em vez de duplicar a conta.
create or replace function public.create_organization_for_current_user(
  p_name text,
  p_full_name text
)
returns table (organization_id uuid, subscription_id uuid)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_organization_id uuid;
  v_subscription_id uuid;
begin
  if v_user_id is null then raise exception 'authentication_required'; end if;
  -- Serializa cliques/retries simultâneos do mesmo usuário dentro da transação.
  perform pg_advisory_xact_lock(93827, hashtext(v_user_id::text));
  if p_name is null or length(trim(p_name)) < 2 or length(trim(p_name)) > 160 then
    raise exception 'company_name_invalid';
  end if;

  select m.organization_id into v_organization_id
  from public.organization_memberships m
  where m.user_id = v_user_id and m.role = 'owner'
  order by m.created_at asc limit 1;

  if v_organization_id is not null then
    select s.id into v_subscription_id from public.subscriptions s
    where s.organization_id = v_organization_id;
    if v_subscription_id is null then
      insert into public.subscriptions (organization_id)
      values (v_organization_id) returning id into v_subscription_id;
    end if;
    return query select v_organization_id, v_subscription_id;
    return;
  end if;

  insert into public.profiles as existing_profile (id, full_name)
  values (v_user_id, coalesce(left(trim(p_full_name), 160), ''))
  on conflict (id) do update set
    full_name = coalesce(nullif(left(trim(excluded.full_name), 160), ''), existing_profile.full_name);

  insert into public.organizations (name, created_by)
  values (trim(p_name), v_user_id)
  returning id into v_organization_id;

  insert into public.organization_memberships (organization_id, user_id, role)
  values (v_organization_id, v_user_id, 'owner');

  insert into public.subscriptions (organization_id, plan_code, amount, status)
  values (v_organization_id, 'pebytes-unified-monthly', 49.90, 'pending')
  returning id into v_subscription_id;

  insert into public.audit_logs (organization_id, actor_user_id, action, entity_type, entity_id)
  values (v_organization_id, v_user_id, 'organization.created', 'organization', v_organization_id::text);

  return query select v_organization_id, v_subscription_id;
end;
$$;

create or replace function public.set_last_active_sector(
  p_organization_id uuid,
  p_sector text
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_updated integer;
begin
  if v_user_id is null then raise exception 'authentication_required'; end if;
  if p_sector is null or p_sector not in ('commerce_physical', 'technical_assistance', 'visual_communication', 'photography_studio') then
    raise exception 'sector_invalid';
  end if;
  if not public.is_organization_member(p_organization_id) then raise exception 'organization_access_denied'; end if;
  if not public.can_access_organization(p_organization_id) then raise exception 'subscription_not_active'; end if;

  update public.organization_memberships
  set last_active_sector = p_sector
  where organization_id = p_organization_id and user_id = v_user_id;
  get diagnostics v_updated = row_count;
  if v_updated <> 1 then raise exception 'membership_not_found'; end if;
  return true;
end;
$$;

-- Reserva concorrente para evitar duas pré-aprovações quando o cliente repete checkout.
-- Esta função só é chamada pelo backend com service_role após validar o owner.
create or replace function public.claim_subscription_checkout(p_organization_id uuid)
returns table (
  claimed boolean,
  subscription_id uuid,
  subscription_status text,
  last_payment_status text,
  last_paid_at timestamptz,
  mp_preapproval_id text,
  checkout_url text,
  checkout_idempotency_key text
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_row public.subscriptions%rowtype;
begin
  select s.* into v_row
  from public.subscriptions s
  where s.organization_id = p_organization_id
  for update;

  if not found then raise exception 'subscription_not_found'; end if;

  if v_row.mp_preapproval_id is not null and v_row.checkout_url is not null then
    return query select false, v_row.id, v_row.status, v_row.last_payment_status,
      v_row.last_paid_at, v_row.mp_preapproval_id, v_row.checkout_url, v_row.checkout_idempotency_key;
    return;
  end if;

  if v_row.checkout_creation_started_at is not null
     and v_row.checkout_creation_started_at > now() - interval '5 minutes' then
    return query select false, v_row.id, v_row.status, v_row.last_payment_status,
      v_row.last_paid_at, v_row.mp_preapproval_id, v_row.checkout_url, v_row.checkout_idempotency_key;
    return;
  end if;

  update public.subscriptions s
  set checkout_creation_started_at = now(),
      checkout_idempotency_key = coalesce(s.checkout_idempotency_key, 'pebytes-' || gen_random_uuid()::text),
      updated_at = now()
  where s.id = v_row.id
  returning s.* into v_row;

  return query select true, v_row.id, v_row.status, v_row.last_payment_status,
    v_row.last_paid_at, v_row.mp_preapproval_id, v_row.checkout_url, v_row.checkout_idempotency_key;
end;
$$;

-- Atualização administrativa e log são atômicos; o endpoint só chama esta função
-- depois de autenticar o JWT e confirmar superadmin na tabela privada.
create or replace function public.admin_set_organization_status(
  p_organization_id uuid,
  p_status text,
  p_actor_user_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_previous_status text;
begin
  if p_status is null or p_status not in ('active', 'blocked') then raise exception 'status_invalid'; end if;
  if p_actor_user_id is null or not exists (
    select 1 from public.pebytes_superadmins s where s.user_id = p_actor_user_id
  ) then raise exception 'superadmin_required'; end if;

  select o.status into v_previous_status
  from public.organizations o
  where o.id = p_organization_id
  for update;
  if not found then raise exception 'organization_not_found'; end if;
  if v_previous_status = 'cancelled' and p_status = 'active' then
    raise exception 'cancelled_organization_cannot_be_reactivated_here';
  end if;

  update public.organizations set status = p_status, updated_at = now()
  where id = p_organization_id;
  insert into public.audit_logs (organization_id, actor_user_id, action, entity_type, entity_id, metadata)
  values (
    p_organization_id,
    p_actor_user_id,
    case when p_status = 'blocked' then 'organization.blocked_by_superadmin' else 'organization.unblocked_by_superadmin' end,
    'organization',
    p_organization_id::text,
    jsonb_build_object('previous_status', v_previous_status, 'new_status', p_status)
  );
  return true;
end;
$$;

revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.claim_subscription_checkout(uuid) from public, anon, authenticated;
grant execute on function public.claim_subscription_checkout(uuid) to service_role;
revoke all on function public.admin_set_organization_status(uuid, text, uuid) from public, anon, authenticated;
grant execute on function public.admin_set_organization_status(uuid, text, uuid) to service_role;
revoke all on function public.is_pebytes_superadmin() from public, anon;
revoke all on function public.is_organization_member(uuid) from public, anon;
revoke all on function public.can_manage_organization(uuid) from public, anon;
revoke all on function public.can_access_organization(uuid) from public, anon;
revoke all on function public.get_organization_access_state(uuid) from public, anon;
revoke all on function public.create_organization_for_current_user(text, text) from public, anon;
revoke all on function public.set_last_active_sector(uuid, text) from public, anon;
grant execute on function public.is_pebytes_superadmin() to authenticated;
grant execute on function public.is_organization_member(uuid) to authenticated;
grant execute on function public.can_manage_organization(uuid) to authenticated;
grant execute on function public.can_access_organization(uuid) to authenticated;
grant execute on function public.get_organization_access_state(uuid) to authenticated;
grant execute on function public.create_organization_for_current_user(text, text) to authenticated;
grant execute on function public.set_last_active_sector(uuid, text) to authenticated;

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_memberships enable row level security;
alter table public.subscriptions enable row level security;
alter table public.subscription_payments enable row level security;
alter table public.mp_webhook_events enable row level security;
alter table public.audit_logs enable row level security;
alter table public.pebytes_superadmins enable row level security;

-- Remove grants default; conceder apenas o necessário para o app cliente.
revoke all on public.profiles, public.organizations, public.organization_memberships,
  public.subscriptions, public.subscription_payments, public.mp_webhook_events,
  public.audit_logs, public.pebytes_superadmins from public, anon, authenticated;
grant select (id, full_name) on public.profiles to authenticated;
grant select (id, name, preferred_sector, status, created_at, updated_at) on public.organizations to authenticated;
grant select (organization_id, user_id, role, last_active_sector, created_at) on public.organization_memberships to authenticated;
grant update (full_name) on public.profiles to authenticated;
grant update (name, preferred_sector) on public.organizations to authenticated;

 drop policy if exists profiles_select_self_or_superadmin on public.profiles;
create policy profiles_select_self_or_superadmin on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_pebytes_superadmin());
 drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

 drop policy if exists organizations_select_member_or_superadmin on public.organizations;
create policy organizations_select_member_or_superadmin on public.organizations
  for select to authenticated using (public.is_organization_member(id) or public.is_pebytes_superadmin());
 drop policy if exists organizations_update_manager_or_superadmin on public.organizations;
create policy organizations_update_manager_or_superadmin on public.organizations
  for update to authenticated using (public.can_manage_organization(id)) with check (public.can_manage_organization(id));

drop policy if exists memberships_select_same_org_or_superadmin on public.organization_memberships;
drop policy if exists memberships_select_self_or_org_manager on public.organization_memberships;
create policy memberships_select_self_or_org_manager on public.organization_memberships
  for select to authenticated using (
    user_id = auth.uid() or public.can_manage_organization(organization_id) or public.is_pebytes_superadmin()
  );

drop policy if exists subscriptions_select_same_org_or_superadmin on public.subscriptions;
drop policy if exists subscriptions_select_billing_manager_or_superadmin on public.subscriptions;
create policy subscriptions_select_billing_manager_or_superadmin on public.subscriptions
  for select to authenticated using (public.can_manage_organization(organization_id) or public.is_pebytes_superadmin());

drop policy if exists payments_select_same_org_or_superadmin on public.subscription_payments;
drop policy if exists payments_select_billing_manager_or_superadmin on public.subscription_payments;
create policy payments_select_billing_manager_or_superadmin on public.subscription_payments
  for select to authenticated using (public.can_manage_organization(organization_id) or public.is_pebytes_superadmin());

 drop policy if exists webhook_events_select_superadmin on public.mp_webhook_events;
create policy webhook_events_select_superadmin on public.mp_webhook_events
  for select to authenticated using (public.is_pebytes_superadmin());

 drop policy if exists audit_logs_select_org_manager_or_superadmin on public.audit_logs;
create policy audit_logs_select_org_manager_or_superadmin on public.audit_logs
  for select to authenticated using (
    public.is_pebytes_superadmin()
    or (organization_id is not null and public.can_manage_organization(organization_id))
  );

-- pebytes_superadmins intencionalmente não tem policy cliente.
