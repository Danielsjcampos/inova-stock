# 📦 Inova-Stock - Sistema de Gestão de Estoque

Sistema completo de gestão de estoque desenvolvido com Next.js 14, TypeScript e Supabase, integrado com tabela `tcc-senai` existente.

## 🚀 Funcionalidades

### ✅ Implementadas
- **Dashboard Interativo**: KPIs, gráficos e alertas em tempo real
- **Gestão de Estoque**: Controle completo de produtos, categorias e movimentações
- **Sistema Financeiro**: Contas a pagar e receber com controle de status
- **Relatórios Avançados**: Curva ABC, giro de estoque, análises financeiras
- **Busca Global**: Busca unificada por produtos, clientes e documentos
- **Sistema de Exportação**: Exportação de dados em CSV e JSON
- **Configurações**: Personalização de tema, webhooks e preferências
- **Performance Otimizada**: Lazy loading, virtualização e monitoramento

### 🔄 Em Desenvolvimento
- **Módulo de Produtos**: CRUD completo com categorias e filtros
- **Gestão de Clientes**: Cadastro e visão 360° do cliente
- **Gestão de Fornecedores**: Controle de fornecedores e compras
- **Faturamento (AR)**: Criação e gestão de faturas
- **Módulo Financeiro (AP)**: Gestão completa de contas a pagar

## 🛠️ Tecnologias

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS, Radix UI
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Validação**: Zod
- **Gráficos**: Recharts
- **Testes**: Jest, React Testing Library
- **Deploy**: Vercel

## 📋 Pré-requisitos

- Node.js 18+ 
- npm ou yarn
- Conta no Supabase

## 🚀 Instalação

1. **Clone o repositório**
```bash
git clone https://github.com/SEU_USUARIO/inova-stock.git
cd inova-stock
```

2. **Instale as dependências**
```bash
npm install
```

3. **Configure as variáveis de ambiente**
```bash
cp .env.example .env.local
```

Edite o arquivo `.env.local` com suas credenciais do Supabase:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. **Configure o banco de dados**
```bash
# Execute o script de configuração do banco
node setup-database.js
```

5. **Execute o projeto**
```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000) no seu navegador.

## 📊 Estrutura do Banco de Dados

O sistema utiliza as seguintes tabelas principais:

- **products**: Produtos e estoque
- **categories**: Categorias de produtos
- **customers**: Clientes
- **suppliers**: Fornecedores
- **invoices**: Faturas (contas a receber)
- **invoice_items**: Itens das faturas
- **bills**: Contas a pagar
- **stock_moves**: Movimentações de estoque

### Views Otimizadas
- **products_view**: Produtos com informações de categoria e estoque
- **invoices_view**: Faturas com dados do cliente
- **bills_view**: Contas com dados do fornecedor
- **stock_moves_view**: Movimentações com dados do produto

## 🎯 Funcionalidades Principais

### Dashboard
- Cards de KPIs (receita, vendas, estoque, clientes)
- Gráfico de vendas dos últimos meses
- Top produtos mais vendidos
- Alertas de estoque baixo
- Atividades recentes do sistema

### Gestão de Estoque
- Controle de entrada e saída
- Ajustes de inventário
- Histórico de movimentações
- Alertas de ruptura
- Relatórios de giro e cobertura

### Sistema Financeiro
- Contas a pagar e receber
- Controle de status (aberto/pago/cancelado)
- Aging list
- Fluxo de caixa projetado
- Análise de inadimplência

### Relatórios
- **Estoque**: Giro, Curva ABC, Rupturas, Cobertura
- **Vendas**: Por período, cliente, produto, margem
- **Financeiro**: Aging list, fluxo de caixa, inadimplência
- **Exportação**: CSV e JSON com filtros personalizados

### Busca Global
- Busca unificada por produtos (SKU, nome)
- Busca por clientes (nome, documento)
- Busca por faturas e contas
- Navegação rápida para resultados

## ⚙️ Configurações

### Geral
- Informações da empresa
- Configurações regionais (moeda, fuso, idioma)
- Numeração automática de documentos
- Alertas de estoque

### Tema
- Modo claro/escuro/sistema
- Cores personalizadas
- Tamanho da fonte
- Modo compacto

### Webhooks
- Configuração de URLs para eventos
- Eventos disponíveis: criação de faturas, pagamentos, estoque baixo
- Teste e monitoramento de webhooks

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Executar produção
npm start

# Linting
npm run lint

# Testes
npm run test

# Configurar banco de dados
node setup-database.js
```

## 📱 Responsividade

O sistema é totalmente responsivo e otimizado para:
- **Desktop**: Experiência completa com todas as funcionalidades
- **Tablet**: Layout adaptado com navegação otimizada
- **Mobile**: Interface simplificada com foco nas ações principais

## 🚀 Performance

### Otimizações Implementadas
- **Lazy Loading**: Componentes carregados sob demanda
- **Virtual Scrolling**: Para listas grandes de dados
- **Debounce**: Em campos de busca e filtros
- **Memoização**: Para cálculos complexos
- **Code Splitting**: Divisão automática do código
- **Image Optimization**: Carregamento otimizado de imagens

### Monitoramento
- Monitor de performance em tempo real
- Métricas de FPS e uso de memória
- Tempo de carregamento de páginas
- Status da conexão de rede

## 🔒 Segurança

- **RLS (Row Level Security)** configurado no Supabase
- **Validação de dados** com Zod em frontend e backend
- **Sanitização** de inputs do usuário
- **Error Boundaries** para captura de erros
- **Logs estruturados** para auditoria

## 📈 Roadmap

### Próximas Funcionalidades
- [ ] Sistema completo de usuários e permissões
- [ ] Integração com APIs de pagamento
- [ ] Módulo de vendas PDV
- [ ] App mobile nativo
- [ ] Integração com e-commerce
- [ ] BI e analytics avançados
- [ ] Automações e workflows

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 📞 Suporte

Para suporte e dúvidas:
- Email: danielsjcampos@gmail.com
- Issues: [GitHub Issues](https://github.com/seu-usuario/sistema-varejo-completo/issues)

## 🙏 Agradecimentos

- [Next.js](https://nextjs.org/) - Framework React
- [Supabase](https://supabase.com/) - Backend as a Service
- [Tailwind CSS](https://tailwindcss.com/) - Framework CSS
- [Radix UI](https://www.radix-ui.com/) - Componentes primitivos
- [Recharts](https://recharts.org/) - Biblioteca de gráficos

---

Desenvolvido com ❤️ por [Daniel Campos](https://github.com/danielsjcampos)