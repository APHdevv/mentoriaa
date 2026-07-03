-- =========================================================
-- trajeto — schema.sql
-- Rode este script no SQL Editor do seu projeto Supabase
-- (supabase.com → seu projeto → SQL Editor → New query)
-- =========================================================

create table if not exists students (
  id text primary key,               -- ex: id do usuário no Supabase Auth
  name text not null,
  cohort text not null
);

create table if not exists student_modules (
  id bigint generated always as identity primary key,
  student_id text references students(id) on delete cascade,
  name text not null,
  progress int not null default 0 check (progress between 0 and 100),
  sort_order int not null default 0
);

-- Linha de exemplo para testes (mesmo id usado em
-- CURRENT_STUDENT_ID no js/script.js: "demo-aluno")
insert into students (id, name, cohort) values
  ('demo-aluno', 'Camila Duarte', 'Turma 14 · iniciada em mar/2026')
on conflict (id) do nothing;

insert into student_modules (student_id, name, progress, sort_order) values
  ('demo-aluno', 'Fundamentos de posicionamento', 100, 1),
  ('demo-aluno', 'Estratégia de carreira', 100, 2),
  ('demo-aluno', 'Rede e reputação', 45, 3),
  ('demo-aluno', 'Negociação e valor percebido', 0, 4),
  ('demo-aluno', 'Consolidação e próximos passos', 0, 5)
on conflict do nothing;

-- =========================================================
-- Segurança (Row Level Security)
-- =========================================================
-- Em produção, ative RLS e restrinja cada aluno à própria
-- linha usando Supabase Auth. Exemplo:
--
-- alter table students enable row level security;
-- alter table student_modules enable row level security;
--
-- create policy "Aluno vê apenas seus dados"
--   on students for select
--   using (auth.uid()::text = id);
--
-- create policy "Aluno vê apenas seus módulos"
--   on student_modules for select
--   using (auth.uid()::text = student_id);
