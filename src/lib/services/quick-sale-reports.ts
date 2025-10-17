import { createClient } from '@/lib/supabase/client';
import { SaleTransaction, PaymentMethod } from '@/types/quick-sale';
import { ErrorHandler, ErrorLogger } from '@/lib/errors/quick-sale-errors';

const supabase = createClient();

export interface SalesReportFilter {
  startDate?: Date;
  endDate?: Date;
  customerId?: string;
  productId?: string;
  paymentMethod?: PaymentMethod;
  status?: 'completed' | 'pending' | 'cancelled';
  minAmount?: number;
  maxAmount?: number;
}

export interface SalesReportData {
  transactions: SaleTransaction[];
  summary: {
    totalSales: number;
    totalAmount: number;
    averageTicket: number;
    totalQuantity: number;
  };
  byPaymentMethod: Array<{
    method: PaymentMethod;
    count: number;
    amount: number;
    percentage: number;
  }>;
  byProduct: Array<{
    productId: string;
    productName: string;
    quantity: number;
    amount: number;
    count: number;
  }>;
  byCustomer: Array<{
    customerId: string;
    customerName: string;
    count: number;
    amount: number;
  }>;
  byPeriod: Array<{
    date: string;
    count: number;
    amount: number;
  }>;
}

export interface DashboardMetrics {
  todaySales: {
    count: number;
    amount: number;
    growth: number;
  };
  weekSales: {
    count: number;
    amount: number;
    growth: number;
  };
  monthSales: {
    count: number;
    amount: number;
    growth: number;
  };
  topProducts: Array<{
    productId: string;
    productName: string;
    quantity: number;
    amount: number;
  }>;
  topCustomers: Array<{
    customerId: string;
    customerName: string;
    count: number;
    amount: number;
  }>;
  recentSales: SaleTransaction[];
}

export class QuickSaleReportsService {
  // Buscar vendas com filtros
  static async getSalesReport(filter: SalesReportFilter = {}): Promise<SalesReportData> {
    try {
      let query = supabase
        .from('sales')
        .select('*')
        .eq('status', filter.status || 'completed')
        .order('sale_date', { ascending: false });

      // Aplicar filtros
      if (filter.startDate) {
        query = query.gte('sale_date', filter.startDate.toISOString());
      }

      if (filter.endDate) {
        query = query.lte('sale_date', filter.endDate.toISOString());
      }

      if (filter.customerId) {
        query = query.eq('customer_id', filter.customerId);
      }

      if (filter.paymentMethod) {
        query = query.eq('payment_method', filter.paymentMethod);
      }

      if (filter.minAmount) {
        query = query.gte('total_amount', filter.minAmount);
      }

      if (filter.maxAmount) {
        query = query.lte('total_amount', filter.maxAmount);
      }

      const { data: salesData, error } = await query;

      if (error) {
        throw ErrorHandler.handleSupabaseError(error, 'getSalesReport');
      }

      const transactions: SaleTransaction[] = (salesData || []).map(sale => ({
        id: sale.id,
        customerId: sale.customer_id,
        customerName: sale.customer_name,
        items: JSON.parse(sale.items || '[]'),
        totalAmount: sale.total_amount,
        paymentMethod: sale.payment_method,
        saleDate: new Date(sale.sale_date),
        userId: sale.user_id,
        status: sale.status
      }));

      // Filtrar por produto se especificado
      const filteredTransactions = filter.productId
        ? transactions.filter(t => 
            t.items.some(item => item.productId === filter.productId)
          )
        : transactions;

      return this.processReportData(filteredTransactions);

    } catch (error) {
      ErrorLogger.log(error, { operation: 'getSalesReport', filter });
      throw error;
    }
  }

  // Processar dados do relatório
  private static processReportData(transactions: SaleTransaction[]): SalesReportData {
    const totalSales = transactions.length;
    const totalAmount = transactions.reduce((sum, t) => sum + t.totalAmount, 0);
    const totalQuantity = transactions.reduce((sum, t) => 
      sum + t.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0
    );
    const averageTicket = totalSales > 0 ? totalAmount / totalSales : 0;

    // Agrupar por forma de pagamento
    const paymentMethodGroups = transactions.reduce((acc, t) => {
      acc[t.paymentMethod] = acc[t.paymentMethod] || { count: 0, amount: 0 };
      acc[t.paymentMethod].count++;
      acc[t.paymentMethod].amount += t.totalAmount;
      return acc;
    }, {} as Record<PaymentMethod, { count: number; amount: number }>);

    const byPaymentMethod = Object.entries(paymentMethodGroups).map(([method, data]) => ({
      method: method as PaymentMethod,
      count: data.count,
      amount: data.amount,
      percentage: totalSales > 0 ? (data.count / totalSales) * 100 : 0
    }));

    // Agrupar por produto
    const productGroups = transactions.reduce((acc, t) => {
      t.items.forEach(item => {
        const key = item.productId;
        acc[key] = acc[key] || {
          productId: item.productId,
          productName: item.productName,
          quantity: 0,
          amount: 0,
          count: 0
        };
        acc[key].quantity += item.quantity;
        acc[key].amount += item.totalPrice;
        acc[key].count++;
      });
      return acc;
    }, {} as Record<string, any>);

    const byProduct = Object.values(productGroups)
      .sort((a: any, b: any) => b.quantity - a.quantity);

    // Agrupar por cliente
    const customerGroups = transactions.reduce((acc, t) => {
      acc[t.customerId] = acc[t.customerId] || {
        customerId: t.customerId,
        customerName: t.customerName,
        count: 0,
        amount: 0
      };
      acc[t.customerId].count++;
      acc[t.customerId].amount += t.totalAmount;
      return acc;
    }, {} as Record<string, any>);

    const byCustomer = Object.values(customerGroups)
      .sort((a: any, b: any) => b.amount - a.amount);

    // Agrupar por período (dia)
    const periodGroups = transactions.reduce((acc, t) => {
      const date = t.saleDate.toISOString().split('T')[0];
      acc[date] = acc[date] || { count: 0, amount: 0 };
      acc[date].count++;
      acc[date].amount += t.totalAmount;
      return acc;
    }, {} as Record<string, { count: number; amount: number }>);

    const byPeriod = Object.entries(periodGroups)
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      transactions,
      summary: {
        totalSales,
        totalAmount,
        averageTicket,
        totalQuantity
      },
      byPaymentMethod,
      byProduct,
      byCustomer,
      byPeriod
    };
  }

  // Buscar métricas do dashboard
  static async getDashboardMetrics(): Promise<DashboardMetrics> {
    try {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      const monthAgo = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
      
      // Períodos anteriores para calcular crescimento
      const yesterdayStart = new Date(today.getTime() - 24 * 60 * 60 * 1000);
      const lastWeekStart = new Date(weekAgo.getTime() - 7 * 24 * 60 * 60 * 1000);
      const lastMonthStart = new Date(monthAgo.getTime() - 30 * 24 * 60 * 60 * 1000);

      // Buscar vendas de hoje
      const todayReport = await this.getSalesReport({
        startDate: today,
        endDate: now
      });

      // Buscar vendas de ontem para comparação
      const yesterdayReport = await this.getSalesReport({
        startDate: yesterdayStart,
        endDate: today
      });

      // Buscar vendas da semana
      const weekReport = await this.getSalesReport({
        startDate: weekAgo,
        endDate: now
      });

      // Buscar vendas da semana anterior para comparação
      const lastWeekReport = await this.getSalesReport({
        startDate: lastWeekStart,
        endDate: weekAgo
      });

      // Buscar vendas do mês
      const monthReport = await this.getSalesReport({
        startDate: monthAgo,
        endDate: now
      });

      // Buscar vendas do mês anterior para comparação
      const lastMonthReport = await this.getSalesReport({
        startDate: lastMonthStart,
        endDate: monthAgo
      });

      // Calcular crescimento
      const todayGrowth = this.calculateGrowth(
        todayReport.summary.totalAmount,
        yesterdayReport.summary.totalAmount
      );

      const weekGrowth = this.calculateGrowth(
        weekReport.summary.totalAmount,
        lastWeekReport.summary.totalAmount
      );

      const monthGrowth = this.calculateGrowth(
        monthReport.summary.totalAmount,
        lastMonthReport.summary.totalAmount
      );

      // Top produtos e clientes do mês
      const topProducts = monthReport.byProduct.slice(0, 5);
      const topCustomers = monthReport.byCustomer.slice(0, 5);

      // Vendas recentes (últimas 10)
      const recentSales = monthReport.transactions.slice(0, 10);

      return {
        todaySales: {
          count: todayReport.summary.totalSales,
          amount: todayReport.summary.totalAmount,
          growth: todayGrowth
        },
        weekSales: {
          count: weekReport.summary.totalSales,
          amount: weekReport.summary.totalAmount,
          growth: weekGrowth
        },
        monthSales: {
          count: monthReport.summary.totalSales,
          amount: monthReport.summary.totalAmount,
          growth: monthGrowth
        },
        topProducts,
        topCustomers,
        recentSales
      };

    } catch (error) {
      ErrorLogger.log(error, { operation: 'getDashboardMetrics' });
      
      // Retornar métricas vazias em caso de erro
      return {
        todaySales: { count: 0, amount: 0, growth: 0 },
        weekSales: { count: 0, amount: 0, growth: 0 },
        monthSales: { count: 0, amount: 0, growth: 0 },
        topProducts: [],
        topCustomers: [],
        recentSales: []
      };
    }
  }

  // Calcular percentual de crescimento
  private static calculateGrowth(current: number, previous: number): number {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  }

  // Exportar relatório para CSV
  static async exportSalesReport(filter: SalesReportFilter = {}): Promise<string> {
    try {
      const report = await this.getSalesReport(filter);
      
      const headers = [
        'ID da Venda',
        'Data',
        'Cliente',
        'Produto',
        'Quantidade',
        'Preço Unitário',
        'Total do Item',
        'Total da Venda',
        'Forma de Pagamento',
        'Status'
      ];

      const rows = report.transactions.flatMap(transaction =>
        transaction.items.map(item => [
          transaction.id,
          transaction.saleDate.toLocaleDateString('pt-BR'),
          transaction.customerName,
          item.productName,
          item.quantity.toString(),
          item.unitPrice.toFixed(2).replace('.', ','),
          item.totalPrice.toFixed(2).replace('.', ','),
          transaction.totalAmount.toFixed(2).replace('.', ','),
          this.formatPaymentMethod(transaction.paymentMethod),
          transaction.status
        ])
      );

      const csvContent = [headers, ...rows]
        .map(row => row.map(cell => `"${cell}"`).join(';'))
        .join('\n');

      return csvContent;

    } catch (error) {
      ErrorLogger.log(error, { operation: 'exportSalesReport', filter });
      throw error;
    }
  }

  // Formatar forma de pagamento para relatório
  private static formatPaymentMethod(method: PaymentMethod): string {
    const methods = {
      'dinheiro': 'Dinheiro',
      'cartao_debito': 'Cartão de Débito',
      'cartao_credito': 'Cartão de Crédito',
      'pix': 'PIX',
      'transferencia': 'Transferência Bancária'
    };
    return methods[method] || method;
  }

  // Buscar vendas por período para gráficos
  static async getSalesByPeriod(
    startDate: Date,
    endDate: Date,
    groupBy: 'day' | 'week' | 'month' = 'day'
  ): Promise<Array<{ period: string; count: number; amount: number }>> {
    try {
      const report = await this.getSalesReport({ startDate, endDate });
      
      const groupedData = report.transactions.reduce((acc, transaction) => {
        let period: string;
        
        switch (groupBy) {
          case 'week':
            const weekStart = new Date(transaction.saleDate);
            weekStart.setDate(weekStart.getDate() - weekStart.getDay());
            period = weekStart.toISOString().split('T')[0];
            break;
          case 'month':
            period = transaction.saleDate.toISOString().substring(0, 7); // YYYY-MM
            break;
          default:
            period = transaction.saleDate.toISOString().split('T')[0]; // YYYY-MM-DD
        }

        acc[period] = acc[period] || { count: 0, amount: 0 };
        acc[period].count++;
        acc[period].amount += transaction.totalAmount;
        
        return acc;
      }, {} as Record<string, { count: number; amount: number }>);

      return Object.entries(groupedData)
        .map(([period, data]) => ({ period, ...data }))
        .sort((a, b) => a.period.localeCompare(b.period));

    } catch (error) {
      ErrorLogger.log(error, { operation: 'getSalesByPeriod', startDate, endDate, groupBy });
      return [];
    }
  }
}
