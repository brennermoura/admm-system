# Setup Supabase do site ADMM

## 1. Variáveis locais

Crie `.env.local` na raiz do projeto:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_SUPABASE_ANON_KEY
VITE_ENABLE_SUPABASE=true
```

Esse arquivo e do front. Nao coloque `service_role_key` nele.

## 2. Schema inicial

No Supabase:

1. Abra `SQL Editor`.
2. Cole o conteúdo de `supabase/schema.sql`.
3. Execute.

Isso cria:

- `site_sections`
- `service_schedules`
- `devotionals`
- `bible_studies`
- `gallery_photos`
- `prayer_requests`
- triggers de `updated_at`
- policies RLS
- dados iniciais

## 3. Admin principal

Crie o usuário em `Authentication > Users`.

Depois marque o usuário como admin. Exemplo:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where lower(email) = lower('danbrennermoura@gmail.com');
```

O painel depende de `app_metadata.role = admin` para editar dados.

## 4. Hardening de segurança

Rode `supabase/security-hardening.sql` depois de trocar o e-mail placeholder, caso esteja usando o arquivo direto.

Esse SQL:

- corrige `search_path` da função `set_updated_at`;
- cria `public.is_admin()`;
- troca policies administrativas para `public.is_admin()`;
- remove listagem pública ampla do bucket `admm-uploads`.

Depois rode o Supabase Linter novamente.

## 5. Auth

No Supabase Dashboard:

- Mantenha signup público desativado, se possível.
- Ative `Authentication > Password Security > Leaked password protection`.
- Confirme os redirect URLs necessários para recuperação de senha:
  - `https://admm.com.br/admin`
  - `http://localhost:8080/admin` ou porta local usada em dev

## 6. Servidor privado

O arquivo secreto do servidor fica em:

`/home/admm/web/admm.com.br/private/.env`

Formato esperado:

```env
SUPABASE_URL=https://SEU-PROJETO.supabase.co
SUPABASE_ANON_KEY=SUA_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=SUA_SERVICE_ROLE_KEY
ADMM_UPLOAD_DIR=/home/admm/web/admm.com.br/public_html/upload
ADMM_SITE_URL=https://admm.com.br
ADMM_MAIL_FROM=contatos@admm.com.br
ADMM_MAIL_FROM_NAME=ADMM
```

`private/upload-config.php` nao guarda chave. Ele apenas le esse `.env` privado.

## 7. Endpoints PHP

- `/api/upload.php`: recebe imagem WebP já compactada, valida sessão Supabase e grava em `/upload`.
- `/api/admin-invite.php`: valida sessão, exige `role=admin`, limita 3 admins, gera senha e envia convite por e-mail.

## 7.1 Estudos Bíblicos

Para ativar a nova área em um banco já existente, rode:

```text
supabase/bible-studies.sql
```

Isso cria a tabela `bible_studies`, policies RLS, índices, seed inicial e a seção editável `studies`.

Para testar leitura longa e lateral sticky do artigo, rode opcionalmente:

```text
supabase/seed-extra-bible-studies.sql
```

Para limpar capas antigas cadastradas como `/logo.png` e permitir o fallback visual correto do front:

```text
supabase/fix-bible-study-logo-covers.sql
```

Observação: para compartilhamento profissional em WhatsApp/Facebook, cada estudo deve ter uma `cover_image_url` real sempre que possível. Se estiver vazia, o SEO server-side usa a logo do site como imagem de fallback.

## 8. Storage

O site usa `/upload` físico na hospedagem. O bucket Supabase `admm-uploads` não é necessário para o fluxo atual.

Se existir bucket público, evite policy de listagem ampla em `storage.objects`.

## 9. Teste mínimo após mudanças

1. Entrar em `/admin`.
2. Salvar um texto.
3. Editar um horário.
4. Enviar uma foto.
5. Criar uma devocional teste.
6. Enviar pedido de oração no site.
7. Confirmar que o painel lista o pedido.
