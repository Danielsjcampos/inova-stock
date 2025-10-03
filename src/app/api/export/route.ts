import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { 
  exportToCSV, 
  exportToJSON, 
  getColumnsForType, 
  getFilenameForType 
} from '@/lib/export-utils';

interface ExportRequest {
  type: 'products' | 'customers' | 'suppliers' | 'invoices' | 'bills' | 'stock-moves';
  format: 'csv' | 'json';
  filters?: {
    startDate?: string;
    endDate?: string;
    status?: string;
    category?: string;
  };
}

export async function POST(request: NextRequest) {
  try {
    const body: ExportRequest = await request.json();
    const { type, format, filters = {} } = body;

    const supabase = createClient();
    let data: any[] = [];
    let filename = '';

    // Buscar dados baseado no tipo
    switch (type) {
      case 'products':
        const { data: products } = await supabase
          .from('products_view')
          .select('*')
          .ilike('category_name', filters.category ? `%${filters.category}%` : '%');
        data = products || [];
        break;

      case 'customers':
        const { data: customers } = await supabase
          .from('customers')
          .select('*');
        data = customers || [];
        break;

      case 'suppliers':
        const { data: suppliers } = await supabase
          .from('suppliers')
          .select('*');
        data = suppliers || [];
        break;

      case 'invoices':
        let invoiceQuery = supabase.from('invoices_view').select('*');
        
        if (filters.startDate) {
          invoiceQuery = invoiceQuery.gte('issue_date', filters.startDate);
        }
        if (filters.endDate) {
          invoiceQuery = invoiceQuery.lte('issue_date', filters.endDate);
        }
        if (filters.status) {
          invoiceQuery = invoiceQuery.eq('status', filters.status);
        }

        const { data: invoices } = await invoiceQuery;
        data = invoices || [];
        break;

      case 'bills':
        let billQuery = supabase.from('bills_view').select('*');
        
        if (filters.startDate) {
          billQuery = billQuery.gte('issue_date', filters.startDate);
        }
        if (filters.endDate) {
          billQuery = billQuery.lte('issue_date', filters.endDate);
        }
        if (filters.status) {
          billQuery = billQuery.eq('status', filters.status);
        }

        const { data: bills } = await billQuery;
        data = bills || [];
        break;

      case 'stock-moves':
        let stockQuery = supabase.from('stock_moves_view').select('*');
        
        if (filters.startDate) {
          stockQuery = stockQuery.gte('created_at', filters.startDate);
        }
        if (filters.endDate) {
          stockQuery = stockQuery.lte('created_at', filters.endDate);
        }

        const { data: stockMoves } = await stockQuery;
        data = stockMoves || [];
        break;

      default:
        return NextResponse.json(
          { error: 'Tipo de exportação inválido' },
          { status: 400 }
        );
    }

    // Obter colunas e nome do arquivo
    const columns = getColumnsForType(type);
    const baseFilename = getFilenameForType(type);

    if (format === 'csv') {
      const csv = exportToCSV({
        filename: baseFilename,
        columns,
        data,
        format: 'csv'
      });
      
      const response = new NextResponse(csv, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename=\"${baseFilename}.csv\"`,
        },
      });
      return response;
    } else {
      const json = exportToJSON({
        filename: baseFilename,
        columns,
        data,
        format: 'json'
      });
      
      const response = new NextResponse(json, {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename=\"${baseFilename}.json\"`,
        },
      });
      return response;
    }

  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

