@echo off
echo ========================================
echo    SISTEMA DE VAREJO - INICIALIZACAO
echo ========================================
echo.

echo Executando diagnostico completo...
node diagnose-system.js
echo.

echo Verificando Node.js...
node --version
if %errorlevel% neq 0 (
    echo ERRO: Node.js nao encontrado!
    echo Instale o Node.js primeiro: https://nodejs.org/
    pause
    exit /b 1
)

echo Verificando npm...
npm --version
if %errorlevel% neq 0 (
    echo ERRO: npm nao encontrado!
    pause
    exit /b 1
)

echo.
echo ========================================
echo Instalando dependencias...
echo ========================================
npm install
if %errorlevel% neq 0 (
    echo ERRO: Falha na instalacao das dependencias!
    pause
    exit /b 1
)

echo.
echo ========================================
echo Configurando banco de dados...
echo ========================================
node setup-database.js
if %errorlevel% neq 0 (
    echo AVISO: Erro na configuracao do banco (pode ser normal se ja estiver configurado)
)

echo.
echo ========================================
echo Iniciando servidor de desenvolvimento...
echo ========================================
echo.
echo Sistema iniciando em: http://localhost:3000
echo Login: danielsjcampos@gmail.com
echo Senha: 123456
echo.
echo Pressione Ctrl+C para parar o servidor
echo.

npm run dev