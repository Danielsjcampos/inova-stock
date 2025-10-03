# Design Document - Venda Rápida Dashboard

## Overview

O sistema de venda rápida será implementado como um componente modal integrado ao dashboard principal do Inova-Stock. A funcionalidade utilizará a estrutura existente da tabela tcc-senai para produtos e integrará com os sistemas de estoque e financeiro já implementados.

## Architecture

### Component Structure
```
Dashboard
├── QuickSaleButton (Botão Venda Rápida)
├── QuickSaleModal (Modal de Venda Rápida)
│   ├── CustomerSelect (Seleção de Cliente)
│   ├── ProductSelect (Seleção de Produto)
│   ├── QuantityInput (Entrada de Quantidade)
│   ├── PaymentMethodSelect (Forma de Pagamento)
│   └── SaleConfirmation (Confirmação da Venda)
└── SaleSuccessNotification (Notificação de Sucesso)
```

### Data Flow
1. **Abertura do Modal**: Carrega produtos da tabela tcc-senai e lista de clientes
2. **Seleção de Produto**: Busca preço e estoque disponível
3. **Cálculo Automático**: Quantidade × Preço = Total
4. **Validação**: Verifica estoque disponível
5. **Processamento**: Atualiza estoque, cria registro financeiro
6. **Confirmação**: Exibe sucesso e atualiza dashboard

## Components and Interfaces

### QuickSaleModal Component
```typescript
interface QuickSaleData {
  customerId: string;
  customerName: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
}

interface QuickSaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaleComplete: (sale: QuickSaleData) => void;
}
```

### Product Integration
```typescript
interface TccSenaiProduct {
  id: string;
  nome_produto: string;
  preco_venda: string; // Campo texto que será convertido para number
  estoque_atual: string; // Campo texto que será convertido para number
  categoria: string;
}

interface QuickSaleProduct {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
}
```

### Customer Management
```typescript
interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
}
```

### Payment Methods
```typescript
type PaymentMethod = 'dinheiro' | 'cartao_debito' | 'cartao_credito' | 'pix' | 'transferencia';

interface PaymentOption {
  value: PaymentMethod;
  label: string;
  icon?: string;
}
```

## Data Models

### Sale Transaction
```typescript
interface SaleTransaction {
  id: string;
  customerId: string;
  customerName: string;
  items: SaleItem[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  saleDate: Date;
  userId: string;
  status: 'completed' | 'pending' | 'cancelled';
}

interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}
```

### Stock Update
```typescript
interface StockUpdate {
  productId: string;
  previousStock: number;
  quantitySold: number;
  newStock: number;
  updateDate: Date;
  transactionId: string;
}
```

## Error Handling

### Validation Errors
- **Estoque Insuficiente**: Quando quantidade > estoque disponível
- **Produto Inválido**: Quando produto não existe ou está inativo
- **Cliente Obrigatório**: Quando cliente não é selecionado
- **Quantidade Inválida**: Quando quantidade ≤ 0
- **Preço Inválido**: Quando preço não pode ser convertido de string

### System Errors
- **Falha na Atualização de Estoque**: Rollback da transação
- **Erro no Registro Financeiro**: Rollback da transação
- **Timeout de Conexão**: Retry automático com feedback ao usuário
- **Erro de Validação de Dados**: Mensagens específicas por campo

### Error Recovery
```typescript
interface ErrorHandler {
  handleStockError: (error: StockError) => void;
  handlePaymentError: (error: PaymentError) => void;
  handleValidationError: (error: ValidationError) => void;
  rollbackTransaction: (transactionId: string) => Promise<void>;
}
```

## Testing Strategy

### Unit Tests
- **Componente QuickSaleModal**: Renderização, validações, cálculos
- **Funções de Conversão**: Conversão string para number dos campos tcc-senai
- **Validações**: Estoque, quantidade, preço, cliente
- **Cálculos**: Total da venda, atualização de estoque

### Integration Tests
- **Fluxo Completo de Venda**: Do modal até confirmação
- **Integração com tcc-senai**: CRUD de produtos e estoque
- **Integração Financeira**: Criação de registros de venda
- **Atualização de Dashboard**: Refresh de dados após venda

### E2E Tests
- **Cenário de Venda Bem-sucedida**: Fluxo completo
- **Cenário de Estoque Insuficiente**: Validação e feedback
- **Cenário de Erro de Sistema**: Recovery e rollback
- **Responsividade**: Teste em diferentes dispositivos

## Performance Considerations

### Data Loading
- **Lazy Loading**: Produtos carregados apenas quando modal abre
- **Caching**: Cache de produtos e clientes por sessão
- **Debounce**: Busca de produtos com delay para evitar requests excessivos

### Database Optimization
- **Índices**: Índices em campos de busca frequente (nome_produto, categoria)
- **Prepared Statements**: Queries otimizadas para operações frequentes
- **Transaction Batching**: Agrupar updates de estoque e financeiro

### UI Performance
- **Virtual Scrolling**: Para listas grandes de produtos/clientes
- **Memoization**: Componentes React otimizados
- **Loading States**: Feedback visual durante operações

## Security Considerations

### Data Validation
- **Server-side Validation**: Todas as validações duplicadas no backend
- **SQL Injection Prevention**: Uso de prepared statements
- **XSS Prevention**: Sanitização de inputs de cliente

### Authorization
- **Role-based Access**: Verificar permissões para vendas
- **Session Validation**: Validar sessão ativa do usuário
- **Audit Trail**: Log de todas as operações de venda

### Data Integrity
- **Atomic Transactions**: Garantir consistência entre estoque e financeiro
- **Concurrent Access**: Locks para evitar overselling
- **Backup Points**: Snapshots antes de operações críticas