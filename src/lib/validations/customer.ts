import { z } from 'zod';

const addressSchema = z.object({
  street: z.string().max(255, 'Logradouro muito longo').optional(),
  number: z.string().max(20, 'Número muito longo').optional(),
  complement: z.string().max(100, 'Complemento muito longo').optional(),
  neighborhood: z.string().max(100, 'Bairro muito longo').optional(),
  city: z.string().max(100, 'Cidade muito longa').optional(),
  state: z.string().max(2, 'Estado deve ter 2 caracteres').optional(),
  zipcode: z.string()
    .regex(/^\d{5}-?\d{3}$/, 'CEP inválido (formato: 12345-678)')
    .optional()
}).optional();

export const customerSchema = z.object({
  name: z.string()
    .min(1, 'Nome é obrigatório')
    .max(255, 'Nome deve ter no máximo 255 caracteres'),
  
  document: z.string()
    .regex(/^\d{11}$|^\d{14}$/, 'Documento deve ter 11 (CPF) ou 14 (CNPJ) dígitos')
    .optional(),
  
  email: z.string()
    .email('Email inválido')
    .max(255, 'Email muito longo')
    .optional(),
  
  phone: z.string()
    .regex(/^\(\d{2}\)\s\d{4,5}-\d{4}$/, 'Telefone inválido (formato: (11) 99999-9999)')
    .optional(),
  
  address: addressSchema,
  
  credit_limit: z.number()
    .min(0, 'Limite de crédito deve ser positivo')
    .max(999999.99, 'Limite de crédito muito alto')
    .default(0)
});

export type CustomerFormData = z.infer<typeof customerSchema>;