// Constantes do sistema
export const APP_NAME = "Inova-Stock";
export const APP_VERSION = "1.0.0";

// Status de documentos
export const DOCUMENT_STATUS = {
  OPEN: 'open',
  PAID: 'paid',
  CANCELED: 'canceled'
} as const;

// Tipos de movimentação de estoque
export const STOCK_MOVE_TYPES = {
  IN: 'in',
  OUT: 'out',
  ADJUST: 'adjust'
} as const;

// Unidades de medida padrão
export const DEFAULT_UNITS = [
  'UN', 'KG', 'G', 'L', 'ML', 'M', 'CM', 'M²', 'M³'
];

// Configurações de paginação
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 25, 50, 100]
};