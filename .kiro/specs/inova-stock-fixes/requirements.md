# Requirements Document

## Introduction

Este documento define os requisitos para corrigir problemas específicos do sistema Inova-Stock e integrar com a tabela `tcc-senai` existente. O sistema precisa resolver problemas de redirecionamento após login, erros no módulo de produtos, e implementar integração completa com a estrutura de dados já existente na tabela `tcc-senai`. Além disso, o sistema deve ser personalizado com o nome "Inova-Stock" e incluir a logo fornecida.

## Requirements

### Requirement 1

**User Story:** Como usuário do sistema, eu quero que o login me redirecione corretamente para o dashboard, para que eu possa acessar o sistema sem problemas.

#### Acceptance Criteria

1. WHEN o usuário faz login com credenciais válidas THEN o sistema SHALL redirecionar automaticamente para o dashboard
2. WHEN o redirecionamento ocorre THEN o sistema SHALL manter a sessão ativa
3. WHEN o usuário acessa uma página protegida sem login THEN o sistema SHALL redirecionar para a página de login
4. WHEN o login é bem-sucedido THEN o sistema SHALL exibir mensagem de boas-vindas
5. IF o usuário já está logado THEN o sistema SHALL redirecionar diretamente para o dashboard

### Requirement 2

**User Story:** Como usuário do sistema, eu quero acessar o módulo de produtos sem erros, para que eu possa gerenciar o catálogo de produtos.

#### Acceptance Criteria

1. WHEN o usuário acessa o módulo de produtos THEN o sistema SHALL carregar a página sem erros
2. WHEN a lista de produtos é exibida THEN o sistema SHALL mostrar todos os produtos da tabela `tcc-senai`
3. WHEN o usuário cria um novo produto THEN o sistema SHALL salvar na tabela `tcc-senai`
4. WHEN o usuário edita um produto THEN o sistema SHALL atualizar os dados na tabela `tcc-senai`
5. WHEN erros ocorrem THEN o sistema SHALL exibir mensagens claras e específicas

### Requirement 3

**User Story:** Como usuário do sistema, eu quero que todos os módulos utilizem a tabela `tcc-senai` como fonte de dados de produtos, para que haja consistência em todo o sistema.

#### Acceptance Criteria

1. WHEN qualquer módulo acessa dados de produtos THEN o sistema SHALL consultar a tabela `tcc-senai`
2. WHEN o estoque é atualizado THEN o sistema SHALL modificar os campos `estoque_atual`, `entrada` e `saida` na tabela `tcc-senai`
3. WHEN uma venda é realizada THEN o sistema SHALL reduzir o `estoque_atual` e incrementar `saida`
4. WHEN uma compra é registrada THEN o sistema SHALL aumentar o `estoque_atual` e incrementar `entrada`
5. WHEN o custo é calculado THEN o sistema SHALL usar o campo `Custo_total` da tabela `tcc-senai`

### Requirement 4

**User Story:** Como usuário do sistema, eu quero que o sistema seja identificado como "Inova-Stock" em todas as interfaces, para que reflita a identidade da marca.

#### Acceptance Criteria

1. WHEN o usuário acessa qualquer página THEN o sistema SHALL exibir "Inova-Stock" como nome do sistema
2. WHEN a logo é exibida THEN o sistema SHALL mostrar a logo fornecida pelo usuário
3. WHEN o título da página é definido THEN o sistema SHALL incluir "Inova-Stock" no título
4. WHEN emails são enviados THEN o sistema SHALL usar "Inova-Stock" como remetente
5. WHEN relatórios são gerados THEN o sistema SHALL incluir "Inova-Stock" no cabeçalho

### Requirement 5

**User Story:** Como desenvolvedor, eu quero mapear corretamente os campos da tabela `tcc-senai` para o sistema, para que todos os dados sejam utilizados adequadamente.

#### Acceptance Criteria

1. WHEN o sistema acessa produtos THEN o sistema SHALL mapear `id` para identificador único
2. WHEN informações básicas são exibidas THEN o sistema SHALL usar `sku`, `desc_item`, `categoria`, `marca`, `fornecedor`, `unidade`
3. WHEN valores são calculados THEN o sistema SHALL usar `valor`, `qt_inicial`, `Custo_total`
4. WHEN estoque é gerenciado THEN o sistema SHALL usar `entrada`, `saida`, `estoque_mini`, `estoque_atual`
5. WHEN timestamps são necessários THEN o sistema SHALL usar `created_at`

### Requirement 6

**User Story:** Como usuário do sistema, eu quero que o controle de estoque funcione corretamente com a estrutura existente, para que possa gerenciar o inventário adequadamente.

#### Acceptance Criteria

1. WHEN o estoque mínimo é atingido THEN o sistema SHALL alertar baseado no campo `estoque_mini`
2. WHEN movimentações são registradas THEN o sistema SHALL atualizar `estoque_atual` automaticamente
3. WHEN relatórios de estoque são gerados THEN o sistema SHALL considerar `qt_inicial`, `entrada`, `saida` e `estoque_atual`
4. WHEN o giro de estoque é calculado THEN o sistema SHALL usar as movimentações de `entrada` e `saida`
5. WHEN ajustes são feitos THEN o sistema SHALL permitir correção direta do `estoque_atual`

### Requirement 7

**User Story:** Como usuário do sistema, eu quero que os formulários reflitam a estrutura da tabela `tcc-senai`, para que possa inserir e editar dados corretamente.

#### Acceptance Criteria

1. WHEN o formulário de produto é exibido THEN o sistema SHALL incluir campos para todos os atributos da tabela `tcc-senai`
2. WHEN validações são aplicadas THEN o sistema SHALL validar tipos de dados conforme a estrutura da tabela
3. WHEN dados são salvos THEN o sistema SHALL mapear corretamente os campos do formulário para a tabela
4. WHEN campos obrigatórios são definidos THEN o sistema SHALL exigir `sku`, `desc_item` como mínimo
5. WHEN valores numéricos são inseridos THEN o sistema SHALL validar `valor`, `qt_inicial`, `Custo_total` como números

### Requirement 8

**User Story:** Como usuário do sistema, eu quero que a navegação e interface sejam consistentes com o nome Inova-Stock, para que tenha uma experiência de marca coesa.

#### Acceptance Criteria

1. WHEN o menu é exibido THEN o sistema SHALL mostrar "Inova-Stock" no cabeçalho
2. WHEN páginas são carregadas THEN o sistema SHALL exibir a logo em posição de destaque
3. WHEN breadcrumbs são mostrados THEN o sistema SHALL incluir "Inova-Stock" como página inicial
4. WHEN notificações são exibidas THEN o sistema SHALL usar a identidade visual do Inova-Stock
5. WHEN o sistema é acessado THEN o sistema SHALL manter consistência visual em todas as páginas