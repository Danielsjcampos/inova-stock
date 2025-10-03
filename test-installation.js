// Script para testar se tudo está funcionando
console.log('🚀 Testando instalação do Sistema de Varejo...\n');

// Verificar Node.js
console.log('✅ Node.js versão:', process.version);

// Verificar se as dependências principais existem
const dependencies = [
  'next',
  'react',
  '@supabase/supabase-js',
  'tailwindcss',
  'zod'
];

console.log('📦 Verificando dependências...');

dependencies.forEach(dep => {
  try {
    require.resolve(dep);
    console.log(`  ✅ ${dep} - OK`);
  } catch (error) {
    console.log(`  ❌ ${dep} - NÃO ENCONTRADO`);
  }
});

// Verificar arquivos importantes
const fs = require('fs');
const path = require('path');

console.log('\n📁 Verificando arquivos importantes...');

const importantFiles = [
  'package.json',
  '.env',
  'next.config.js',
  'tailwind.config.ts',
  'src/app/layout.tsx',
  'src/app/page.tsx'
];

importantFiles.forEach(file => {
  if (fs.existsSync(path.join(__dirname, file))) {
    console.log(`  ✅ ${file} - OK`);
  } else {
    console.log(`  ❌ ${file} - NÃO ENCONTRADO`);
  }
});

console.log('\n🎯 Próximos passos:');
console.log('1. Execute: npm install');
console.log('2. Execute: node setup-database.js');
console.log('3. Execute: npm run dev');
console.log('4. Acesse: http://localhost:3000');

console.log('\n✨ Sistema pronto para uso!');