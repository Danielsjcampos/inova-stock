import { supabase } from '@/lib/supabase/client';

export interface ProductAnalysis {
  id: number;
  name: string;
  sku: string;
  category: string;
  sales: number;
  revenue: number;
  stock: number;
  classification: 'A' | 'B' | 'C';
  percentage: number;
  cumulativePercentage: number;
}

export interface CurvaAbcSummary {
  classA: {
    count: number;
    revenue: number;
    percentage: number;
  };
  classB: {
    count: number;
    revenue: number;
    percentage: number;
  };
  classC: {
    count: number;
    revenue: number;
    percentage: number;
  };
  totalRevenue: number;
}

export async function getDashboardData() {
  try {
    // Buscar produtos da tabela tcc-senai
    const { data: products, error } = await supabase
      .from('tcc-senai')
      .select('*')
      .order('saida', { ascending: false });

    if (error) {
      console.error('Erro ao buscar produtos:', error);
      return null;
    }

    if (!products || products.length === 0) {
      return {
        products: [],
        curvaAbc: {
          classA: { count: 0, revenue: 0, percentage: 0 },
          classB: { count: 0, revenue: 0, percentage: 0 },
          classC: { count: 0, revenue: 0, percentage: 0 },
          totalRevenue: 0
        }
      };
    }

    // Processar dados para análise
    const processedProducts: ProductAnalysis[] = products.map(product => {
      const sales = parseInt(product.saida || '0');
      const price = parseFloat(product.preco_venda || '0');
      const revenue = sales * price;
      
      return {
        id: product.id,
        name: product.desc_item || 'Produto sem nome',
        sku: product.sku || 'N/A',
        category: product.categoria || 'Sem categoria',
        sales,
        revenue,
        stock: parseInt(product.estoque_atual || '0'),
        classification: 'C' as 'A' | 'B' | 'C', // Será calculado depois
        percentage: 0,
        cumulativePercentage: 0
      };
    });

    // Ordenar por receita (maior para menor)
    processedProducts.sort((a, b) => b.revenue - a.revenue);

    // Calcular receita total
    const totalRevenue = processedProducts.reduce((sum, product) => sum + product.revenue, 0);

    // Calcular percentuais e classificação ABC
    let cumulativeRevenue = 0;
    processedProducts.forEach(product => {
      product.percentage = totalRevenue > 0 ? (product.revenue / totalRevenue) * 100 : 0;
      cumulativeRevenue += product.revenue;
      product.cumulativePercentage = totalRevenue > 0 ? (cumulativeRevenue / totalRevenue) * 100 : 0;

      // Classificação ABC
      if (product.cumulativePercentage <= 80) {
        product.classification = 'A';
      } else if (product.cumulativePercentage <= 95) {
        product.classification = 'B';
      } else {
        product.classification = 'C';
      }
    });

    // Calcular resumo da Curva ABC
    const classA = processedProducts.filter(p => p.classification === 'A');
    const classB = processedProducts.filter(p => p.classification === 'B');
    const classC = processedProducts.filter(p => p.classification === 'C');

    const curvaAbc: CurvaAbcSummary = {
      classA: {
        count: classA.length,
        revenue: classA.reduce((sum, p) => sum + p.revenue, 0),
        percentage: 80
      },
      classB: {
        count: classB.length,
        revenue: classB.reduce((sum, p) => sum + p.revenue, 0),
        percentage: 15
      },
      classC: {
        count: classC.length,
        revenue: classC.reduce((sum, p) => sum + p.revenue, 0),
        percentage: 5
      },
      totalRevenue
    };

    return {
      products: processedProducts.slice(0, 10), // Top 10 produtos
      curvaAbc
    };

  } catch (error) {
    console.error('Erro no serviço de dashboard:', error);
    return null;
  }
}

export async function getStockSummary() {
  try {
    const { data: products, error } = await supabase
      .from('tcc-senai')
      .select('estoque_atual, estoque_mini, Custo_total');

    if (error) {
      console.error('Erro ao buscar resumo do estoque:', error);
      return {
        totalProducts: 0,
        totalValue: 0,
        lowStockCount: 0,
        outOfStockCount: 0
      };
    }

    if (!products) {
      return {
        totalProducts: 0,
        totalValue: 0,
        lowStockCount: 0,
        outOfStockCount: 0
      };
    }

    const totalProducts = products.length;
    const totalValue = products.reduce((sum, p) => {
      const stock = parseInt(p.estoque_atual || '0');
      const cost = parseFloat(p.Custo_total || '0');
      return sum + (stock * cost);
    }, 0);

    const lowStockCount = products.filter(p => {
      const current = parseInt(p.estoque_atual || '0');
      const min = parseInt(p.estoque_mini || '0');
      return current > 0 && current <= min;
    }).length;

    const outOfStockCount = products.filter(p => {
      const current = parseInt(p.estoque_atual || '0');
      return current === 0;
    }).length;

    return {
      totalProducts,
      totalValue,
      lowStockCount,
      outOfStockCount
    };

  } catch (error) {
    console.error('Erro ao calcular resumo do estoque:', error);
    return {
      totalProducts: 0,
      totalValue: 0,
      lowStockCount: 0,
      outOfStockCount: 0
    };
  }
}

export async function getSalesData() {
  try {
    // Por enquanto, retornar dados simulados
    // Em uma implementação futura, isso viria de uma tabela de vendas
    return [
      { label: 'Jan', value: 45000 },
      { label: 'Fev', value: 52000 },
      { label: 'Mar', value: 48000 },
      { label: 'Abr', value: 61000 },
      { label: 'Mai', value: 55000 },
      { label: 'Jun', value: 67000 },
    ];
  } catch (error) {
    console.error('Erro ao buscar dados de vendas:', error);
    return [];
  }
}