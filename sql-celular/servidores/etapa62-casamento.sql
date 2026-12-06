-- ETAPA 62: casamento na igreja.
-- Um jogador pede o outro em casamento (paga R$ 50.000 só quando o outro aceita: aliança, igreja e as roupas dos noivos).
-- O pedido vale 5 minutos. Os dois ficam "Casado(a)" no perfil e a cerimônia acontece na igreja.
-- No altar cada noivo responde. Se um disser não (até 30 min depois do pedido aceito), o casamento é desfeito e quem pagou recebe os R$ 50.000 de volta.
-- Depois do sim, o vestido de noiva (roupa 33) ou o terno de casamento (roupa 34) fica no guarda-roupa de cada noivo.
-- Divórcio: qualquer um dos dois pode pedir; os dois voltam a "Solteiro(a)".
-- Pote de presentes: convidados deixam dinheiro para os noivos (ver fim do arquivo).
-- Pode rodar de novo.

create table if not exists public.casamentos (
  morador uuid primary key references public.moradores_t(id) on delete cascade,
  conjuge uuid not null references public.moradores_t(id) on delete cascade,
  em timestamptz not null default now()
);
alter table public.casamentos add column if not exists pagante uuid;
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
  if m.dinheiro < 50000 then raise exception 'O casamento custa R$ 50.000. Junte mais um pouco!'; end if;
  insert into casamento_pedidos(de, para, em) values (m.id, p_para, now())
    on conflict (de) do update set para = excluded.para, em = now();
  return json_build_object('ok', true);
end $$;
revoke execute on function public.casamento_pedir(uuid) from public, anon;
grant execute on function public.casamento_pedir(uuid) to authenticated;

-- aceitar o pedido (quem pediu paga os R$ 50.000)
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
  if o.dinheiro < 50000 then raise exception '% não tem mais dinheiro para o casamento.', o.nome; end if;
  delete from casamento_pedidos where de = p_de;
  update moradores set dinheiro = dinheiro - 50000, relacionamento = 'Casado(a)' where id = p_de;
  update moradores set relacionamento = 'Casado(a)' where id = m.id;
  insert into casamentos(morador, conjuge, pagante) values (m.id, p_de, p_de), (p_de, m.id, p_de);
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

-- pote de presentes na igreja: convidado deixa R$ 100, 500 ou 1.000; metade vai para cada noivo.
-- Só nos 20 minutos depois do casamento e no máximo R$ 2.000 por convidado para o mesmo casal.
create table if not exists public.casamento_presentes (
  id bigserial primary key,
  de uuid not null references public.moradores_t(id) on delete cascade,
  para uuid not null references public.moradores_t(id) on delete cascade,
  valor integer not null,
  em timestamptz not null default now()
);
alter table public.casamento_presentes enable row level security;
revoke all on public.casamento_presentes from anon, authenticated;

create or replace function public.casamento_presente(p_noivo uuid, p_valor integer) returns json
language plpgsql security definer set search_path = public as $$
declare m public.moradores; c uuid; e timestamptz; ja integer; metade integer;
begin
  m := _eu();
  if p_valor not in (100, 500, 1000) then raise exception 'Valor de presente inválido.'; end if;
  select conjuge, em into c, e from casamentos where morador = p_noivo;
  if c is null or not exists (select 1 from moradores where id = p_noivo) then raise exception 'Esse casal não está casado neste servidor.'; end if;
  if e < now() - interval '20 minutes' then raise exception 'O pote de presentes desse casamento já foi fechado.'; end if;
  if m.id in (p_noivo, c) then raise exception 'Os noivos não podem dar presente para eles mesmos.'; end if;
  if m.dinheiro < p_valor then raise exception 'Dinheiro insuficiente.'; end if;
  select coalesce(sum(valor), 0) into ja from casamento_presentes where de = m.id and para = p_noivo;
  if ja + p_valor > 2000 then raise exception 'Você já deu presentes demais para esse casal (máximo R$ 2.000).'; end if;
  metade := p_valor / 2;
  update moradores set dinheiro = dinheiro - p_valor where id = m.id;
  update moradores_t set dinheiro = dinheiro + metade where id in (p_noivo, c);
  insert into casamento_presentes(de, para, valor) values (m.id, p_noivo, p_valor);
  return json_build_object('ok', true, 'dinheiro', m.dinheiro - p_valor);
end $$;
revoke execute on function public.casamento_presente(uuid, integer) from public, anon;
grant execute on function public.casamento_presente(uuid, integer) to authenticated;

-- "Não aceito" no altar: desfaz o casamento e devolve o dinheiro para quem pagou (só logo depois do pedido aceito)
create or replace function public.casamento_desistir() returns json
language plpgsql security definer set search_path = public as $$
declare m public.moradores; c uuid; e timestamptz; pg uuid;
begin
  m := _eu();
  select conjuge, em, pagante into c, e, pg from casamentos where morador = m.id;
  if c is null then raise exception 'Você não é casado(a).'; end if;
  if e < now() - interval '30 minutes' then raise exception 'A cerimônia já passou. Agora só com divórcio.'; end if;
  delete from casamentos where morador in (m.id, c);
  update moradores_t set relacionamento = 'Solteiro(a)' where id in (m.id, c);
  if pg is not null then update moradores_t set dinheiro = dinheiro + 50000 where id = pg; end if;
  return json_build_object('ok', true, 'conjuge', c, 'dinheiro', (select dinheiro from moradores_t where id = m.id));
end $$;
revoke execute on function public.casamento_desistir() from public, anon;
grant execute on function public.casamento_desistir() to authenticated;

-- depois do sim: a roupa do casamento fica no guarda-roupa (33 = vestido de noiva, 34 = terno de casamento)
create or replace function public.casamento_traje(p_tipo text) returns json
language plpgsql security definer set search_path = public as $$
declare m public.moradores; it integer;
begin
  m := _eu();
  if not exists (select 1 from casamentos where morador = m.id and em > now() - interval '1 hour') then raise exception 'Só no dia do casamento.'; end if;
  it := case p_tipo when 'vestido' then 33 when 'terno' then 34 else null end;
  if it is null then raise exception 'Roupa inválida.'; end if;
  insert into guarda_roupa(morador, peca, item) values (m.id, 'roupa_m', it), (m.id, 'roupa_f', it) on conflict do nothing;
  return json_build_object('ok', true, 'item', it);
end $$;
revoke execute on function public.casamento_traje(text) from public, anon;
grant execute on function public.casamento_traje(text) to authenticated;
