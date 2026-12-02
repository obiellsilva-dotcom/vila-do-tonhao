-- ETAPA 60: chamados do SAMU (resgate de acidente). O chamado, a cena e o mini jogo rodam no celular;
-- o banco só paga no fim (1 pedido por resgate) e confere: estar de plantão (enfermeiro/médico) e 150 s entre resgates.
create table if not exists public.socorros (
  morador uuid primary key references public.moradores_t(id) on delete cascade,
  em timestamptz not null default now(),
  total integer not null default 0
);
alter table public.socorros enable row level security;
revoke all on public.socorros from anon, authenticated;

create or replace function public.socorro_samu() returns json
language plpgsql security definer set search_path = public as $$
declare m public.moradores; ult timestamptz; novo_xp integer; novo_nivel integer; premio integer := 0; morreu boolean; cansado boolean := false;
begin
  m := _eu();
  if m.trabalho is distinct from 'enfermeiro' and m.trabalho is distinct from 'medico' then raise exception 'Você não está de plantão no SAMU.'; end if;
  select em into ult from socorros where morador = m.id for update;
  if ult is not null and now() - ult < interval '150 seconds' then raise exception 'Calma! O próximo chamado ainda não chegou.'; end if;
  novo_xp := m.xp + 40;
  novo_nivel := nivel_de(novo_xp);
  if novo_nivel > m.nivel then select coalesce(sum(50 * g), 0) into premio from generate_series(m.nivel + 1, novo_nivel) g; end if;
  update moradores set dinheiro = dinheiro + 200 + premio, xp = novo_xp, nivel = novo_nivel where id = m.id;
  insert into socorros(morador, em, total) values (m.id, now(), 1) on conflict (morador) do update set em = now(), total = socorros.total + 1;
  perform _passe_pontos(m.id, 25);
  morreu := _gastar_fome(m.id, 2);
  if morreu or (select fome from moradores where id = m.id) < 10 then
    cansado := true;
    update moradores set trabalho = null, trabalho_inicio = null, turnos = turnos + 1 where id = m.id;
  end if;
  return json_build_object('pago', 200, 'xp_ganho', 40, 'subiu', novo_nivel - m.nivel, 'premio', premio,
    'morreu', morreu, 'cansado', cansado, 'eu', _estado(m.id));
end $$;
revoke execute on function public.socorro_samu() from public, anon;
grant execute on function public.socorro_samu() to authenticated;
