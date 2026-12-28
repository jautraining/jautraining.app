-- =====================================================================
-- Jau Training · notificações novas do PERSONAL
--   1) aluno respondeu a anamnese ou mandou fotos de avaliação
--   2) todo dia às 10h de Brasília: plano que vence em 5 e em 2 dias, e ficha nova (5 dias antes, na véspera, no dia da troca e 1 dia atrasada)
-- Rode DEPOIS de publicar a versão nova da Edge Function "notificar-treino".
-- Cole tudo no SQL Editor do Supabase e clique em "Run". Pode rodar de novo sem problema.
-- Precisa que o notificacoes.sql já tenha sido rodado antes (ele cria as tabelas de notificação).
-- =====================================================================

create extension if not exists pg_net;
create extension if not exists pg_cron;

-- 1) anamnese / fotos: quando o ALUNO manda (o que o personal lança não avisa)
create or replace function public.notify_new_asm() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.is_personal() then return new; end if;
  perform net.http_post(
    url := 'https://qddxjfghpfatbgmpisdr.supabase.co/functions/v1/notificar-treino',
    body := jsonb_build_object('asm', new.id),
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFkZHhqZmdocGZhdGJnbXBpc2RyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMwNDgxNzUsImV4cCI6MjEwODYyNDE3NX0.KFbMd-0OFwm7e2-JdvdbAaX0alUR58TCjHVpe6LmJkQ')
  );
  return new;
exception when others then
  return new; -- se o aviso falhar, a anamnese é salva do mesmo jeito
end $$;

drop trigger if exists assessments_notify on public.assessments;
create trigger assessments_notify after insert on public.assessments
  for each row execute function public.notify_new_asm();

-- 2) aviso diário: todo dia às 10h de Brasília (13h UTC)
select cron.unschedule(jobid) from cron.job where jobname in ('aviso-renovacao', 'aviso-diario');
select cron.schedule('aviso-diario', '0 13 * * *', $job$
  select net.http_post(
    url := 'https://qddxjfghpfatbgmpisdr.supabase.co/functions/v1/notificar-treino',
    body := '{"action": "diario"}'::jsonb,
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFkZHhqZmdocGZhdGJnbXBpc2RyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMwNDgxNzUsImV4cCI6MjEwODYyNDE3NX0.KFbMd-0OFwm7e2-JdvdbAaX0alUR58TCjHVpe6LmJkQ'),
    timeout_milliseconds := 60000
  );
$job$);
