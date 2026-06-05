# Relatorio da alteracao da grade de horarios

## Objetivo pedido

Criar uma grade de horarios mais inteligente para a programacao da igreja, sem deixar a agenda estatica.

A ideia era permitir regras como:

- Todo domingo
- 1o domingo do mes
- 2o domingo do mes
- 3o domingo do mes
- 4o domingo do mes
- Ultimo domingo do mes
- O mesmo tipo de regra para outros dias da semana, como sabado, segunda, quarta etc.

No front, a ideia era destacar automaticamente o culto ou atividade mais relevante:

- Se esta acontecendo agora, destacar como `Agora`
- Se ainda vai acontecer hoje, destacar como `Hoje`
- Se nao tem mais nada hoje, destacar o proximo evento como `Proximo`
- Se existir um culto especial no mesmo horario de um culto generico, o especial deveria ter prioridade

Exemplo:

- `Culto de Adoracao` todo domingo as 19h
- `Santa Ceia` no 1o domingo as 19h
- No 1o domingo, o destaque deveria ser `Santa Ceia`, nao o culto generico.

## O que foi alterado no dashboard/admin

Arquivo principal:

`src/pages/Admin.tsx`

Foi alterada a parte de cadastro/edicao de horarios no painel admin.

Antes, o painel usava campos livres de texto para:

- `date_label`
- `time_label`

Ou seja, o usuario digitava manualmente algo como:

- `Todos os Domingos`
- `Todo 1º domingo`
- `19h - 21h`

Foi tentada uma transformacao para deixar isso mais guiado e menos sujeito a erro.

Foram adicionados ao formulario interno de horario estes campos:

- `weekday`
- `week_of_month`
- `start_time`
- `end_time`

No dashboard, a edicao de horario passou a ter seletores:

- Dia da semana
- Quando no mes
- Comeca
- Termina

As opcoes criadas foram:

- Toda semana
- 1a semana do mes
- 2a semana do mes
- 3a semana do mes
- 4a semana do mes
- 5a semana do mes
- Ultima semana do mes

Tambem foram criadas funcoes auxiliares no admin para interpretar e gerar os textos antigos:

- `parseDateRule`
- `parseTimeRule`
- `formatDateRule`
- `formatTimeRule`
- `getScheduleDatePreview`
- `getScheduleTimePreview`

Importante: nenhuma coluna nova foi criada no Supabase.

A tentativa foi usar os campos existentes da tabela `service_schedules`:

- `date_label`
- `time_label`

Esses campos passaram a guardar a regra em formato textual, por exemplo:

- `Todos os Domingos`
- `1o Domingo`
- `4o Domingo`
- `Ultimo Sabado`
- `19h - 21h`

## O que foi alterado no front

Arquivo principal:

`src/components/Events.tsx`

O componente foi inicialmente modificado para criar uma agenda inteligente com destaque grande, mas o layout ficou ruim e foi revertido para os cards antigos.

Estado atual do front:

- Os cards antigos foram preservados.
- Foi adicionada logica para tentar descobrir qual card deve ser destacado.
- O destaque ficou discreto demais e visualmente quase imperceptivel.

Funcoes adicionadas em `Events.tsx`:

- `normalizeText`
- `normalizeTimeValue`
- `timeToMinutes`
- `parseTimeRule`
- `parseDateRule`
- `parseScheduleRule`
- `getWeekOfMonth`
- `isLastWeekdayOfMonth`
- `matchesDate`
- `setMinutesOnDate`
- `isSameDate`
- `getHighlightedOccurrence`

A funcao `getHighlightedOccurrence` tenta:

1. Ler todos os eventos ativos.
2. Interpretar o texto de `event.date`.
3. Interpretar o texto de `event.time`.
4. Procurar ocorrencias nos proximos 7 dias.
5. Ignorar eventos que ja terminaram.
6. Priorizar eventos acontecendo agora.
7. Priorizar eventos especiais no mesmo horario de eventos genericos.
8. Retornar o evento que deve receber o destaque.

O card destacado atualmente recebe:

- `ring-2 ring-orange-300 ring-offset-2 ring-offset-gray-50`
- barra superior um pouco maior
- uma pequena pilula com `Agora`, `Hoje` ou `Proximo`

## Problema atual

O usuario nao aprovou o resultado visual.

O layout de cards deve ser mantido, mas o destaque precisa ser mais claro e elegante.

O que nao deve ser feito:

- Nao transformar a secao em tabela.
- Nao criar um card gigante.
- Nao mudar a identidade visual dos cards.
- Nao criar uma faixa enorme separada.
- Nao baguncar o grid.

O que provavelmente deve ser feito:

- Manter o mesmo card azul.
- Manter o mesmo grid.
- Destacar o card correto com mais presenca, mas sem exagero.
- Talvez mover o card destacado para a primeira posicao.
- Talvez usar uma borda/halo mais visivel.
- Talvez adicionar uma etiqueta pequena no topo do card.
- Talvez ajustar apenas sombra, borda e ordem do card.

## Arquivos relevantes

Admin:

`src/pages/Admin.tsx`

Front:

`src/components/Events.tsx`

Dados e tipos:

`src/lib/siteData.ts`

Hook de dados:

`src/hooks/useSiteContent.ts`

## Estado de validacao

Depois das alteracoes, o comando abaixo foi executado e passou:

```bash
npm run build
```

Tambem foi testado que a rota local respondeu:

```text
http://localhost:8080/ -> 200
```

## Observacao importante

O backend/Supabase nao recebeu migracao nova.

A solucao tentou trabalhar com a tabela existente `service_schedules`, usando os campos `date_label` e `time_label` como fonte das regras.

Se outra IA for continuar, ela deve primeiro decidir se mantem essa abordagem textual ou se cria uma estrutura melhor no banco, por exemplo:

- `weekday`
- `week_of_month`
- `start_time`
- `end_time`
- `priority`

Mas criar colunas novas exige migracao SQL e cuidado com as policies do Supabase.
