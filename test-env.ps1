# Script PowerShell para testar variáveis de ambiente
Write-Host "🔍 Verificando configuração do Supabase..." -ForegroundColor Cyan
Write-Host ""

# Ler arquivo .env
if (Test-Path ".env") {
    Write-Host "✅ Arquivo .env encontrado" -ForegroundColor Green
    
    $envContent = Get-Content ".env"
    
    $supabaseUrl = ""
    $supabaseKey = ""
    
    foreach ($line in $envContent) {
        if ($line -match "^NEXT_PUBLIC_SUPABASE_URL=(.+)") {
            $supabaseUrl = $matches[1]
        }
        if ($line -match "^SUPABASE_SERVICE_ROLE_KEY=(.+)") {
            $supabaseKey = $matches[1]
        }
    }
    
    Write-Host "📋 Configurações encontradas:" -ForegroundColor Yellow
    Write-Host ""
    
    if ($supabaseUrl -and $supabaseUrl -ne "") {
        Write-Host "✅ NEXT_PUBLIC_SUPABASE_URL: Definida" -ForegroundColor Green
        Write-Host "   URL: $supabaseUrl" -ForegroundColor Gray
    } else {
        Write-Host "❌ NEXT_PUBLIC_SUPABASE_URL: Não definida" -ForegroundColor Red
    }
    
    if ($supabaseKey -and ($supabaseKey -ne "") -and ($supabaseKey -ne "your_supabase_service_role_key")) {
        Write-Host "✅ SUPABASE_SERVICE_ROLE_KEY: Definida" -ForegroundColor Green
        Write-Host "   Key: $($supabaseKey.Substring(0, 20))..." -ForegroundColor Gray
    } else {
        Write-Host "❌ SUPABASE_SERVICE_ROLE_KEY: Não definida ou usando valor padrão" -ForegroundColor Red
    }
    
    Write-Host ""
    
    if ($supabaseUrl -and $supabaseKey -and ($supabaseKey -ne "your_supabase_service_role_key")) {
        Write-Host "🎉 Configuração parece estar correta!" -ForegroundColor Green
        Write-Host ""
        Write-Host "📋 Próximos passos:" -ForegroundColor Yellow
        Write-Host "1. Instalar Node.js (https://nodejs.org/)" -ForegroundColor White
        Write-Host "2. Executar: npm install" -ForegroundColor White
        Write-Host "3. Executar: npm run dev" -ForegroundColor White
        Write-Host "4. Acessar: http://localhost:3000" -ForegroundColor White
    } else {
        Write-Host "⚠️  Configuração incompleta!" -ForegroundColor Yellow
        Write-Host "Verifique se você definiu corretamente a SUPABASE_SERVICE_ROLE_KEY" -ForegroundColor White
    }
    
} else {
    Write-Host "❌ Arquivo .env não encontrado!" -ForegroundColor Red
}

Write-Host ""
Write-Host "🔧 Status do Node.js:" -ForegroundColor Cyan
try {
    $nodeVersion = node --version 2>$null
    if ($nodeVersion) {
        Write-Host "✅ Node.js instalado: $nodeVersion" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ Node.js não está instalado" -ForegroundColor Red
    Write-Host "   Baixe em: https://nodejs.org/" -ForegroundColor White
}