# Roadmap ADMM

Atualizado em: 05/06/2026

## Visão geral

O site ADMM está publicado e opera com conteúdo dinâmico via Supabase. O front é um build estático em React/Vite e o painel administrativo usa Supabase Auth, Supabase REST e endpoints PHP no servidor para tarefas que não devem ficar expostas no front.

## Pronto

- Site público com capa, programação, galeria, devocional, pedido de oração e rodapé.
- Painel administrativo em `/admin`.
- Login via Supabase Auth.
- Recuperação de senha com tela própria no login.
- Sessão com refresh de token e logout por inatividade após 20 minutos.
- Aba `Conta` para trocar e-mail/senha do admin logado.
- Cadastro de novo e-mail administrativo por convite, com senha aleatória gerada no servidor.
- Limite planejado de 3 administradores no endpoint de convite.
- Edição de textos principais do site.
- Upload de imagens com compactação WebP no navegador e gravação física em `/upload`.
- Capas editáveis para home, galeria e devocionais.
- Grade de horários com recorrência por dia da semana e semana do mês.
- Destaque automático do evento mais relevante na home.
- Deduplicação defensiva de horários, devocionais e fotos no front/painel.
- Galeria com limite de 20 fotos e até 2 fotos em destaque.
- Página `/galeria` para visualizar fotos cadastradas.
- Devocionais com criação, edição e exclusão no painel.
- Página `/devocionais` como leitor, com menu dos últimos 5 textos.
- Área de Estudos Bíblicos com listagem, filtro por categoria, busca, cards padronizados e leitura individual.
- Cards de estudos com layout visual alinhado ao site, sem resumo excessivo no card.
- Página individual de estudo com capa padronizada, breadcrumb, metadados, conteúdo longo, estudos relacionados em lateral sticky e rolagem interna sem barra visível.
- Botões de compartilhamento no fim do artigo: WhatsApp, Facebook e copiar link.
- SEO client-side por página via `SEO.tsx`.
- SEO server-side para `/estudos-biblicos/:slug` em produção, com PHP consultando Supabase e injetando Open Graph/Twitter tags específicas do artigo antes do React carregar.
- SQL de seed extra para testar artigos longos: `supabase/seed-extra-bible-studies.sql`.
- Pedidos de oração recebidos e gerenciados no painel.
- RLS reforçado com `public.is_admin()` em vez de liberar todo usuário autenticado.

## Segurança

### Aplicado ou preparado

- `supabase/security-hardening.sql` criado para corrigir alertas do Supabase Linter.
- `public.set_updated_at()` corrigida com `set search_path = ''`.
- Função `public.is_admin()` criada para validar `app_metadata.role = admin`.
- Policies administrativas trocadas para `public.is_admin()`.
- Policy pública ampla do bucket `admm-uploads` removida no SQL de hardening.
- Endpoint `/api/admin-invite.php` exige sessão válida e `app_metadata.role = admin`.
- Novos admins criados pelo endpoint recebem `app_metadata.role = admin`.

### Ainda precisa confirmar

- Confirmar no Supabase Linter se os alertas sumiram.
- Ativar `Leaked Password Protection` em `Authentication > Password Security`.
- Adicionar `service_role_key` ao arquivo privado do servidor para o convite admin funcionar de ponta a ponta.
- Testar envio real de e-mail do servidor para convite administrativo.

## Pendências importantes

1. Configurar `service_role_key` no servidor.
2. Testar cadastro de novo admin real: criar e-mail, receber convite, entrar e trocar senha.
3. Adicionar rate limit ou captcha leve no pedido de oração.
4. Adicionar headers de segurança no `.htaccess`.
5. Criar confirmação visual melhor para exclusões no painel, substituindo `window.confirm`.
6. Criar fallback/reset dos dados principais para recuperar conteúdo inicial em caso de erro grave no painel.
7. Revisar fluxo de e-mail: idealmente trocar senha provisória por link seguro de definição de senha.
8. Refinar mobile do painel administrativo, especialmente seções com listas longas e formulários extensos.
9. Melhorar experiência editorial dos Estudos Bíblicos no painel, com ajuda contextual e prévia mais clara do artigo.

## Operação atual

- Produção: `https://admm.com.br`
- Painel: `https://admm.com.br/admin`
- Raiz web no servidor: `/home/admm/web/admm.com.br/public_html`
- Config privada do servidor: `/home/admm/web/admm.com.br/private/.env`
- Upload público: `/home/admm/web/admm.com.br/public_html/upload`
- Deploy preserva `/upload`.

## SQLs úteis

- `supabase/schema.sql`: schema completo para setup novo.
- `supabase/bible-studies.sql`: criação da área de Estudos Bíblicos para banco existente.
- `supabase/seed-extra-bible-studies.sql`: dois estudos longos para teste de leitura, compartilhamento e sticky lateral.
- `supabase/fix-bible-study-logo-covers.sql`: remove uso de `/logo.png` como capa de estudos para acionar fallback visual correto.
- `supabase/security-hardening.sql`: correções de segurança/RLS.
- `supabase/fix-seed-duplicates.sql`: limpeza geral de duplicados em horários, devocionais e fotos.
- `supabase/fix-gallery-duplicates.sql`: limpeza antiga focada apenas em fotos.

## Critérios de aceite para publicar novas mudanças

- `npm run build` precisa passar.
- `/`, `/admin`, `/galeria` e `/devocionais` precisam responder 200.
- `/estudos-biblicos` e pelo menos uma URL `/estudos-biblicos/:slug` precisam responder 200.
- Em produção, uma URL de estudo precisa entregar `og:title`, `og:description` e `og:image` específicos no HTML inicial.
- Deploy deve preservar `/upload`.
- Mudanças em Supabase devem ser testadas com o admin atual antes de encerrar.
- Se mexer em Auth/RLS, confirmar que o admin com `app_metadata.role = admin` consegue salvar conteúdo.

## Próximo ciclo recomendado

1. Criar fallback/reset dos dados principais.
2. Melhorar UX mobile do painel.
3. Refinar painel de Estudos Bíblicos com prévia, ajuda contextual e validações editoriais.
4. Revisar e-mail de convite admin com uma solução mais robusta que `mail()` simples.

Motivo da prioridade: o fallback/reset reduz risco operacional antes de entregar mais poder de edição ao cliente no painel.
