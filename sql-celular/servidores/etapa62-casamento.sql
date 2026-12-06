-- ETAPA 62: casamento na igreja.
-- Um jogador pede o outro em casamento (paga a aliança: R$ 2.500 só quando o outro aceita).
-- O pedido vale 5 minutos. Os dois ficam "Casado(a)" no perfil e a cerimônia acontece na igreja.
-- Divórcio: qualquer um dos dois pode pedir; os dois voltam a "Solteiro(a)".
-- Pode rodar de novo.

create table if not exists public.casamentos (
  morador uuid primary key references public.moradores_t(id) on delete cascade,
  conjuge uuid not null references public.moradores_t(id) on delete cascade,
  em timestamptz not null default now()
);
alter table public.casamentos enable row level security;
revoke all on public.casamentos from anon, authenticated;

create table if not exists public.casamento_pedidos (
  de uuid primary key references public.moradores_t(id) on delete cascade,
  para uuid not null references public.moradores_t(id) on delete cascade,
  em timestamptz not null default now()
);
alter table public.casamento_pedidos enable row level security;
revoke all on public.casamento_pedidos from anon, authenticated;

-- pedir em casamento
create or replace function public.casamento_pedir(p_para uuid) returns json
language plpgsql security definer set search_path = public as $$
declare m public.moradores; o public.moradores;
begin
  m := _eu();
  if p_para is null or p_para = m.id then raise exception 'Escolha outra pessoa.'; end if;
  select * into o from moradores where id = p_para;
  if not found then raise exception 'Essa pessoa não está neste servidor.'; end if;
  if exists (select 1 from casamentos where morador = m.id) then raise exception 'Você já é casado(a). Divorcie primeiro.'; end if;
  if exists (select 1 from casamentos where morador = p_para) then raise exception '% já é casado(a).', o.nome; end if;
  if m.dinheiro < 2500 then raise exception 'A aliança custa R$ 2.500. Junte mais um pouco!'; end if;
  insert into casamento_pedidos(de, para, em) values (m.id, p_para, now())
    on conflict (de) do update set para = excluded.para, em = now();
  return json_build_object('ok', true);
end $$;
revoke execute on function public.casamento_pedir(uuid) from public, anon;
grant execute on function public.casamento_pedir(uuid) to authenticated;

-- aceitar o pedido (quem pediu paga a aliança)
create or replace function public.casamento_aceitar(p_de uuid) returns json
language plpgsql security definer set search_path = public as $$
declare m public.moradores; o public.moradores;
begin
  m := _eu();
  if not exists (select 1 from casamento_pedidos where de = p_de and para = m.id and em > now() - interval '5 minutes') then
    raise exception 'Esse pedido de casamento já não vale mais.'; end if;
  select * into o from moradores where id = p_de;
  if not found then raise exception 'Essa pessoa não está neste servidor.'; end if;
  if exists (select 1 from casamentos where morador in (m.id, p_de)) then raise exception 'Alguém aqui já é casado(a).'; end if;
  if o.dinheiro < 2500 then raise exception '% não tem mais dinheiro para a aliança.', o.nome; end if;
  delete from casamento_pedidos where de = p_de;
  update moradores set dinheiro = dinheiro - 2500, relacionamento = 'Casado(a)' where id = p_de;
  update moradores set relacionamento = 'Casado(a)' where id = m.id;
  insert into casamentos(morador, conjuge) values (m.id, p_de), (p_de, m.id);
  return json_build_object('ok', true, 'conjuge', o.nome);
end $$;
revoke execute on function public.casamento_aceitar(uuid) from public, anon;
grant execute on function public.casamento_aceitar(uuid) to authenticated;

-- divórcio
create or replace function public.divorciar() returns json
language plpgsql security definer set search_path = public as $$
declare m public.moradores; c uuid;
begin
  m := _eu();
  select conjuge into c from casamentos where morador = m.id;
  if c is null then raise exception 'Você não é casado(a).'; end if;
  delete from casamentos where morador in (m.id, c);
  update moradores_t set relacionamento = 'Solteiro(a)' where id in (m.id, c);
  return json_build_object('ok', true, 'conjuge', c);
end $$;
revoke execute on function public.divorciar() from public, anon;
grant execute on function public.divorciar() to authenticated;

-- com quem cada um é casado (para o perfil)
create or replace function public.conjuges(p_ids uuid[]) returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('id', c.morador, 'conjuge', c.conjuge, 'nome', t.nome, 'em', c.em)), '[]'::json)
  from casamentos c join moradores_t t on t.id = c.conjuge
  where c.morador = any(p_ids[1:100])
$$;
revoke execute on function public.conjuges(uuid[]) from public, anon;
grant execute on function public.conjuges(uuid[]) to authenticated;
