# trajeto — mentoria

Site estático (HTML, CSS, JS puro) pronto para hospedagem em qualquer plataforma cloud. Sem build, sem dependências de servidor.

## Estrutura

```
mentoria-trajeto/
├── index.html
├── schema.sql          → tabelas do Supabase (progresso do aluno)
├── css/
│   └── styles.css
└── js/
    └── script.js
```

## 1. Colocar no ar (Vercel — recomendado)

1. Crie uma conta gratuita em **vercel.com**.
2. No painel, clique em **Add New → Project**.
3. Arraste a pasta `mentoria-trajeto` inteira na área de upload (a Vercel reconhece automaticamente que é um site estático — não é preciso configurar build command nem output directory).
4. Clique em **Deploy**. Em segundos você recebe uma URL pública, ex: `https://mentoria-trajeto.vercel.app`.
5. Opcional: em **Settings → Domains**, aponte um domínio próprio.

Alternativa igualmente rápida: **app.netlify.com/drop** — arraste a pasta, receba o link na hora.

## 2. Conectar a base de dados na nuvem (Supabase)

O front-end já está preparado para ler dados reais; hoje ele roda em **modo demonstração** (mostra um aviso discreto no card de perfil) até você conectar as credenciais.

1. Crie um projeto gratuito em **supabase.com**.
2. Abra **SQL Editor** e rode o conteúdo de `schema.sql` (cria as tabelas `students` e `student_modules` e insere um aluno de exemplo).
3. Em **Project Settings → API**, copie a **Project URL** e a **anon public key**.
4. Abra `js/script.js` e preencha no topo da seção de dados:
   ```js
   var SUPABASE_URL = "https://xxxxxxxx.supabase.co";
   var SUPABASE_ANON_KEY = "eyJhbGciOi...";
   ```
5. Depois de configurar login de alunos (Supabase Auth), troque `CURRENT_STUDENT_ID` pelo id do usuário autenticado.
6. Refaça o deploy (novo upload na Vercel/Netlify, ou `git push` se conectar um repositório).

Antes do passo 4, o site funciona normalmente com dados de exemplo — nada quebra em produção.

## 3. Segurança dos dados

Antes de abrir para alunos reais, ative Row Level Security nas duas tabelas — os comandos já estão comentados no final de `schema.sql`, é só descomentar e rodar.
