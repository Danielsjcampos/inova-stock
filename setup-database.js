const fs = require('fs');

function setupDatabase() {
  try {
    console.log('🚀 Sistema de Varejo - Configuração do Banco de Dados');
    console.log('');
    
    // Verificar se o arquivo SQL existe
    if (!fs.existsSync('supabase-schema.sql')) {
      console.error('❌ Arquivo supabase-schema.sql não encontrado!');
      return;
    }
    
    console.log('✅ Arquivo SQL encontrado: supabase-schema.sql');
    console.log('');
    console.log('📋 INSTRUÇÕES PARA EXECUTAR O SCHEMA:');
    console.log('');
    console.log('1. 🌐 Acesse: https://supabase.com/dashboard');
    console.log('2. 🎯 Selecione seu projeto: mgynujouzdsrjvejukeu');
    console.log('3. 📝 Clique em "SQL Editor" no menu lateral');
    console.log('4. 📄 Abra o arquivo "supabase-schema.sql" e copie todo o conteúdo');
    console.log('5. 📋 Cole o conteúdo no SQL Editor do Supabase');
    console.log('6. ▶️  Clique em "Run" para executar');
    console.log('');
    console.log('📊 TABELAS QUE SERÃO CRIADAS:');
    console.log('  ✓ categories (Categorias de produtos)');
    console.log('  ✓ products (Produtos)');
    console.log('  ✓ customers (Clientes)');
    console.log('  ✓ suppliers (Fornecedores)');
    console.log('  ✓ stock_moves (Movimentações de estoque)');
    console.log('  ✓ invoices (Faturas de venda)');
    console.log('  ✓ invoice_items (Itens das faturas)');
    console.log('  ✓ bills (Contas a pagar)');
    console.log('  ✓ bill_items (Itens das contas)');
    console.log('  ✓ bill_payments (Pagamentos)');
    console.log('  ✓ invoice_payments (Recebimentos)');
    console.log('');
    console.log('🔍 VIEWS QUE SERÃO CRIADAS:');
    console.log('  ✓ products_view (Produtos com informações calculadas)');
    console.log('  ✓ stock_moves_view (Movimentações com nomes)');
    console.log('  ✓ invoices_view (Faturas com totais)');
    console.log('  ✓ bills_view (Contas com totais)');
    console.log('');
    console.log('⚡ TRIGGERS E AUTOMAÇÕES:');
    console.log('  ✓ Atualização automática de estoque');
    console.log('  ✓ Cálculo de custo médio');
    console.log('  ✓ Timestamps automáticos');
    console.log('');
    console.log('🎯 DADOS DE EXEMPLO:');
    console.log('  ✓ Categorias básicas');
    console.log('  ✓ Fornecedores de exemplo');
    console.log('  ✓ Clientes de exemplo');
    console.log('  ✓ Produtos de exemplo');
    console.log('');
    console.log('🔒 SEGURANÇA:');
    console.log('  ✓ RLS (Row Level Security) habilitado');
    console.log('  ✓ Políticas básicas configuradas');
    console.log('');
    console.log('⚠️  IMPORTANTE:');
    console.log('  - Execute o script SQL ANTES de rodar o sistema');
    console.log('  - Verifique se não há erros na execução');
    console.log('  - O sistema precisa das tabelas para funcionar');
    console.log('');
    console.log('🚀 Após executar o SQL, rode: npm run dev');
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

// Executar
setupDatabase();