-- ===================== ETAPA 59: SERVIDORES (cada servidor = uma vida diferente) =====================
-- Como funciona: o jogo manda em cada pedido o cabeçalho "x-servidor: N".
-- Antes de cada pedido (pre-request do PostgREST) o banco troca o "auth.uid()" pelo id do personagem
-- daquele servidor. Server 1 = id da conta (todo mundo de hoje). Server 2+ = id calculado (conta + número).
-- As tabelas do mundo (casas, vagas, lojas, prefeito, eleição, posts) viram "vistas" que mostram só o servidor atual,
-- então as funções do jogo continuam iguais.
-- Pode rodar de novo sem estragar (confere se já foi feito).

-- 1) lista de servidores
create table if not exists public.servidores (
  id         integer primary key check (id between 1 and 999),
  nome       text not null,
  aberto_em  timestamptz not null default now(),
  max_online integer not null default 50
);
alter table public.servidores enable row level security;
drop policy if exists "ver servidores" on public.servidores;
create policy "ver servidores" on public.servidores for select using (true);
grant select on public.servidores to anon, authenticated;
insert into public.servidores(id, nome) values (1, 'Server 1') on conflict do nothing;

-- 2) servidor do pedido atual (1 se não veio nada)
create or replace function public._serv() returns integer
language sql stable as $$
  select coalesce(
    nullif(current_setting('vila.serv', true), '')::integer,
    (select case when h ~ '^[0-9]{1,3}$' then h::integer end
       from (select nullif(current_setting('request.headers', true), '')::json ->> 'x-servidor' as h) x),
    1)
$$;
grant execute on function public._serv() to public;

-- id do personagem de uma conta num servidor
create or replace function public._id_no_servidor(p_conta uuid, p_serv integer) returns uuid
language sql immutable as $$
  select case when p_serv <= 1 then p_conta
    else substr(encode(sha256(convert_to(p_conta::text || ':' || p_serv, 'UTF8')), 'hex'), 1, 32)::uuid end
$$;
grant execute on function public._id_no_servidor(uuid, integer) to public;

-- 3) antes de cada pedido: troca a conta pelo personagem do servidor escolhido
create or replace function public.antes_do_pedido() returns void
language plpgsql security definer set search_path = public as $$
declare s integer := public._serv(); c jsonb; sub text; pid text;
begin
  c := nullif(current_setting('request.jwt.claims', true), '')::jsonb;
  sub := c ->> 'sub';
  perform set_config('vila.serv', s::text, true);
  if sub is null or sub !~ '^[0-9a-f-]{36}$' then return; end if;
  perform set_config('vila.conta', sub, true);
  perform set_config('vila.serv', s::text, true);
  if s = 1 then return; end if;
  if not exists (select 1 from servidores where id = s) then raise exception 'Esse servidor não existe.'; end if;
  pid := public._id_no_servidor(sub::uuid, s)::text;
  perform set_config('request.jwt.claims', jsonb_set(c, '{sub}', to_jsonb(pid))::text, true);
  perform set_config('request.jwt.claim.sub', pid, true);
end $$;
grant execute on function public.antes_do_pedido() to anon, authenticated, service_role;

-- 4) conta de quem está jogando (o login de verdade)
create or replace function public._conta() returns uuid
language sql stable as $$ select coalesce(nullif(current_setting('vila.conta', true), '')::uuid, auth.uid()) $$;

-- 5) moradores: um personagem por conta em cada servidor
do $$
begin
  if not exists (select 1 from pg_class where relname = 'moradores_t' and relnamespace = 'public'::regnamespace) then
    alter table public.moradores rename to moradores_t;
    alter table public.moradores_t add column conta uuid, add column servidor integer not null default 1;
    update public.moradores_t set conta = id;
    alter table public.moradores_t alter column conta set not null;
    alter table public.moradores_t drop constraint if exists moradores_id_fkey;
    alter table public.moradores_t add constraint moradores_conta_fkey foreign key (conta) references auth.users(id) on delete cascade;
    create unique index moradores_conta_servidor on public.moradores_t(conta, servidor);
    create index moradores_servidor on public.moradores_t(servidor);
  end if;
end $$;

-- personagem novo: guarda a conta e o servidor, e já ganha o VIP e o admin que a conta tem em outro servidor
create or replace function public._morador_novo() returns trigger
language plpgsql security definer set search_path = public as $$
declare v timestamptz; a boolean;
begin
  new.conta := coalesce(new.conta, nullif(current_setting('vila.conta', true), '')::uuid, new.id);
  new.servidor := public._serv();
  if new.id <> public._id_no_servidor(new.conta, new.servidor) then raise exception 'Personagem inválido.'; end if;
  select max(vip_ate), bool_or(admin) into v, a from moradores_t where conta = new.conta and id <> new.id;
  if v is not null and (new.vip_ate is null or v > new.vip_ate) then new.vip_ate := v; end if;
  if coalesce(a, false) then new.admin := true; end if;
  return new;
end $$;
drop trigger if exists a_morador_novo on public.moradores_t;
create trigger a_morador_novo before insert on public.moradores_t for each row execute function public._morador_novo();

-- VIP e admin valem em todos os servidores da conta
create or replace function public._vip_conta() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if pg_trigger_depth() > 1 then return null; end if;
  update moradores_t set vip_ate = new.vip_ate, admin = new.admin
   where conta = new.conta and id <> new.id
     and (vip_ate is distinct from new.vip_ate or admin is distinct from new.admin);
  return null;
end $$;
drop trigger if exists vip_conta on public.moradores_t;
create trigger vip_conta after update of vip_ate, admin on public.moradores_t for each row execute function public._vip_conta();

-- 6) tabelas do mundo: ganham a coluna "servidor" e uma vista com o mesmo nome
create or replace function public._separa_por_servidor(p_tab text, p_pk text) returns void
language plpgsql as $$
declare g record;
begin
  if exists (select 1 from pg_class where relname = p_tab || '_t' and relnamespace = 'public'::regnamespace) then return; end if;
  execute format('alter table public.%I rename to %I', p_tab, p_tab || '_t');
  execute format('alter table public.%I add column servidor integer not null default 1', p_tab || '_t');
  execute format('alter table public.%I drop constraint %I', p_tab || '_t', p_tab || '_pkey');
  execute format('alter table public.%I add constraint %I primary key (servidor, %s)', p_tab || '_t', p_tab || '_pkey', p_pk);
end $$;

do $$
begin
  -- quem depende das tabelas que vão mudar de chave
  if not exists (select 1 from pg_class where relname = 'hortas_t' and relnamespace = 'public'::regnamespace) then
    alter table public.hortas drop constraint if exists hortas_casa_fkey;
  end if;
  if not exists (select 1 from pg_class where relname = 'comercio_itens_t' and relnamespace = 'public'::regnamespace) then
    alter table public.comercio_itens drop constraint if exists comercio_itens_comercio_fkey;
  end if;
  perform public._separa_por_servidor('casas', 'id');
  perform public._separa_por_servidor('vagas', 'id');
  perform public._separa_por_servidor('cidade', 'id');
  perform public._separa_por_servidor('comercios', 'id');
  perform public._separa_por_servidor('comercio_itens', 'comercio, item');
  perform public._separa_por_servidor('hortas', 'casa, slot');
  perform public._separa_por_servidor('eleicao_cand', 'semana, morador');
  perform public._separa_por_servidor('eleicao_votos', 'semana, turno, eleitor');
  perform public._separa_por_servidor('eleicao_res', 'semana, turno');
  perform public._separa_por_servidor('posts', 'id');
  if not exists (select 1 from pg_constraint where conname = 'hortas_casa_fkey') then
    alter table public.hortas_t add constraint hortas_casa_fkey foreign key (servidor, casa) references public.casas_t(servidor, id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'comercio_itens_comercio_fkey') then
    alter table public.comercio_itens_t add constraint comercio_itens_comercio_fkey foreign key (servidor, comercio) references public.comercios_t(servidor, id) on delete cascade;
  end if;
end $$;

-- as vistas (o jogo continua usando os nomes antigos)
do $$
declare t text; g record;
begin
  foreach t in array array['moradores','casas','vagas','cidade','comercios','comercio_itens','hortas','eleicao_cand','eleicao_votos','eleicao_res','posts'] loop
    execute format('create or replace view public.%I with (security_invoker = true) as select * from public.%I where servidor = public._serv()', t, t || '_t');
    execute format('alter view public.%I alter column servidor set default public._serv()', t);
    execute format('revoke all on public.%I from anon, authenticated, service_role', t);
    for g in select grantee, privilege_type from information_schema.role_table_grants
              where table_schema = 'public' and table_name = t || '_t' and grantee in ('anon', 'authenticated', 'service_role') loop
      execute format('grant %s on public.%I to %I', g.privilege_type, t, g.grantee);
    end loop;
  end loop;
end $$;

-- 7) funções que recebem ou devolvem "um morador/casa/post" passam a usar o tipo da vista
do $$
declare f record; def text; cab text; i integer;
begin
  for f in select p.oid, pg_get_functiondef(p.oid) d, p.oid::regprocedure::text sig from pg_proc p
            where p.pronamespace = 'public'::regnamespace
              and (p.prorettype in (select reltype from pg_class where relnamespace = 'public'::regnamespace and relname like '%\_t' and relkind = 'r')
                or exists (select 1 from unnest(p.proargtypes) t where t in (select reltype from pg_class where relnamespace = 'public'::regnamespace and relname like '%\_t' and relkind = 'r'))) loop
    i := strpos(f.d, E'\nAS $');
    cab := regexp_replace(substr(f.d, 1, i), '\m(public\.)?([a-z_]+)_t\M', 'public.\2', 'g');
    def := cab || substr(f.d, i + 1);
    execute 'drop function ' || f.sig;
    execute def;
  end loop;
end $$;
revoke execute on function public._eu(), public._adm(), public._alvo(text) from public, anon, authenticated;

-- 8) compras: o pedido vai para o personagem do servidor onde a pessoa está jogando agora
create or replace function public._pedido_personagem() returns trigger
language plpgsql security definer set search_path = public as $$
declare m uuid; s integer;
begin
  -- a função da loja manda o id da conta; troca pelo personagem jogado por último
  if exists (select 1 from moradores_t where conta = new.morador) then
    select id, servidor into m, s from moradores_t where conta = new.morador order by visto_em desc nulls last limit 1;
    new.morador := m;
  else
    select servidor into s from moradores_t where id = new.morador;
  end if;
  if s is not null then perform set_config('vila.serv', s::text, true); end if;
  return new;
end $$;
drop trigger if exists a_pedido_personagem on public.pedidos;
create trigger a_pedido_personagem before insert on public.pedidos for each row execute function public._pedido_personagem();

-- a entrega do pedido trabalha no servidor do personagem
do $$
declare d text;
begin
  d := pg_get_functiondef('public._entregar(uuid,text,numeric)'::regprocedure);
  if d !~ 'vila\.serv' then
    d := regexp_replace(d, '\mbegin\M', 'begin perform set_config(''vila.serv'', coalesce((select m.servidor::text from public.pedidos p join public.moradores_t m on m.id = p.morador where p.id = p_pedido), ''1''), true);');
    if d !~ 'vila\.serv' then raise exception 'Não consegui ajustar a função _entregar.'; end if;
    execute d;
  end if;
end $$;

-- 9) apagar conta: apaga os personagens de todos os servidores
create or replace function public.excluir_conta() returns json
language plpgsql security definer set search_path = public as $$
declare u uuid := public._conta();
begin
  if u is null then raise exception 'Entre na sua conta primeiro.'; end if;
  update casas_t set dono = null, comprada_em = null, aberta = false, alugada = false, aluguel_ate = null,
    moveis = '[]'::jsonb, geladeira = '{}'::jsonb where dono in (select id from moradores_t where conta = u);
  update cidade_t set prefeito = null, desde = null where prefeito in (select id from moradores_t where conta = u);
  begin
    delete from storage.objects where bucket_id = 'fotos' and (storage.foldername(name))[1] = u::text;
  exception when others then null;
  end;
  delete from moradores_t where conta = u;
  delete from auth.users where id = u;
  return json_build_object('ok', true);
end $$;
revoke execute on function public.excluir_conta() from public, anon;
grant execute on function public.excluir_conta() to authenticated;

-- 10) o servidor ao vivo (Cloudflare) pergunta se a conta é VIP (fila com prioridade)
create or replace function public.conta_vip() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from moradores_t where conta = public._conta() and vip_ate > now())
$$;
revoke execute on function public.conta_vip() from public, anon;
grant execute on function public.conta_vip() to authenticated;

-- meus personagens (para a lista de servidores mostrar "você já mora aqui")
create or replace function public.meus_personagens() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('servidor', servidor, 'nome', nome, 'nivel', nivel) order by servidor), '[]'::json)
    from moradores_t where conta = public._conta()
$$;
revoke execute on function public.meus_personagens() from public, anon;
grant execute on function public.meus_personagens() to authenticated;

-- 11) abrir servidor novo: copia a cidade do Server 1 (casas, vagas e pontos de comércio sem dono)
create or replace function public._abrir_servidor(p_n integer) returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into servidores(id, nome) values (p_n, 'Server ' || p_n) on conflict do nothing;
  insert into casas_t(servidor, id, preco, nivel_min, valor_aluguel)
    select p_n, id, preco, nivel_min, valor_aluguel from casas_t where servidor = 1 on conflict do nothing;
  insert into vagas_t(servidor, id, casa) select p_n, id, casa from vagas_t where servidor = 1 on conflict do nothing;
  insert into cidade_t(servidor, id) select p_n, id from cidade_t where servidor = 1 on conflict do nothing;
  insert into comercios_t(servidor, id, tipo, preco_ponto, nivel_min, despesa)
    select p_n, id, tipo, preco_ponto, nivel_min, despesa from comercios_t where servidor = 1 on conflict do nothing;
end $$;
revoke execute on function public._abrir_servidor(integer) from public, anon, authenticated;
revoke execute on function public._separa_por_servidor(text, text) from public, anon, authenticated;
revoke all on public.servidores from anon, authenticated;
grant select on public.servidores to anon, authenticated;

create or replace function public.admin_abrir_servidores(p_qtd integer) returns json
language plpgsql security definer set search_path = public as $$
declare n integer; i integer;
begin
  perform _adm();
  if p_qtd < 1 or p_qtd > 10 then raise exception 'Abra de 1 a 10 servidores por vez.'; end if;
  for i in 1..p_qtd loop
    select coalesce(max(id), 0) + 1 into n from servidores;
    perform _abrir_servidor(n);
  end loop;
  return (select json_agg(json_build_object('id', id, 'nome', nome, 'aberto_em', aberto_em) order by id) from servidores);
end $$;
revoke execute on function public.admin_abrir_servidores(integer) from public, anon;
grant execute on function public.admin_abrir_servidores(integer) to authenticated;

-- começa com 5 servidores
do $$ declare i integer; begin for i in 2..5 loop perform public._abrir_servidor(i); end loop; end $$;

-- 12) liga o "antes de cada pedido" no PostgREST
alter role authenticator set pgrst.db_pre_request = 'public.antes_do_pedido';
notify pgrst, 'reload config';
notify pgrst, 'reload schema';
