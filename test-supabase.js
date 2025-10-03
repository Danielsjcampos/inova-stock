// Teste de conexão com Supabase
const { createClient } = require('@supabase/supabase-js');

// Carregar variáveis de ambiente
require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

console.log('🔍 Testando conexão com Supabase...\n');

console.log('📋 Configurações:');
console.log('URL:', supabaseUrl);
console.log('Key:', supabaseKey ? `${supabaseKey.substring(0, 20)}...` : 'NÃO ENCONTRADA');

if (!supabaseUrl || !supabaseKey) {
  console.log('❌ ERRO: Variáveis de ambiente não configuradas!');
  console.log('Verifique se o arquivo .env contém:');
  console.log('- NEXT_PUBLIC_SUPABASE_URL');
  console.log('- NEXT_PUBLIC_SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  try {
    console.log('\n🔗 Testando conexão...');
    
    // Teste básico de conexão
    const { data, error } = await supabase
      .from('products')
      .select('count')
      .limit(1);
    
    if (error) {
      console.log('❌ Erro na conexão:', error.message);
      
      if (error.message.includes('relation "products" does not exist')) {
        console.log('\n💡 A tabela "products" não existe.');
        console.log('Execute: node setup-database.js');
      }
    } else {
      console.log('✅ Conexão com Supabase OK!');
      console.log('✅ Tabela products acessível');
    }
    
    // Testar outras tabelas
    const tables = ['categories', 'customers', 'suppliers', 'invoices', 'bills', 'stock_moves'];
    
    console.log('\n📊 Testando tabelas...');
    for (const table of tables) {
      try {
        const { error: tableError } = await supabase
          .from(table)
          .select('count')
          .limit(1);
        
        if (tableError) {
          console.log(`❌ ${table}: ${tableError.message}`);
        } else {
          console.log(`✅ ${table}: OK`);
        }
      } catch (err) {
        console.log(`❌ ${table}: Erro de conexão`);
      }
    }
    
  } catch (error) {
    console.log('❌ Erro geral:', error.message);
  }
}

testConnection().then(() => {
  console.log('\n🎯 Teste concluído!');
  console.log('\nPróximos passos:');
  console.log('1. Se houver erros de tabela, execute: node setup-database.js');
  console.log('2. Inicie o servidor: npm run dev');
  console.log('3. Acesse: http://localhost:3000');
});