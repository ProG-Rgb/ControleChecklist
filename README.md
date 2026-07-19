# ControleChecklist

Aplicação de checklist agrícola com armazenamento local e sincronização opcional com Supabase.

## Configuração do Supabase

1. Crie um projeto no Supabase.
2. Defina as variáveis de ambiente abaixo em um arquivo .env na raiz do projeto:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SEU_ANON_KEY
```

3. Crie as tabelas abaixo com as colunas indicadas:

- fleets: id text primary key, fleetNumber text, type text, serviceFront text, status text, createdAt text
- categories: id text primary key, name text, active boolean
- checklist_items: id text primary key, categoryId text, name text, active boolean
- checklists: id text primary key, date text, time text, shift text, fleetId text, fleetNumber text, fleetType text, serviceFront text, items jsonb, createdAt text
- non_conformities: id text primary key, checklistId text, date text, time text, shift text, serviceFront text, fleetId text, fleetNumber text, fleetType text, category text, item text, defect text, observation text, priority text, gatecOs text, status text, createdAt text
- whatsapp_reports: id text primary key, checklistId text, text text, createdAt text

Se as variáveis do Supabase não estiverem configuradas, a aplicação continua funcionando apenas com armazenamento local no navegador.