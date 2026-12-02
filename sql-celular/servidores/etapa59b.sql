-- ETAPA 59b: correção da etapa 59 (servidores). As tabelas do mundo ganharam a coluna "servidor" na chave,
-- então os "on conflict" antigos não acham mais a chave. Erro visto: "there is no unique or exclusion constraint
-- matching the ON CONFLICT specification" (repor estoque do quiosque/loja). Pode rodar de novo.
do $$
declare f record; d text; n text;
begin
  for f in select * from (values
      ('public.com_repor(integer,text,integer)', 'on conflict \(comercio, item\)', 'on conflict (servidor, comercio, item)'),
      ('public._garante_aptos()',               'on conflict \(id\)',             'on conflict (servidor, id)'),
      ('public.candidatar(text)',               'on conflict \(semana, morador\)', 'on conflict (servidor, semana, morador)')
    ) as x(sig, de, para) loop
    d := pg_get_functiondef(f.sig::regprocedure);
    if strpos(lower(d), lower(f.para)) > 0 then continue; end if;   -- já corrigida
    n := regexp_replace(d, f.de, f.para, 'gi');
    if n = d then raise exception 'Não achei o on conflict em %', f.sig; end if;
    execute n;
  end loop;
end $$;
