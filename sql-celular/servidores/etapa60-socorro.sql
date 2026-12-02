-- ETAPA 60: chamados do SAMU (acidentes leve, médio e grave). O chamado, a cena e os mini jogos rodam no celular;
-- o banco só paga no fim (1 pedido por resgate). Pagamento = salário de 1 tarefa do emprego × 10 (leve), 15 (médio) ou 20 (grave),
-- crescendo com o nível igual às tarefas (+6% por nível acima do mínimo). Grave perfeito: +50% de bônus e +50 XP,
-- no máximo 1 vez a cada 10 minutos. Proteções: estar de plantão (enfermeiro/médico), 90 s entre resgates,
-- grave só vale como grave a cada 8 minutos (senão paga como médio). Pode rodar de novo.
create table if not exists public.socorros (
  morador uuid primary key references public.moradores_t(id) on delete cascade,
  em timestamptz not null default now(),
  total integer not null default 0
);
alter table public.socorros add column if not exists grave_em timestamptz;
alter table public.socorros add column if not exists bonus_em timestamptz;
alter table public.socorros enable row level security;
revoke all on public.socorros from anon, authenticated;
drop function if exists public.socorro_samu();

create or replace function public.socorro_samu(p_tipo text, p_perfeito boolean) returns json
language plpgsql security definer set search_path = public as $$
declare m public.moradores; t public.trabalhos; s public.socorros; tipo text := coalesce(p_tipo, 'leve'); mult integer; xp_g integer;
  pago integer; bonus integer := 0; novo_xp integer; novo_nivel integer; premio integer := 0; morreu boolean; cansado boolean := false;
begin
  m := _eu();
  if m.trabalho is distinct from 'enfermeiro' and m.trabalho is distinct from 'medico' then raise exception 'Você não está de plantão no SAMU.'; end if;
  if tipo not in ('leve', 'medio', 'grave') then tipo := 'leve'; end if;
  select * into s from socorros where morador = m.id for update;
  if s.em is not null and now() - s.em < interval '90 seconds' then raise exception 'Calma! O próximo chamado ainda não chegou.'; end if;
  if tipo = 'grave' and s.grave_em is not null and now() - s.grave_em < interval '8 minutes' then tipo := 'medio'; end if;
  select * into t from trabalhos where id = m.trabalho;
  mult := case tipo when 'grave' then 20 when 'medio' then 15 else 10 end;
  xp_g := case tipo when 'grave' then 100 when 'medio' then 75 else 50 end;
  pago := round(t.salario / 6.0 * (1 + 0.06 * greatest(0, m.nivel - t.nivel_min))) * mult;
  if tipo = 'grave' and coalesce(p_perfeito, false) and (s.bonus_em is null or now() - s.bonus_em >= interval '10 minutes') then
    bonus := pago / 2; xp_g := xp_g + 50;
  end if;
  novo_xp := m.xp + xp_g;
  novo_nivel := nivel_de(novo_xp);
  if novo_nivel > m.nivel then select coalesce(sum(50 * g), 0) into premio from generate_series(m.nivel + 1, novo_nivel) g; end if;
  update moradores set dinheiro = dinheiro + pago + bonus + premio, xp = novo_xp, nivel = novo_nivel where id = m.id;
  insert into socorros(morador, em, total, grave_em, bonus_em)
    values (m.id, now(), 1, case when tipo = 'grave' then now() end, case when bonus > 0 then now() end)
    on conflict (morador) do update set em = now(), total = socorros.total + 1,
      grave_em = case when tipo = 'grave' then now() else socorros.grave_em end,
      bonus_em = case when bonus > 0 then now() else socorros.bonus_em end;
  perform _passe_pontos(m.id, 10 + mult);
  morreu := _gastar_fome(m.id, 2);
  if morreu or (select fome from moradores where id = m.id) < 10 then
    cansado := true;
    update moradores set trabalho = null, trabalho_inicio = null, turnos = turnos + 1 where id = m.id;
  end if;
  return json_build_object('tipo', tipo, 'pago', pago, 'bonus', bonus, 'xp_ganho', xp_g, 'subiu', novo_nivel - m.nivel, 'premio', premio,
    'morreu', morreu, 'cansado', cansado, 'eu', _estado(m.id));
end $$;
revoke execute on function public.socorro_samu(text, boolean) from public, anon;
grant execute on function public.socorro_samu(text, boolean) to authenticated;
