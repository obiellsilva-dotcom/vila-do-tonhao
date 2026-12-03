-- ETAPA 61: polícia nova. Ficha do policial (matrícula, patente, unidade e viatura), bater o ponto,
-- ocorrências (leve, médio, grave) pagas no fim (1 pedido por ocorrência) e ronda com pagamento maior.
-- Salário do policial: 142 -> 230. Ronda: R$ 150 a cada 1 min e meio (+3% por nível acima do mínimo, +5% por patente).
-- Ocorrência = salário de 1 tarefa × 10 (leve), 15 (médio) ou 20 (grave), +6% por nível acima do mínimo, +5% por patente.
-- Grave perfeito: +50% de bônus e +50 XP, no máximo 1 vez a cada 10 minutos. 90 s entre ocorrências; grave só a cada 8 min.
-- Patente sobe com as ocorrências atendidas: Soldado 0, Cabo 5, 3º Sargento 15, Subtenente 30, Tenente 50, Capitão 80.
-- Unidades: Radiopatrulha (todos), Força Tática (Cabo+), BAEP (3º Sargento+), ROTA (Tenente+). Pintura da viatura: a mesma regra.
-- Pode rodar de novo.
update public.trabalhos set salario = 230 where id = 'policia';

create table if not exists public.policiais (
  morador uuid primary key references public.moradores_t(id) on delete cascade,
  ocorrencias integer not null default 0,
  presos integer not null default 0,
  unidade text not null default 'convencional',
  viatura text not null default 'convencional',
  em timestamptz,
  grave_em timestamptz,
  bonus_em timestamptz,
  ponto_em timestamptz
);
alter table public.policiais enable row level security;
revoke all on public.policiais from anon, authenticated;

create or replace function public._pol_patente(oc integer) returns integer
language sql immutable as $$
  select case when oc >= 80 then 5 when oc >= 50 then 4 when oc >= 30 then 3 when oc >= 15 then 2 when oc >= 5 then 1 else 0 end
$$;
create or replace function public._pol_min(u text) returns integer
language sql immutable as $$
  select case u when 'tatica' then 1 when 'baep' then 2 when 'rota' then 4 when 'convencional' then 0 else 99 end
$$;

create or replace function public._pol_ficha(p_id uuid) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('ocorrencias', coalesce(p.ocorrencias, 0), 'presos', coalesce(p.presos, 0),
    'patente', _pol_patente(coalesce(p.ocorrencias, 0)), 'unidade', coalesce(p.unidade, 'convencional'),
    'viatura', coalesce(p.viatura, 'convencional'),
    'matricula', lpad((('x' || substr(md5(p_id::text), 1, 7))::bit(28)::integer % 900000 + 100000)::text, 6, '0'))
  from (select 1) z left join policiais p on p.morador = p_id
$$;
revoke execute on function public._pol_ficha(uuid) from public, anon, authenticated;

-- ficha para o painel (pode ver mesmo fora do turno)
create or replace function public.ficha_policia() returns json
language plpgsql security definer set search_path = public as $$
declare m public.moradores;
begin
  m := _eu();
  return _pol_ficha(m.id);
end $$;
revoke execute on function public.ficha_policia() from public, anon;
grant execute on function public.ficha_policia() to authenticated;

-- bater o ponto: escolhe a unidade e a pintura da viatura (só as liberadas para a patente)
create or replace function public.ponto_policia(p_unidade text, p_viatura text) returns json
language plpgsql security definer set search_path = public as $$
declare m public.moradores; pat integer; oc integer;
begin
  m := _eu();
  if m.trabalho is distinct from 'policia' then raise exception 'Comece o turno de policial primeiro.'; end if;
  select coalesce((select ocorrencias from policiais where morador = m.id), 0) into oc;
  pat := _pol_patente(oc);
  if _pol_min(p_unidade) > pat then raise exception 'Sua patente ainda não libera essa unidade.'; end if;
  if _pol_min(p_viatura) > pat then raise exception 'Sua patente ainda não libera essa viatura.'; end if;
  insert into policiais(morador, unidade, viatura, ponto_em) values (m.id, p_unidade, p_viatura, now())
    on conflict (morador) do update set unidade = excluded.unidade, viatura = excluded.viatura, ponto_em = now();
  return _pol_ficha(m.id);
end $$;
revoke execute on function public.ponto_policia(text, text) from public, anon;
grant execute on function public.ponto_policia(text, text) to authenticated;

-- ronda: paga a cada 1 min e meio de patrulha
create or replace function public.ronda_policia() returns json
language plpgsql security definer set search_path = public as $$
declare m public.moradores; t public.trabalhos; pat integer; pago integer; novo_xp integer; novo_nivel integer; premio integer := 0; morreu boolean; cansado boolean := false;
begin
  m := _eu();
  if m.trabalho is distinct from 'policia' then raise exception 'Você não está de patrulha.'; end if;
  if m.tarefa_em is not null and now() - m.tarefa_em < interval '85 seconds' then
    raise exception 'O próximo pagamento da patrulha ainda não chegou.';
  end if;
  select * into t from trabalhos where id = 'policia';
  pat := _pol_patente(coalesce((select ocorrencias from policiais where morador = m.id), 0));
  pago := round(150 * (1 + 0.03 * greatest(0, m.nivel - t.nivel_min)) * (1 + 0.05 * pat));
  novo_xp := m.xp + 25;
  novo_nivel := nivel_de(novo_xp);
  if novo_nivel > m.nivel then
    select coalesce(sum(50 * g), 0) into premio from generate_series(m.nivel + 1, novo_nivel) g;
  end if;
  update moradores set dinheiro = dinheiro + pago + premio, xp = novo_xp, nivel = novo_nivel, tarefa_em = now() where id = m.id;
  perform _passe_pontos(m.id, 15);
  morreu := _gastar_fome(m.id, 1);
  if morreu or (select fome from moradores where id = m.id) < 10 then
    cansado := true;
    update moradores set trabalho = null, trabalho_inicio = null, turnos = turnos + 1 where id = m.id;
  end if;
  return json_build_object('pago', pago, 'xp_ganho', 25, 'subiu', novo_nivel - m.nivel, 'premio', premio,
    'morreu', morreu, 'cansado', cansado, 'eu', _estado(m.id));
end $$;
revoke execute on function public.ronda_policia() from public, anon;
grant execute on function public.ronda_policia() to authenticated;

-- ocorrência atendida (a cena e os mini jogos rodam no celular; o banco só paga no fim)
create or replace function public.ocorrencia_policia(p_tipo text, p_perfeito boolean, p_preso boolean) returns json
language plpgsql security definer set search_path = public as $$
declare m public.moradores; t public.trabalhos; pr public.policiais; tipo text := coalesce(p_tipo, 'leve'); mult integer; xp_g integer;
  pago integer; bonus integer := 0; pat integer; pat_novo integer; novo_xp integer; novo_nivel integer; premio integer := 0; morreu boolean; cansado boolean := false;
begin
  m := _eu();
  if m.trabalho is distinct from 'policia' then raise exception 'Você não está de patrulha.'; end if;
  if tipo not in ('leve', 'medio', 'grave') then tipo := 'leve'; end if;
  insert into policiais(morador) values (m.id) on conflict (morador) do nothing;
  select * into pr from policiais where morador = m.id for update;
  if pr.em is not null and now() - pr.em < interval '90 seconds' then raise exception 'Calma! A próxima ocorrência ainda não chegou.'; end if;
  if tipo = 'grave' and pr.grave_em is not null and now() - pr.grave_em < interval '8 minutes' then tipo := 'medio'; end if;
  select * into t from trabalhos where id = 'policia';
  pat := _pol_patente(pr.ocorrencias);
  mult := case tipo when 'grave' then 20 when 'medio' then 15 else 10 end;
  xp_g := case tipo when 'grave' then 100 when 'medio' then 75 else 50 end;
  pago := round(t.salario / 6.0 * mult * (1 + 0.06 * greatest(0, m.nivel - t.nivel_min)) * (1 + 0.05 * pat));
  if tipo = 'grave' and coalesce(p_perfeito, false) and (pr.bonus_em is null or now() - pr.bonus_em >= interval '10 minutes') then
    bonus := pago / 2; xp_g := xp_g + 50;
  end if;
  novo_xp := m.xp + xp_g;
  novo_nivel := nivel_de(novo_xp);
  if novo_nivel > m.nivel then select coalesce(sum(50 * g), 0) into premio from generate_series(m.nivel + 1, novo_nivel) g; end if;
  update moradores set dinheiro = dinheiro + pago + bonus + premio, xp = novo_xp, nivel = novo_nivel where id = m.id;
  update policiais set em = now(), ocorrencias = ocorrencias + 1, presos = presos + case when coalesce(p_preso, false) then 1 else 0 end,
    grave_em = case when tipo = 'grave' then now() else grave_em end,
    bonus_em = case when bonus > 0 then now() else bonus_em end
    where morador = m.id;
  pat_novo := _pol_patente(pr.ocorrencias + 1);
  perform _passe_pontos(m.id, 10 + mult);
  morreu := _gastar_fome(m.id, 2);
  if morreu or (select fome from moradores where id = m.id) < 10 then
    cansado := true;
    update moradores set trabalho = null, trabalho_inicio = null, turnos = turnos + 1 where id = m.id;
  end if;
  return json_build_object('tipo', tipo, 'pago', pago, 'bonus', bonus, 'xp_ganho', xp_g, 'subiu', novo_nivel - m.nivel, 'premio', premio,
    'promovido', pat_novo > pat, 'ficha', _pol_ficha(m.id), 'morreu', morreu, 'cansado', cansado, 'eu', _estado(m.id));
end $$;
revoke execute on function public.ocorrencia_policia(text, boolean, boolean) from public, anon;
grant execute on function public.ocorrencia_policia(text, boolean, boolean) to authenticated;
