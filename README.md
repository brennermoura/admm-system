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

## Estado atual

- Site público dinâmico com home, programação, galeria, devocionais, estudos bíblicos, pedido de oração e rodapé.
- Painel administrativo para editar textos, imagens, horários, galeria, devocionais, estudos bíblicos, pedidos de oração e conta admin.
- Upload de imagens para `/upload`, com compactação WebP no navegador.
- Blog de Estudos Bíblicos com listagem, filtros, leitura individual, cards relacionados, breadcrumb, botões de compartilhamento e SEO server-side para redes sociais.
- Devocionais com página de leitura e seleção pelos últimos textos.
- Galeria com limite operacional e página completa.
- Autenticação via Supabase Auth e RLS com `app_metadata.role = admin`.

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

O build copia também os arquivos PHP e `.htaccess` em `public/`, usados na hospedagem.

## Rotas principais

- `/`: site público
- `/admin`: painel administrativo
- `/galeria`: página completa da galeria
- `/devocionais`: página de devocionais
- `/estudos-biblicos`: blog de estudos bíblicos
- `/estudos-biblicos/:slug`: leitura de um estudo bíblico

## Documentação

- [Roadmap](docs/ROADMAP-ADMM.md)
- [Setup Supabase](docs/SUPABASE_SETUP.md)
- [Operação e Deploy](docs/OPERACAO-DEPLOY.md)

## Supabase

SQLs importantes:

- `supabase/schema.sql`
- `supabase/bible-studies.sql`
- `supabase/seed-extra-bible-studies.sql`
- `supabase/fix-bible-study-logo-covers.sql`
- `supabase/security-hardening.sql`
- `supabase/fix-seed-duplicates.sql`

O painel usa `app_metadata.role = admin`. Usuário autenticado sem esse papel não deve conseguir editar conteúdo após o hardening.

## Produção

O build estático é publicado na hospedagem em:

`/home/admm/web/admm.com.br/public_html`

A pasta `/upload` deve ser preservada no deploy.

As URLs `/estudos-biblicos/:slug` usam `public/estudos-biblicos/index.php` em produção para injetar as meta tags do estudo antes do React carregar. Isso permite que WhatsApp, Facebook e outros crawlers leiam título, descrição e imagem corretos do artigo compartilhado.

## Segurança

Nunca coloque `service_role_key` no front, `.env.local` público ou repositório.

Ela deve ficar apenas no arquivo privado do servidor:

`/home/admm/web/admm.com.br/private/.env`

O arquivo `private/upload-config.php` nao guarda segredo; ele apenas le `private/.env`.
