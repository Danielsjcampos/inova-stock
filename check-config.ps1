Write-Host "🔍 Verificando configuração do Supabase..." -ForegroundColor Cyan
Write-Host ""

if (Test-Path ".env") {
    Write-Host "✅ Arquivo .env encontrado" -ForegroundColor Green
    
    $envContent = Get-Content ".env"
    Write-Host ""
    Write-Host "📋 Conteúdo do arquivo .env:" -ForegroundColor Yellow
    
    foreach ($line in $envContent) {
        if ($line -match "^NEXT_PUBLIC_SUPABASE_URL=") {
            Write-Host "✅ URL do Supabase: Definida" -ForegroundColor Green
        }
        elseif ($line -match "^SUPABASE_SERVICE_ROLE_KEY=") {
            if ($line -match "your_supabase_service_role_key") {
                Write-Host "❌ Service Role Key: Usando valor padrão (precisa ser alterada)" -ForegroundColor Red
            } else {
                Write-Host "✅ Service Role Key: Definida" -ForegroundColor Green
            }
        }
    }
    
    Write-Host ""
    Write-Host "📋 Próximos passos:" -ForegroundColor Yellow
    Write-Host "1. Instalar Node.js se ainda não tiver (https://nodejs.org/)" -ForegroundColor White
    Write-Host "2. Executar: npm install" -ForegroundColor White
    Write-Host "3. Executar: npm run dev" -ForegroundColor White
    Write-Host "4. Acessar: http://localhost:3000" -ForegroundColor White
    
} else {
    Write-Host "❌ Arquivo .env não encontrado!" -ForegroundColor Red
}

Write-Host ""
Write-Host "🔧 Verificando Node.js..." -ForegroundColor Cyan
$nodeInstalled = $false
try {
    $null = Get-Command node -ErrorAction Stop
    $nodeVersion = node --version
    Write-Host "✅ Node.js instalado: $nodeVersion" -ForegroundColor Green
    $nodeInstalled = $true
} catch {
    Write-Host "❌ Node.js não está instalado" -ForegroundColor Red
    Write-Host "   Baixe em: https://nodejs.org/" -ForegroundColor White
}

if ($nodeInstalled) {
    Write-Host ""
    Write-Host "🚀 Tudo pronto! Execute os comandos:" -ForegroundColor Green
    Write-Host "   npm install" -ForegroundColor White
    Write-Host "   npm run dev" -ForegroundColor White
}