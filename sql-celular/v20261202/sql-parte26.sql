-- ===== ETAPA 56: títulos VIP pelo tempo de assinatura (VIP 1 mês, VIP 3 meses, VIP Lenda) =====
create or replace function public._titulos_de(p_id uuid) returns text[]
language plpgsql stable security definer set search_path = public as $$
declare m public.moradores; t text[]; gasto numeric; nc integer; dv integer;
begin
  select * into m from moradores where id = p_id;
  if not found then return '{}'; end if;
  t := coalesce(m.titulos, '{}');
  nc := coalesce(cardinality(m.carros), 0);
  if exists (select 1 from casas where dono = m.id) then t := array_append(t, 'morador'); end if;
  if m.tarefas_total >= 100 then t := array_append(t, 'trabalhador'); end if;
  if m.tarefas_total >= 1000 then t := array_append(t, 'dedicado'); end if;
  if m.tarefas_total >= 5000 then t := array_append(t, 'incansavel'); end if;
  if m.tarefas_total >= 20000 then t := array_append(t, 'imparavel'); end if;
  if nc >= 1 then t := array_append(t, 'motorista'); end if;
  if nc >= 5 then t := array_append(t, 'colecionador'); end if;
  if m.nivel >= 20 then t := array_append(t, 'veterano'); end if;
  if m.nivel >= 35 then t := array_append(t, 'lenda'); end if;
  if m.nivel >= 50 then t := array_append(t, 'mestre'); end if;
  if m.ganho_trabalho >= 1000000 then t := array_append(t, 'milionario'); end if;
  if nc >= 8 and exists (select 1 from casas where dono = m.id and tipo = 'mansao') then t := array_append(t, 'magnata'); end if;
  select coalesce(sum(valor), 0) into gasto from pedidos where morador = m.id and status = 'entregue';
  if gasto >= 300 then t := array_append(t, 'apoiador3'); elsif gasto >= 100 then t := array_append(t, 'apoiador2'); elsif gasto >= 20 then t := array_append(t, 'apoiador1'); end if;
  -- títulos VIP pelo tempo de VIP comprado (só aparecem enquanto o VIP está ativo)
  if m.vip_ate is not null and m.vip_ate > now() then
    select coalesce(sum(p.dias), 0) into dv from pedidos d join produtos p on p.id = d.produto where d.morador = m.id and d.status = 'entregue' and p.tipo = 'vip';
    if dv >= 180 then t := array_append(t, 'viplenda'); elsif dv >= 90 then t := array_append(t, 'vip3'); elsif dv >= 1 then t := array_append(t, 'vip1'); end if;
  end if;
  return t;
end $$;
revoke execute on function public._titulos_de(uuid) from public, anon, authenticated;

