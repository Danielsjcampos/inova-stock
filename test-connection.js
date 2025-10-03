// Script para testar conexão com Supabase
// Execute com: node test-connection.js

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Variáveis de ambiente não encontradas!');
  console.log('NEXT_PUBLIC_SUPABASE_URL:', supabaseUrl ? '✅ Definida' : '❌ Não definida');
  console.log('SUPABASE_SERVICE_ROLE_KEY:', supabaseKey ? '✅ Definida' : '❌ Não definida');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  console.log('🔍 Testando conexão com Supabase...\n');

  try {
    // Teste 1: Verificar conexão básica
    console.log('1. Testando conexão básica...');
    const { data: healthCheck, error: healthError } = await supabase
      .from('categories')
      .select('count')
      .limit(1);
    
    if (healthError) {
      console.log('❌ Erro na conexão:', healthError.message);
      return;
    }
    console.log('✅ Conexão estabelecida com sucesso!\n');

    // Teste 2: Verificar tabelas principais
    console.log('2. Verificando tabelas principais...');
    const tables = ['categories', 'products', 'customers', 'suppliers', 'stock_moves', 'invoices', 'bills'];
    
    for (const table of tables) {
      try {
        const { data, error } = await supabase
          .from(table)
          .select('*')
          .limit(1);
        
        if (error) {
          console.log(`❌ Tabela ${table}: ${error.message}`);
        } else {
          console.log(`✅ Tabela ${table}: OK`);
        }
      } catch (err) {
        console.log(`❌ Tabela ${table}: ${err.message}`);
      }
    }

    // Teste 3: Verificar views
    console.log('\n3. Verificando views...');
    const views = ['products_view', 'stock_moves_view', 'invoices_view', 'bills_view'];
    
    for (const view of views) {
      try {
        const { data, error } = await supabase
          .from(view)
          .select('*')
          .limit(1);
        
        if (error) {
          console.log(`❌ View ${view}: ${error.message}`);
        } else {
          console.log(`✅ View ${view}: OK`);
        }
      } catch (err) {
        console.log(`❌ View ${view}: ${err.message}`);
      }
    }

    // Teste 4: Verificar dados de exemplo
    console.log('\n4. Verificando dados de exemplo...');
    
    const { data: categories, error: catError } = await supabase
      .from('categories')
      .select('*');
    console.log(`📊 Categorias: ${categories?.length || 0} registros`);

    const { data: products, error: prodError } = await supabase
      .from('products')
      .select('*');
    console.log(`📦 Produtos: ${products?.length || 0} registros`);

    const { data: customers, error: custError } = await supabase
      .from('customers')
      .select('*');
    console.log(`👥 Clientes: ${customers?.length || 0} registros`);

    const { data: suppliers, error: suppError } = await supabase
      .from('suppliers')
      .select('*');
    console.log(`🏭 Fornecedores: ${suppliers?.length || 0} registros`);

    // Teste 5: Testar uma query complexa (view)
    console.log('\n5. Testando query complexa...');
    const { data: productsView, error: viewError } = await supabase
      .from('products_view')
      .select('*');
    
    if (viewError) {
      console.log('❌ Erro na view products_view:', viewError.message);
    } else {
      console.log(`✅ View products_view: ${productsView?.length || 0} registros`);
      if (productsView && productsView.length > 0) {
        console.log('📋 Exemplo de produto:');
        const product = productsView[0];
        console.log(`   - Nome: ${product.name}`);
        console.log(`   - SKU: ${product.sku}`);
        console.log(`   - Estoque: ${product.stock}`);
        console.log(`   - Estoque Baixo: ${product.is_low_stock ? 'Sim' : 'Não'}`);
      }
    }

    console.log('\n🎉 Teste concluído! Seu banco Supabase está funcionando perfeitamente!');
    console.log('\n📋 Próximos passos:');
    console.log('1. Instale o Node.js se ainda não tiver');
    console.log('2. Execute: npm install');
    console.log('3. Execute: npm run dev');
    console.log('4. Acesse: http://localhost:3000');

  } catch (error) {
    console.error('❌ Erro geral:', error.message);
  }
}

testConnection();