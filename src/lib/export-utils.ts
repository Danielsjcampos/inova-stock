// Utility functions for data export

export interface ExportColumn {
  key: string;
  label: string;
  type?: 'string' | 'number' | 'date' | 'currency' | 'boolean';
  format?: (value: any) => string;
}

export interface ExportOptions {
  filename: string;
  columns: ExportColumn[];
  data: any[];
  format: 'csv' | 'json' | 'xlsx';
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value || 0);
}

export function formatDate(value: string | Date): string {
  if (!value) return '';
  const date = typeof value === 'string' ? new Date(value) : value;
  return date.toLocaleDateString('pt-BR');
}

export function formatBoolean(value: boolean): string {
  return value ? 'Sim' : 'Não';
}

export function exportToCSV(options: ExportOptions): string {
  const { columns, data } = options;
  
  if (data.length === 0) {
    return '';
  }

  // BOM para UTF-8 (para Excel reconhecer acentos)
  const BOM = '\uFEFF';
  
  // Cabeçalhos
  const headers = columns.map(col => col.label);
  
  // Linhas de dados
  const rows = data.map(row => 
    columns.map(col => {
      let value = row[col.key];
      
      // Aplicar formatação personalizada
      if (col.format) {
        value = col.format(value);
      } else {
        // Formatação padrão baseada no tipo
        switch (col.type) {
          case 'currency':
            value = formatCurrency(value);
            break;
          case 'date':
            value = formatDate(value);
            break;
          case 'boolean':
            value = formatBoolean(value);
            break;
          case 'number':
            value = value?.toString() || '0';
            break;
          default:
            value = value?.toString() || '';
        }
      }
      
      // Escapar aspas e vírgulas
      const stringValue = String(value);
      if (stringValue.includes(',') || stringValue.includes('\"') || stringValue.includes('\n')) {
        return `\"${stringValue.replace(/\"/g, '\"\"')}\"`;
      }
      return stringValue;
    }).join(',')
  );

  return BOM + [headers.join(','), ...rows].join('\n');
}

export function exportToJSON(options: ExportOptions): string {
  const { columns, data } = options;
  
  const formattedData = data.map(row => {
    const formattedRow: any = {};
    
    columns.forEach(col => {
      let value = row[col.key];
      
      // Aplicar formatação se necessário
      if (col.format) {
        formattedRow[col.label] = col.format(value);
      } else {
        formattedRow[col.label] = value;
      }
    });
    
    return formattedRow;
  });

  return JSON.stringify(formattedData, null, 2);
}

// Definições de colunas para diferentes tipos de dados
export const PRODUCT_COLUMNS: ExportColumn[] = [
  { key: 'sku', label: 'SKU', type: 'string' },
  { key: 'name', label: 'Nome', type: 'string' },
  { key: 'description', label: 'Descrição', type: 'string' },
  { key: 'category_name', label: 'Categoria', type: 'string' },
  { key: 'price', label: 'Preço', type: 'currency' },
  { key: 'cost', label: 'Custo', type: 'currency' },
  { key: 'stock', label: 'Estoque', type: 'number' },
  { key: 'min_stock', label: 'Estoque Mínimo', type: 'number' },
  { key: 'is_active', label: 'Ativo', type: 'boolean' },
  { key: 'is_low_stock', label: 'Estoque Baixo', type: 'boolean' },
  { key: 'created_at', label: 'Criado em', type: 'date' },
];

export const CUSTOMER_COLUMNS: ExportColumn[] = [
  { key: 'name', label: 'Nome', type: 'string' },
  { key: 'document', label: 'Documento', type: 'string' },
  { key: 'email', label: 'Email', type: 'string' },
  { key: 'phone', label: 'Telefone', type: 'string' },
  { key: 'address', label: 'Endereço', type: 'string' },
  { key: 'city', label: 'Cidade', type: 'string' },
  { key: 'state', label: 'Estado', type: 'string' },
  { key: 'zip_code', label: 'CEP', type: 'string' },
  { key: 'is_active', label: 'Ativo', type: 'boolean' },
  { key: 'created_at', label: 'Criado em', type: 'date' },
];

export const SUPPLIER_COLUMNS: ExportColumn[] = [
  { key: 'name', label: 'Nome', type: 'string' },
  { key: 'document', label: 'Documento', type: 'string' },
  { key: 'email', label: 'Email', type: 'string' },
  { key: 'phone', label: 'Telefone', type: 'string' },
  { key: 'address', label: 'Endereço', type: 'string' },
  { key: 'city', label: 'Cidade', type: 'string' },
  { key: 'state', label: 'Estado', type: 'string' },
  { key: 'zip_code', label: 'CEP', type: 'string' },
  { key: 'is_active', label: 'Ativo', type: 'boolean' },
  { key: 'created_at', label: 'Criado em', type: 'date' },
];

export const INVOICE_COLUMNS: ExportColumn[] = [
  { key: 'number', label: 'Número', type: 'string' },
  { key: 'customer_name', label: 'Cliente', type: 'string' },
  { key: 'issue_date', label: 'Data de Emissão', type: 'date' },
  { key: 'due_date', label: 'Data de Vencimento', type: 'date' },
  { key: 'total_amount', label: 'Valor Total', type: 'currency' },
  { key: 'paid_amount', label: 'Valor Pago', type: 'currency' },
  { 
    key: 'status', 
    label: 'Status', 
    type: 'string',
    format: (value) => {
      switch (value) {
        case 'open': return 'Em Aberto';
        case 'paid': return 'Pago';
        case 'canceled': return 'Cancelado';
        default: return value;
      }
    }
  },
  { key: 'notes', label: 'Observações', type: 'string' },
  { key: 'created_at', label: 'Criado em', type: 'date' },
];

export const BILL_COLUMNS: ExportColumn[] = [
  { key: 'number', label: 'Número', type: 'string' },
  { key: 'supplier_name', label: 'Fornecedor', type: 'string' },
  { key: 'issue_date', label: 'Data de Emissão', type: 'date' },
  { key: 'due_date', label: 'Data de Vencimento', type: 'date' },
  { key: 'total_amount', label: 'Valor Total', type: 'currency' },
  { key: 'paid_amount', label: 'Valor Pago', type: 'currency' },
  { 
    key: 'status', 
    label: 'Status', 
    type: 'string',
    format: (value) => {
      switch (value) {
        case 'open': return 'Em Aberto';
        case 'paid': return 'Pago';
        case 'canceled': return 'Cancelado';
        default: return value;
      }
    }
  },
  { key: 'notes', label: 'Observações', type: 'string' },
  { key: 'created_at', label: 'Criado em', type: 'date' },
];

export const STOCK_MOVE_COLUMNS: ExportColumn[] = [
  { key: 'product_name', label: 'Produto', type: 'string' },
  { 
    key: 'kind', 
    label: 'Tipo', 
    type: 'string',
    format: (value) => {
      switch (value) {
        case 'in': return 'Entrada';
        case 'out': return 'Saída';
        case 'adjust': return 'Ajuste';
        default: return value;
      }
    }
  },
  { key: 'quantity', label: 'Quantidade', type: 'number' },
  { key: 'unit_cost', label: 'Custo Unitário', type: 'currency' },
  { key: 'reference', label: 'Referência', type: 'string' },
  { key: 'reason', label: 'Motivo', type: 'string' },
  { key: 'created_at', label: 'Data', type: 'date' },
];

// Função para obter colunas baseado no tipo
export function getColumnsForType(type: string): ExportColumn[] {
  switch (type) {
    case 'products':
      return PRODUCT_COLUMNS;
    case 'customers':
      return CUSTOMER_COLUMNS;
    case 'suppliers':
      return SUPPLIER_COLUMNS;
    case 'invoices':
      return INVOICE_COLUMNS;
    case 'bills':
      return BILL_COLUMNS;
    case 'stock-moves':
      return STOCK_MOVE_COLUMNS;
    default:
      return [];
  }
}

// Função para obter nome do arquivo baseado no tipo
export function getFilenameForType(type: string): string {
  const date = new Date().toISOString().split('T')[0];
  
  switch (type) {
    case 'products':
      return `produtos-${date}`;
    case 'customers':
      return `clientes-${date}`;
    case 'suppliers':
      return `fornecedores-${date}`;
    case 'invoices':
      return `faturas-${date}`;
    case 'bills':
      return `contas-a-pagar-${date}`;
    case 'stock-moves':
      return `movimentacoes-estoque-${date}`;
    default:
      return `export-${date}`;
  }
}