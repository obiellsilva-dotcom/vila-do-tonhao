-- parte 35: sussurro (mensagem privada no chat da cidade, para qualquer jogador)
-- passa pelo mesmo filtro do chat (_moderar) e não guarda nada: o texto limpo volta e o jogo entrega só para a pessoa
create or replace function public.sussurrar(p_para uuid, p_texto text) returns json
language plpgsql security definer set search_path = public as $$
declare m public.moradores; t text := btrim(regexp_replace(coalesce(p_texto, ''), '\s+', ' ', 'g')); ok text;
begin
  m := _eu();
  if char_length(t) = 0 then raise exception 'Mensagem vazia.'; end if;
  t := left(t, 140);
  if p_para = m.id then raise exception 'Não dá para sussurrar para você mesmo.'; end if;
  if not exists (select 1 from moradores where id = p_para) then raise exception 'Morador não encontrado.'; end if;
  if m.ultima_msg is not null and now() - m.ultima_msg < interval '1 second' then raise exception 'Calma! Espere um pouquinho para mandar outra.'; end if;
  ok := _moderar(m.id, t);
  if ok is null then return json_build_object('bloqueada', true); end if;
  update moradores set ultima_msg = now() where id = m.id;
  return json_build_object('texto', ok);
end $$;
grant execute on function public.sussurrar(uuid, text) to authenticated;
