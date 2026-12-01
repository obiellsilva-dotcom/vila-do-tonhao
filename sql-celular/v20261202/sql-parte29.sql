-- ===== ETAPA 58: pets VIP à venda (dragão, raposa, cachorro). Só quem tem VIP ativo pode comprar; depois de comprado é dele para sempre =====
insert into produtos(id, tipo, item, dias, nome, preco) values
  ('pet_vip_dragao',   'pet', 'vip_dragao',   0, 'Pet VIP Dragão',   14.90),
  ('pet_vip_raposa',   'pet', 'vip_raposa',   0, 'Pet VIP Raposa',   14.90),
  ('pet_vip_cachorro', 'pet', 'vip_cachorro', 0, 'Pet VIP Cachorro', 14.90)
on conflict (id) do update set tipo = excluded.tipo, item = excluded.item, nome = excluded.nome, preco = excluded.preco;
-- trava: pedido de pet VIP só para quem é VIP (conferido quando o pedido é criado)
create or replace function public._so_vip_compra() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.produto like 'pet\_vip\_%' and not exists (select 1 from moradores where id = new.morador and vip_ate is not null and vip_ate > now()) then
    raise exception 'Os pets VIP são só para quem é VIP. 👑';
  end if;
  return new;
end $$;
revoke execute on function public._so_vip_compra() from public, anon, authenticated;
drop trigger if exists so_vip_compra on public.pedidos;
create trigger so_vip_compra before insert on public.pedidos for each row execute function public._so_vip_compra();

