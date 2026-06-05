# ADMM Site + Painel

Site institucional da Assembleia de Deus Ministério Missionário com conteúdo dinâmico via Supabase e painel administrativo em `/admin`.

## Stack

- React 18
- Vite
- TypeScript
- Tailwind CSS
- shadcn/ui
- Supabase Auth/REST
- PHP endpoints na hospedagem para upload e convite admin

## Rodar local

```bash
npm install
npm run dev
```

Crie `.env.local`:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_SUPABASE_ANON_KEY
VITE_ENABLE_SUPABASE=true
```

Os endpoints PHP leem configuracoes privadas em `private/.env`, fora do front.

## Build

```bash
npm run build
```

## Rotas principais

- `/`: site público
- `/admin`: painel administrativo
- `/galeria`: página completa da galeria
- `/devocionais`: página de devocionais
- `/estudos-biblicos`: página de estudos bíblicos
- `/estudos-biblicos/:slug`: leitura de um estudo bíblico

## Documentação

- [Roadmap](docs/ROADMAP-ADMM.md)
- [Setup Supabase](docs/SUPABASE_SETUP.md)
- [Operação e Deploy](docs/OPERACAO-DEPLOY.md)

## Supabase

SQLs importantes:

- `supabase/schema.sql`
- `supabase/bible-studies.sql`
- `supabase/security-hardening.sql`
- `supabase/fix-seed-duplicates.sql`

O painel usa `app_metadata.role = admin`. Usuário autenticado sem esse papel não deve conseguir editar conteúdo após o hardening.

## Produção

O build estático é publicado na hospedagem em:

`/home/admm/web/admm.com.br/public_html`

A pasta `/upload` deve ser preservada no deploy.

## Segurança

Nunca coloque `service_role_key` no front, `.env.local` público ou repositório.

Ela deve ficar apenas no arquivo privado do servidor:

`/home/admm/web/admm.com.br/private/.env`

O arquivo `private/upload-config.php` nao guarda segredo; ele apenas le `private/.env`.
