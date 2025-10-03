# Script para instalar Node.js no Windows
# Execute este script como Administrador

Write-Host "=== Instalação do Node.js ===" -ForegroundColor Green

# Verificar se o Chocolatey está instalado
if (!(Get-Command choco -ErrorAction SilentlyContinue)) {
    Write-Host "Instalando Chocolatey..." -ForegroundColor Yellow
    Set-ExecutionPolicy Bypass -Scope Process -Force
    [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
    iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
}

# Instalar Node.js via Chocolatey
Write-Host "Instalando Node.js..." -ForegroundColor Yellow
choco install nodejs -y

# Atualizar PATH
Write-Host "Atualizando PATH..." -ForegroundColor Yellow
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

# Verificar instalação
Write-Host "Verificando instalação..." -ForegroundColor Yellow
node --version
npm --version

Write-Host "=== Instalação concluída! ===" -ForegroundColor Green
Write-Host "Agora você pode executar: npm install" -ForegroundColor Cyan