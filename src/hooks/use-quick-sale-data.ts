'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { QuickSaleService } from '@/lib/services/quick-sale-service';
import { QuickSaleProduct, Customer } from '@/types/quick-sale';
import { ErrorHandler } from '@/lib/errors/quick-sale-errors';

interface UseQuickSaleDataOptions {
  enableCache?: boolean;
  cacheTimeout?: number; // em milissegundos
  enableSearch?: boolean;
  searchDebounceMs?: number;
}

interface UseQuickSaleDataReturn {
  products: QuickSaleProduct[];
  customers: Customer[];
  isLoadingProducts: boolean;
  isLoadingCustomers: boolean;
  error: string | null;
  searchProducts: (query: string) => QuickSaleProduct[];
  searchCustomers: (query: string) => Customer[];
  refreshProducts: () => Promise<void>;
  refreshCustomers: () => Promise<void>;
  getProductById: (id: string) => QuickSaleProduct | undefined;
  getCustomerById: (id: string) => Customer | undefined;
}

// Cache global para dados compartilhados entre instâncias
const globalCache = {
  products: null as QuickSaleProduct[] | null,
  customers: null as Customer[] | null,
  productsTimestamp: 0,
  customersTimestamp: 0
};

export function useQuickSaleData(options: UseQuickSaleDataOptions = {}): UseQuickSaleDataReturn {
  const {
    enableCache = true,
    cacheTimeout = 5 * 60 * 1000, // 5 minutos
    enableSearch = true,
    searchDebounceMs = 300
  } = options;

  const [products, setProducts] = useState<QuickSaleProduct[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Verificar se cache é válido
  const isCacheValid = useCallback((timestamp: number) => {
    return enableCache && (Date.now() - timestamp) < cacheTimeout;
  }, [enableCache, cacheTimeout]);

  // Carregar produtos com cache
  const loadProducts = useCallback(async () => {
    if (isCacheValid(globalCache.productsTimestamp) && globalCache.products) {
      setProducts(globalCache.products);
      return;
    }

    setIsLoadingProducts(true);
    setError(null);

    try {
      const data = await QuickSaleService.getProducts();
      
      // Ordenar produtos por nome para melhor UX
      const sortedProducts = data.sort((a, b) => a.name.localeCompare(b.name));
      
      setProducts(sortedProducts);
      
      // Atualizar cache global
      if (enableCache) {
        globalCache.products = sortedProducts;
        globalCache.productsTimestamp = Date.now();
      }
    } catch (err) {
      const errorMessage = ErrorHandler.formatErrorForUser(err);
      setError(errorMessage);
      console.error('Erro ao carregar produtos:', err);
    } finally {
      setIsLoadingProducts(false);
    }
  }, [isCacheValid, enableCache]);

  // Carregar clientes com cache
  const loadCustomers = useCallback(async () => {
    if (isCacheValid(globalCache.customersTimestamp) && globalCache.customers) {
      setCustomers(globalCache.customers);
      return;
    }

    setIsLoadingCustomers(true);
    setError(null);

    try {
      const data = await QuickSaleService.getCustomers();
      
      // Ordenar clientes por nome
      const sortedCustomers = data.sort((a, b) => a.name.localeCompare(b.name));
      
      setCustomers(sortedCustomers);
      
      // Atualizar cache global
      if (enableCache) {
        globalCache.customers = sortedCustomers;
        globalCache.customersTimestamp = Date.now();
      }
    } catch (err) {
      const errorMessage = ErrorHandler.formatErrorForUser(err);
      setError(errorMessage);
      console.error('Erro ao carregar clientes:', err);
    } finally {
      setIsLoadingCustomers(false);
    }
  }, [isCacheValid, enableCache]);

  // Carregar dados iniciais
  useEffect(() => {
    loadProducts();
    loadCustomers();
  }, [loadProducts, loadCustomers]);

  // Busca otimizada de produtos com memoização
  const searchProducts = useCallback((query: string): QuickSaleProduct[] => {
    if (!enableSearch || !query.trim()) return products;

    const searchTerm = query.toLowerCase().trim();
    
    return products.filter(product => 
      product.name.toLowerCase().includes(searchTerm) ||
      product.category.toLowerCase().includes(searchTerm) ||
      product.id.toLowerCase().includes(searchTerm)
    );
  }, [products, enableSearch]);

  // Busca otimizada de clientes com memoização
  const searchCustomers = useCallback((query: string): Customer[] => {
    if (!enableSearch || !query.trim()) return customers;

    const searchTerm = query.toLowerCase().trim();
    
    return customers.filter(customer => 
      customer.name.toLowerCase().includes(searchTerm) ||
      customer.email?.toLowerCase().includes(searchTerm) ||
      customer.phone?.includes(searchTerm) ||
      customer.id.toLowerCase().includes(searchTerm)
    );
  }, [customers, enableSearch]);

  // Busca rápida por ID com memoização
  const productsById = useMemo(() => {
    return products.reduce((acc, product) => {
      acc[product.id] = product;
      return acc;
    }, {} as Record<string, QuickSaleProduct>);
  }, [products]);

  const customersById = useMemo(() => {
    return customers.reduce((acc, customer) => {
      acc[customer.id] = customer;
      return acc;
    }, {} as Record<string, Customer>);
  }, [customers]);

  const getProductById = useCallback((id: string) => {
    return productsById[id];
  }, [productsById]);

  const getCustomerById = useCallback((id: string) => {
    return customersById[id];
  }, [customersById]);

  // Refresh forçado (ignora cache)
  const refreshProducts = useCallback(async () => {
    globalCache.products = null;
    globalCache.productsTimestamp = 0;
    await loadProducts();
  }, [loadProducts]);

  const refreshCustomers = useCallback(async () => {
    globalCache.customers = null;
    globalCache.customersTimestamp = 0;
    await loadCustomers();
  }, [loadCustomers]);

  return {
    products,
    customers,
    isLoadingProducts,
    isLoadingCustomers,
    error,
    searchProducts,
    searchCustomers,
    refreshProducts,
    refreshCustomers,
    getProductById,
    getCustomerById
  };
}

// Hook especializado para busca com debounce
export function useQuickSaleSearch(initialQuery: string = '') {
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  
  const { products, customers, searchProducts, searchCustomers } = useQuickSaleData({
    enableSearch: true,
    searchDebounceMs: 300
  });

  // Debounce da query de busca
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const filteredProducts = useMemo(() => {
    return searchProducts(debouncedQuery);
  }, [searchProducts, debouncedQuery]);

  const filteredCustomers = useMemo(() => {
    return searchCustomers(debouncedQuery);
  }, [searchCustomers, debouncedQuery]);

  return {
    query,
    setQuery,
    filteredProducts,
    filteredCustomers,
    isSearching: query !== debouncedQuery
  };
}

// Hook para estatísticas de produtos (para otimizar renderização)
export function useProductStats(products: QuickSaleProduct[]) {
  return useMemo(() => {
    const totalProducts = products.length;
    const inStock = products.filter(p => p.stock > 0).length;
    const lowStock = products.filter(p => p.stock > 0 && p.stock <= 5).length;
    const outOfStock = products.filter(p => p.stock === 0).length;
    
    const categories = products.reduce((acc, product) => {
      acc[product.category] = (acc[product.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const avgPrice = products.length > 0 
      ? products.reduce((sum, p) => sum + p.price, 0) / products.length 
      : 0;

    return {
      totalProducts,
      inStock,
      lowStock,
      outOfStock,
      categories,
      avgPrice
    };
  }, [products]);
}