-- =====================================================================
-- Jau Training · pesquisa de satisfação dentro do app
-- Cole tudo no SQL Editor do Supabase e clique em "Run". Pode rodar de novo sem problema.
-- Cria só a tabela das respostas. Não mexe em nenhuma tabela que já existe.
-- =====================================================================

create table if not exists public.pesquisa_resp (
  id text primary key,
  pesquisa_id text not null,
  student_id text not null references public.students(id) on delete cascade,
  answers jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (pesquisa_id, student_id),
  constraint pesquisa_resp_tamanho check (octet_length(answers::text) < 20000)
);
create index if not exists pesquisa_resp_pid_idx on public.pesquisa_resp(pesquisa_id);

alter table public.pesquisa_resp enable row level security;
revoke all on public.pesquisa_resp from anon;
grant select, insert, delete on public.pesquisa_resp to authenticated;

-- o personal vê tudo; o aluno vê só a própria resposta (para o convite sumir depois que ele responde)
drop policy if exists pesquisa_resp_select on public.pesquisa_resp;
create policy pesquisa_resp_select on public.pesquisa_resp for select to authenticated
  using (public.is_personal() or student_id in (select public.my_student_ids()));

-- o aluno envia uma resposta por pesquisa, só em nome dele
drop policy if exists pesquisa_resp_insert on public.pesquisa_resp;
create policy pesquisa_resp_insert on public.pesquisa_resp for insert to authenticated
  with check (student_id in (select public.my_student_ids()));

-- só o personal apaga (por exemplo, uma resposta de teste)
drop policy if exists pesquisa_resp_delete on public.pesquisa_resp;
create policy pesquisa_resp_delete on public.pesquisa_resp for delete to authenticated
  using (public.is_personal());

-- conferência: deve mostrar a tabela com 0 respostas
select 'pesquisa_resp' as tabela, count(*) as respostas from public.pesquisa_resp;
