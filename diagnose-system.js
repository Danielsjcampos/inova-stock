// Diagnóstico completo do sistema
const fs = require('fs');
const path = require('path');

console.log('🔍 DIAGNÓSTICO DO SISTEMA DE VAREJO\n');
console.log('=====================================\n');

// 1. Verificar Node.js
console.log('1. 📦 Node.js');
console.log('   Versão:', process.version);
console.log('   ✅ Node.js funcionando\n');

// 2. Verificar arquivos essenciais
console.log('2. 📁 Arquivos Essenciais');
const essentialFiles = [
  'package.json',
  '.env',
  'next.config.js',
  'tailwind.config.ts',
  'src/app/layout.tsx',
  'src/app/page.tsx',
  'src/app/login/page.tsx',
  'src/app/(dashboard)/layout.tsx',
  'src/app/(dashboard)/page.tsx',
  'src/middleware.ts'
];

essentialFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`   ✅ ${file}`);
  } else {
    console.log(`   ❌ ${file} - NÃO ENCONTRADO`);
  }
});

// 3. Verificar variáveis de ambiente
console.log('\n3. 🔧 Variáveis de Ambiente');
if (fs.existsSync('.env')) {
  const envContent = fs.readFileSync('.env', 'utf8');
  
  if (envContent.includes('NEXT_PUBLIC_SUPABASE_URL')) {
    console.log('   ✅ NEXT_PUBLIC_SUPABASE_URL configurada');
  } else {
    console.log('   ❌ NEXT_PUBLIC_SUPABASE_URL não encontrada');
  }
  
  if (envContent.includes('NEXT_PUBLIC_SUPABASE_ANON_KEY')) {
    console.log('   ✅ NEXT_PUBLIC_SUPABASE_ANON_KEY configurada');
  } else {
    console.log('   ❌ NEXT_PUBLIC_SUPABASE_ANON_KEY não encontrada');
  }
} else {
  console.log('   ❌ Arquivo .env não encontrado');
}

// 4. Verificar dependências
console.log('\n4. 📚 Dependências');
if (fs.existsSync('package.json')) {
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const dependencies = packageJson.dependencies || {};
  
  const requiredDeps = [
    'next',
    'react',
    '@supabase/supabase-js',
    'tailwindcss',
    'zod'
  ];
  
  requiredDeps.forEach(dep => {
    if (dependencies[dep]) {
      console.log(`   ✅ ${dep}: ${dependencies[dep]}`);
    } else {
      console.log(`   ❌ ${dep}: NÃO INSTALADO`);
    }
  });
  
  // Verificar se node_modules existe
  if (fs.existsSync('node_modules')) {
    console.log('   ✅ node_modules existe');
  } else {
    console.log('   ❌ node_modules não encontrado - Execute: npm install');
  }
} else {
  console.log('   ❌ package.json não encontrado');
}

// 5. Verificar estrutura de rotas
console.log('\n5. 🛣️  Estrutura de Rotas');
const routes = [
  'src/app/page.tsx',
  'src/app/login/page.tsx',
  'src/app/(dashboard)/page.tsx',
  'src/app/(dashboard)/estoque/page.tsx',
  'src/app/(dashboard)/relatorios/page.tsx',
  'src/app/(dashboard)/configuracoes/page.tsx'
];

routes.forEach(route => {
  if (fs.existsSync(route)) {
    console.log(`   ✅ ${route}`);
  } else {
    console.log(`   ❌ ${route} - NÃO ENCONTRADO`);
  }
});

// 6. Verificar componentes principais
console.log('\n6. 🧩 Componentes Principais');
const components = [
  'src/components/layout/sidebar.tsx',
  'src/components/layout/topbar.tsx',
  'src/components/layout/page-header.tsx',
  'src/components/ui/button.tsx',
  'src/components/ui/card.tsx',
  'src/lib/supabase/client.ts'
];

components.forEach(component => {
  if (fs.existsSync(component)) {
    console.log(`   ✅ ${component}`);
  } else {
    console.log(`   ❌ ${component} - NÃO ENCONTRADO`);
  }
});

console.log('\n=====================================');
console.log('🎯 RESUMO DO DIAGNÓSTICO');
console.log('=====================================\n');

// Verificar se tudo está OK para rodar
let canRun = true;
let issues = [];

if (!fs.existsSync('node_modules')) {
  canRun = false;
  issues.push('Execute: npm install');
}

if (!fs.existsSync('.env')) {
  canRun = false;
  issues.push('Configure o arquivo .env');
}

if (!fs.existsSync('src/app/(dashboard)/page.tsx')) {
  canRun = false;
  issues.push('Página do dashboard não encontrada');
}

if (canRun) {
  console.log('✅ SISTEMA PRONTO PARA EXECUTAR!');
  console.log('\n🚀 Próximos passos:');
  console.log('1. Execute: npm run dev');
  console.log('2. Acesse: http://localhost:3000');
  console.log('3. Clique em "Entrar"');
  console.log('4. Use as credenciais:');
  console.log('   Email: danielsjcampos@gmail.com');
  console.log('   Senha: 123456');
} else {
  console.log('❌ PROBLEMAS ENCONTRADOS:');
  issues.forEach(issue => {
    console.log(`   • ${issue}`);
  });
  console.log('\n🔧 Corrija os problemas acima antes de continuar.');
}

console.log('\n📞 Suporte: danielsjcampos@gmail.com');