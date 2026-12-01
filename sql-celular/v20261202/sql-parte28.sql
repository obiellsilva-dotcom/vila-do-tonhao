-- ETAPA 57 (continuação)
create or replace function public.comprar_movel(p_casa integer, p_tipo text, p_x integer, p_y integer, p_andar integer, p_r integer) returns json
language plpgsql security definer set search_path = public as $$
declare m public.moradores; c public.casas; pr integer; premio boolean := p_tipo like 'rec\_%';
begin
  m := _eu();
  select * into c from casas where id = p_casa and dono = m.id;
  if c.id is null then raise exception 'Essa casa não é sua.'; end if;
  if premio then
    if p_tipo not in ('rec_lava','rec_quadro','rec_aquario') then raise exception 'Móvel inválido.'; end if;
    if coalesce((select qtd from premios_moveis where morador = m.id and tipo = p_tipo), 0) < 1 then raise exception '🎁 Esse móvel é prêmio da recompensa diária.'; end if;
    pr := 0;
  else
    pr := preco_movel(p_tipo);
    if pr is null then raise exception 'Móvel inválido.'; end if;
    if m.cupom_pct > 0 and m.cupom_ate > now() then pr := round(pr * (100 - m.cupom_pct) / 100.0); update moradores set cupom_pct = 0, cupom_ate = null where id = m.id; end if;
  end if;
  if movel_vip(p_tipo) and not (m.vip_ate is not null and m.vip_ate > now()) then raise exception 'Esse móvel é só para VIP.'; end if;
  if p_x < 0 or p_x > 30 or p_y < 0 or p_y > 30 or p_andar not in (0, 1) or p_r not between 0 and 3 then raise exception 'Lugar inválido.'; end if;
  if jsonb_array_length(c.moveis) >= (case when (m.vip_ate is not null and m.vip_ate > now()) then 120 else 80 end) then raise exception 'Sua casa já tem móveis demais (máximo %).', (case when (m.vip_ate is not null and m.vip_ate > now()) then 120 else 80 end); end if;
  if m.dinheiro < pr then raise exception 'Dinheiro insuficiente. Precisa de R$ %.', pr; end if;
  update moradores set dinheiro = dinheiro - pr where id = m.id;
  if premio then update premios_moveis set qtd = qtd - 1 where morador = m.id and tipo = p_tipo; end if;
  update casas set moveis = moveis || jsonb_build_array(jsonb_build_object('t', p_tipo, 'x', p_x, 'y', p_y, 'a', p_andar, 'r', p_r)) where id = c.id;
  return json_build_object('moveis', (select moveis from casas where id = c.id), 'eu', _estado(m.id));
end $$;

create or replace function public.recompensa_resgatar() returns json
language plpgsql security definer set search_path = public as $$
declare m moradores; xg integer; nn integer; r recompensas; hoje date := (now() at time zone 'America/Sao_Paulo')::date; dd integer; sem integer; p json; mult integer; v integer := 0; s text; ja boolean;
begin
  m := _eu();
  insert into recompensas(morador) values (m.id) on conflict do nothing;
  select * into r from recompensas where morador = m.id for update;
  if r.ultimo is not null and r.ultimo >= hoje then raise exception 'Você já pegou o prêmio de hoje. Volte amanhã! 🎁'; end if;
  dd := r.dia; sem := r.semanas;
  if r.ultimo is not null and r.ultimo < hoje - 1 then dd := 0; end if;
  p := _premio(sem, dd + 1);
  mult := case when m.vip_ate is not null and m.vip_ate > now() then 2 else 1 end;
  s := case when coalesce((_vis_nums(m.visual))[10], 0) = 1 then 'f' else 'm' end;
  if p->>'tipo' = 'dinheiro' then v := (p->>'valor')::integer * mult;
  elsif p->>'tipo' = 'movel' then
    insert into premios_moveis(morador, tipo, qtd) values (m.id, p->>'item', 1) on conflict (morador, tipo) do update set qtd = premios_moveis.qtd + 1;
  elsif p->>'tipo' = 'cupom' then update moradores set cupom_pct = 20, cupom_ate = now() + interval '7 days' where id = m.id;
  else  -- tênis ou roupa exclusivos (masculino e feminino). Se já tem, ganha R$ 1.500 no lugar.
    select exists (select 1 from guarda_roupa where morador = m.id and peca = (p->>'tipo') || '_' || s and item = (p->>'item')::integer) into ja;
    if ja then v := 1500 * mult;
    else insert into guarda_roupa(morador, peca, item) values (m.id, (p->>'tipo') || '_m', (p->>'item')::integer), (m.id, (p->>'tipo') || '_f', (p->>'item')::integer) on conflict do nothing; end if;
    if p->>'tipo' = 'roupa' then v := v + (p->>'valor')::integer * mult; end if;
  end if;
  if v > 0 then update moradores set dinheiro = dinheiro + v where id = m.id; end if;
  xg := 20 * mult; nn := nivel_de(m.xp + xg);  -- XP do dia (VIP ganha o dobro)
  update moradores set xp = xp + xg, nivel = greatest(nivel, nn) where id = m.id;
  insert into recompensa_log(morador, dia, premio, dinheiro, saldo) values (m.id, dd + 1, p, v, (select dinheiro from moradores where id = m.id));
  update recompensas set dia = (dd + 1) % 7, semanas = sem + case when dd + 1 = 7 then 1 else 0 end, ultimo = hoje
   where morador = m.id;
  return json_build_object('premio', p, 'dinheiro', v, 'xp', xg, 'ja_tinha', coalesce(ja, false), 'estado', recompensa(), 'eu', _estado(m.id));
end $$;
