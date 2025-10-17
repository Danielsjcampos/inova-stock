import { createClient } from '@/lib/supabase/client';
import { SaleTransaction, PaymentMethod } from '@/types/quick-sale';

const supabase = createClient();

export interface FinancialRecord {
  id: string;
  transaction_id: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string;
  payment_method: PaymentMethod;
  customer_name?: string;
  date: Date;
  status: 'pending' | 'completed' | 'cancelled';
  created_at?: Date;
  updated_at?: Date;
}

export interface DashboardFinancialData {
  totalRevenue: number;
  totalSales: number;
  averageTicket: number;
  topPaymentMethod: PaymentMethod | null;
  recentSales: SaleTransaction[];
  monthlyRevenue: { month: string; revenue: number }[];
}

export class FinancialIntegrationService {
  // Criar registro financeiro para venda rápida
  static async createSaleRecord(transaction: SaleTransaction): Promise<FinancialRecord> {
    try {
      const financialRecord: FinancialRecord = {
        id: `fin_${transaction.id}`,
        transaction_id: transaction.id,
        type: 'income',
        category: 'quick_sales',
        amount: transaction.totalAmount,
        description: `Venda Rápida - ${transaction.items[0].productName} (${transaction.items[0].quantity}x)`,
        payment_method: transaction.paymentMethod,
        customer_name: transaction.customerName,
        date: transaction.saleDate,
        status: 'completed'
      };

      // Tentar inserir na tabela financial_records
      const { data, error } = await supabase
        .from('financial_records')
        .insert({
          id: financialRecord.id,
          transaction_id: financialRecord.transaction_id,
          type: financialRecord.type,
          category: financialRecord.category,
          amount: financialRecord.amount,
          description: financialRecord.description,
          payment_method: financialRecord.payment_method,
          customer_name: financialRecord.customer_name,
          date: financialRecord.date.toISOString(),
          status: financialRecord.status
        })
        .select()
        .single();

      if (error) {
        console.warn('Erro ao criar registro financeiro:', error);
        // Se a tabela não existir, criar registro local
        return financialRecord;
      }

      return {
        ...financialRecord,
        created_at: new Date(data.created_at),
        updated_at: new Date(data.updated_at)
      };

    } catch (error) {
      console.error('Erro ao integrar com sistema financeiro:', error);
      throw new Error('Falha na integração financeira');
    }
  }

  // Buscar dados financeiros para o dashboard
  static async getDashboardData(days: number = 30): Promise<DashboardFinancialData> {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      // Buscar vendas recentes
      const { data: salesData, error: salesError } = await supabase
        .from('sales')
        .select('*')
        .gte('sale_date', startDate.toISOString())
        .eq('status', 'completed')
        .order('sale_date', { ascending: false })
        .limit(10);

      // Buscar registros financeiros
      const { data: financialData, error: financialError } = await supabase
        .from('financial_records')
        .select('*')
        .gte('date', startDate.toISOString())
        .eq('type', 'income')
        .eq('status', 'completed');

      // Processar dados mesmo se algumas consultas falharem
      const sales = salesData || [];
      const financial = financialData || [];

      // Calcular métricas
      const totalRevenue = financial.reduce((sum, record) => sum + (record.amount || 0), 0);
      const totalSales = sales.length;
      const averageTicket = totalSales > 0 ? totalRevenue / totalSales : 0;

      // Método de pagamento mais usado
      const paymentMethods = sales.reduce((acc, sale) => {
        acc[sale.payment_method] = (acc[sale.payment_method] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const paymentMethodKeys = Object.keys(paymentMethods);
      const topPaymentMethod = paymentMethodKeys.length > 0
        ? (paymentMethodKeys.reduce((top, method) =>
            paymentMethods[method] > paymentMethods[top] ? method : top,
            paymentMethodKeys[0]
          ) as PaymentMethod)
        : null;

      // Receita mensal (últimos 6 meses)
      const monthlyRevenue = await this.getMonthlyRevenue(6);

      // Converter vendas para formato SaleTransaction
      const recentSales: SaleTransaction[] = sales.map(sale => ({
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

      return {
        totalRevenue,
        totalSales,
        averageTicket,
        topPaymentMethod,
        recentSales,
        monthlyRevenue
      };

    } catch (error) {
      console.error('Erro ao buscar dados do dashboard:', error);
      
      // Retornar dados padrão em caso de erro
      return {
        totalRevenue: 0,
        totalSales: 0,
        averageTicket: 0,
        topPaymentMethod: null,
        recentSales: [],
        monthlyRevenue: []
      };
    }
  }

  // Buscar receita mensal
  private static async getMonthlyRevenue(months: number): Promise<{ month: string; revenue: number }[]> {
    try {
      const { data, error } = await supabase
        .rpc('get_monthly_revenue', { p_months: months });

      if (error || !data) {
        // Fallback: calcular manualmente
        return this.calculateMonthlyRevenueFallback(months);
      }

      return data.map((item: any) => ({
        month: item.month,
        revenue: parseFloat(item.revenue) || 0
      }));

    } catch (error) {
      console.warn('Erro ao buscar receita mensal:', error);
      return this.calculateMonthlyRevenueFallback(months);
    }
  }

  // Fallback para cálculo de receita mensal
  private static async calculateMonthlyRevenueFallback(months: number): Promise<{ month: string; revenue: number }[]> {
    const result = [];
    const now = new Date();

    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextMonth = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      
      try {
        const { data } = await supabase
          .from('financial_records')
          .select('amount')
          .gte('date', date.toISOString())
          .lt('date', nextMonth.toISOString())
          .eq('type', 'income')
          .eq('status', 'completed');

        const revenue = (data || []).reduce((sum, record) => sum + (record.amount || 0), 0);
        
        result.push({
          month: date.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }),
          revenue
        });
      } catch (error) {
        result.push({
          month: date.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }),
          revenue: 0
        });
      }
    }

    return result;
  }

  // Atualizar status de registro financeiro
  static async updateRecordStatus(recordId: string, status: 'pending' | 'completed' | 'cancelled'): Promise<void> {
    try {
      const { error } = await supabase
        .from('financial_records')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', recordId);

      if (error) {
        console.warn('Erro ao atualizar status financeiro:', error);
      }
    } catch (error) {
      console.error('Erro ao atualizar registro financeiro:', error);
    }
  }

  // Cancelar registro financeiro (para rollback)
  static async cancelSaleRecord(transactionId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('financial_records')
        .update({ 
          status: 'cancelled', 
          updated_at: new Date().toISOString() 
        })
        .eq('transaction_id', transactionId);

      if (error) {
        console.warn('Erro ao cancelar registro financeiro:', error);
      }
    } catch (error) {
      console.error('Erro ao cancelar registro financeiro:', error);
    }
  }

  // Buscar estatísticas de vendas por período
  static async getSalesStats(startDate: Date, endDate: Date) {
    try {
      const { data, error } = await supabase
        .rpc('get_quick_sale_stats', {
          p_start_date: startDate.toISOString().split('T')[0],
          p_end_date: endDate.toISOString().split('T')[0]
        });

      if (error || !data || data.length === 0) {
        return {
          totalSales: 0,
          totalAmount: 0,
          avgSaleAmount: 0,
          topProduct: null,
          topPaymentMethod: null
        };
      }

      const stats = data[0];
      return {
        totalSales: parseInt(stats.total_sales) || 0,
        totalAmount: parseFloat(stats.total_amount) || 0,
        avgSaleAmount: parseFloat(stats.avg_sale_amount) || 0,
        topProduct: stats.top_product || null,
        topPaymentMethod: stats.top_payment_method || null
      };

    } catch (error) {
      console.error('Erro ao buscar estatísticas de vendas:', error);
      return {
        totalSales: 0,
        totalAmount: 0,
        avgSaleAmount: 0,
        topProduct: null,
        topPaymentMethod: null
      };
    }
  }
}
