# Operação e Deploy

Atualizado em: 04/06/2026

## Servidor

- Domínio: `https://admm.com.br`
- Usuário SSH: `admm@admm.com.br`
- Porta SSH: `22`
- Web root: `/home/admm/web/admm.com.br/public_html`
- Config privada: `/home/admm/web/admm.com.br/private/.env`
- Uploads públicos: `/home/admm/web/admm.com.br/public_html/upload`

## Build local

```bash
npm run build
```

## Deploy

Preserve sempre a pasta `/upload`:

```bash
rsync -avz --delete --exclude='upload/' -e "ssh -i /home/brenner/.ssh/admm_deploy_ed25519 -o IdentitiesOnly=yes -p 22" dist/ admm@admm.com.br:/home/admm/web/admm.com.br/public_html/
```

## Smoke test

Depois do deploy:

```bash
curl -I https://admm.com.br/
curl -I https://admm.com.br/admin
curl -I https://admm.com.br/galeria
curl -I https://admm.com.br/devocionais
curl -I https://admm.com.br/estudos-biblicos
```

Todas devem responder `200`.

## Endpoints

### Upload

`POST /api/upload.php`

- Requer `Authorization: Bearer <access_token>`.
- Aceita apenas `image/webp`.
- Limite de 3MB.
- Grava em `/upload/<pasta>/<arquivo>.webp`.

### Convite admin

`POST /api/admin-invite.php`

- Requer `Authorization: Bearer <access_token>`.
- Usuário precisa ter `app_metadata.role = admin`.
- Requer `service_role_key` no arquivo privado do servidor.
- Limita a 3 administradores.
- Gera senha aleatória e envia por e-mail.

## Config privada esperada

Arquivo: `/home/admm/web/admm.com.br/private/.env`

```env
SUPABASE_URL=https://SEU-PROJETO.supabase.co
SUPABASE_ANON_KEY=SUA_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=SUA_SERVICE_ROLE_KEY
ADMM_UPLOAD_DIR=/home/admm/web/admm.com.br/public_html/upload
ADMM_SITE_URL=https://admm.com.br
ADMM_MAIL_FROM=contatos@admm.com.br
ADMM_MAIL_FROM_NAME=ADMM
```

## Checklist antes de mexer em produção

- Rodar `npm run build`.
- Confirmar que não há alterações não intencionais.
- Se mexer em SQL, salvar backup/export antes.
- Se mexer em Auth/RLS, confirmar admin atual com `role=admin`.
- Após deploy, testar login e salvar conteúdo simples.

## Pendências operacionais

- Configurar `service_role_key` no servidor.
- Confirmar envio real de e-mail pelo PHP `mail()`.
- Adicionar headers de segurança no `.htaccess`.
- Definir rotina de backup periódico.
