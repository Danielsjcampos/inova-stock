# Requirements Document

## Introduction

Este documento define os requisitos para um sistema de varejo completo focado em gestão de estoque, com módulos integrados de cadastros, financeiro (AP/AR), faturamento e relatórios. O sistema será desenvolvido com Next.js (App Router), Tailwind CSS (tema escuro), gráficos com Recharts/ApexCharts e Supabase como backend. O fluxo operacional deve ser completo: Compra → Entrada de estoque → Venda/Fatura → Saída de estoque → Financeiro.

## Requirements

### Requirement 1

**User Story:** Como usuário do sistema, eu quero visualizar um dashboard com KPIs e alertas, para que eu possa monitorar rapidamente a situação do negócio.

#### Acceptance Criteria

1. WHEN o usuário acessa o dashboard THEN o sistema SHALL exibir cards com KPIs de receita do dia/mês, vendas do mês, itens em estoque e pedidos abertos
2. WHEN o dashboard carrega THEN o sistema SHALL exibir gráficos de vendas dos últimos 30 dias, top categorias/produtos e status financeiro
3. WHEN existem produtos com estoque <= min_stock THEN o sistema SHALL exibir alertas de ruptura
4. WHEN existem títulos vencendo hoje/semana THEN o sistema SHALL exibir alertas financeiros
5. WHEN o usuário utiliza a busca global THEN o sistema SHALL permitir busca por SKU, cliente ou fatura

### Requirement 2

**User Story:** Como gestor de produtos, eu quero gerenciar o cadastro de produtos com controle de estoque, para que eu possa manter informações atualizadas e monitorar níveis críticos.

#### Acceptance Criteria

1. WHEN o usuário cria um produto THEN o sistema SHALL exigir SKU único, nome, categoria, marca, unidade, preço, custo médio, estoque e estoque mínimo
2. WHEN o usuário visualiza a lista de produtos THEN o sistema SHALL destacar produtos com estoque crítico (stock <= min_stock)
3. WHEN o usuário acessa um produto THEN o sistema SHALL permitir ajuste de estoque e visualização do histórico de movimentações
4. WHEN o usuário filtra produtos THEN o sistema SHALL permitir filtros por categoria, marca e estoque crítico com ordenação
5. IF um produto tem imagem THEN o sistema SHALL exibir a imagem no cadastro

### Requirement 3

**User Story:** Como vendedor, eu quero gerenciar clientes e fornecedores, para que eu possa manter relacionamentos comerciais organizados.

#### Acceptance Criteria

1. WHEN o usuário cadastra um cliente THEN o sistema SHALL armazenar nome, documento (CPF/CNPJ), email, telefone, endereço e limite de crédito
2. WHEN o usuário acessa um cliente THEN o sistema SHALL exibir visão 360 com últimas compras, saldo em aberto e ticket médio
3. WHEN o usuário cadastra um fornecedor THEN o sistema SHALL armazenar dados similares aos clientes
4. WHEN o usuário acessa um fornecedor THEN o sistema SHALL exibir últimas compras e títulos a pagar

### Requirement 4

**User Story:** Como operador de estoque, eu quero controlar movimentações de entrada, saída e ajustes, para que eu possa manter o estoque preciso e atualizado.

#### Acceptance Criteria

1. WHEN uma entrada de estoque é registrada THEN o sistema SHALL aumentar o estoque e atualizar o custo médio
2. WHEN uma saída de estoque é registrada THEN o sistema SHALL reduzir o estoque
3. WHEN um ajuste de estoque é feito THEN o sistema SHALL fixar o saldo conforme inventário
4. WHEN o usuário consulta histórico THEN o sistema SHALL exibir movimentações por produto em tabela e gráfico
5. IF o usuário faz inventário cíclico THEN o sistema SHALL permitir seleção de famílias para contagem

### Requirement 5

**User Story:** Como vendedor, eu quero criar faturas e controlar recebimentos, para que eu possa gerenciar o contas a receber.

#### Acceptance Criteria

1. WHEN o usuário cria uma fatura THEN o sistema SHALL registrar cliente, data de emissão/vencimento e status
2. WHEN itens são adicionados à fatura THEN o sistema SHALL calcular totais e gerar saída de estoque automaticamente
3. WHEN um recebimento é registrado THEN o sistema SHALL permitir baixa total ou parcial
4. WHEN o pagamento é confirmado THEN o sistema SHALL alterar status de "open" para "paid"
5. WHEN a fatura é salva THEN o sistema SHALL atualizar automaticamente o estoque dos produtos

### Requirement 6

**User Story:** Como comprador, eu quero registrar compras e controlar pagamentos, para que eu possa gerenciar o contas a pagar.

#### Acceptance Criteria

1. WHEN o usuário registra uma compra THEN o sistema SHALL criar conta a pagar com fornecedor, datas e status
2. WHEN itens são adicionados à compra THEN o sistema SHALL gerar entrada de estoque e atualizar custo médio
3. WHEN um pagamento é registrado THEN o sistema SHALL permitir baixa total ou parcial
4. WHEN o pagamento é confirmado THEN o sistema SHALL alterar status de "open" para "paid"
5. WHEN a compra é salva THEN o sistema SHALL atualizar automaticamente estoque e custo médio dos produtos

### Requirement 7

**User Story:** Como gestor, eu quero acessar relatórios detalhados, para que eu possa tomar decisões baseadas em dados.

#### Acceptance Criteria

1. WHEN o usuário acessa relatórios de estoque THEN o sistema SHALL exibir giro, curva ABC, rupturas e cobertura em dias
2. WHEN o usuário acessa relatórios de vendas THEN o sistema SHALL mostrar dados por período, cliente, produto/categoria, ticket médio e margem
3. WHEN o usuário acessa relatórios financeiros THEN o sistema SHALL exibir aging list (AP/AR), fluxo de caixa previsto e inadimplência
4. WHEN o usuário exporta relatórios THEN o sistema SHALL permitir exportação em CSV/Excel
5. IF webhooks estão configurados THEN o sistema SHALL disparar eventos para relatórios

### Requirement 8

**User Story:** Como administrador, eu quero configurar parâmetros do sistema, para que eu possa personalizar o funcionamento conforme necessário.

#### Acceptance Criteria

1. WHEN o usuário acessa configurações THEN o sistema SHALL permitir definir moeda, fuso horário e numeração
2. WHEN webhooks são configurados THEN o sistema SHALL permitir URLs para eventos como fatura_criada, pagamento_recebido, estoque_abaixo_minimo
3. WHEN o usuário altera preferências THEN o sistema SHALL manter tema escuro como padrão
4. IF o sistema evolui THEN o sistema SHALL suportar usuários e papéis (Admin, Vendas, Estoque, Financeiro)
5. WHEN configurações são salvas THEN o sistema SHALL aplicar mudanças imediatamente

### Requirement 9

**User Story:** Como usuário do sistema, eu quero uma interface responsiva e intuitiva, para que eu possa trabalhar eficientemente.

#### Acceptance Criteria

1. WHEN o usuário acessa qualquer tela THEN o sistema SHALL usar tema escuro com gradientes sutis, bordas finas e cantos arredondados
2. WHEN o usuário navega THEN o sistema SHALL exibir sidebar com ícones e topbar com busca global
3. WHEN o usuário visualiza listas THEN o sistema SHALL usar tabelas responsivas com filtros, ordenação e paginação
4. WHEN o usuário preenche formulários THEN o sistema SHALL mostrar etapas claras com validação em tempo real
5. WHEN ações são executadas THEN o sistema SHALL exibir feedbacks via toasts e rótulos de status

### Requirement 10

**User Story:** Como usuário do sistema, eu quero performance adequada e segurança, para que eu possa trabalhar com confiança e agilidade.

#### Acceptance Criteria

1. WHEN o usuário acessa listas THEN o sistema SHALL usar paginação server-side para grandes volumes
2. WHEN gráficos são carregados THEN o sistema SHALL carregar em menos de 1 segundo com dados de 30 dias
3. WHEN o usuário realiza uma venda simples THEN o sistema SHALL permitir conclusão em no máximo 3 cliques
4. WHEN erros ocorrem THEN o sistema SHALL exibir mensagens claras e logs apenas em desenvolvimento
5. IF segurança é implementada THEN o sistema SHALL usar RLS + JWT com controle por papéis