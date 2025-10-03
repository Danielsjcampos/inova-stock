# 🚀 Instruções de Configuração - Sistema de Varejo

## ⚠️ Pré-requisitos

O sistema precisa do **Node.js** instalado para funcionar. Siga as instruções abaixo:

## 📦 Instalação do Node.js

### Opção 1: Download Direto (Recomendado)
1. Acesse: https://nodejs.org/
2. Baixe a versão **LTS** (Long Term Support)
3. Execute o instalador e siga as instruções
4. Reinicie o terminal/PowerShell

### Opção 2: Via Chocolatey (Automático)
1. Abra o PowerShell **como Administrador**
2. Execute o script: `.\install-nodejs.ps1`
3. Aguarde a instalação concluir

### Opção 3: Via Winget (Windows 11)
```powershell
winget install OpenJS.NodeJS
```

## ✅ Verificar Instalação

Após instalar o Node.js, abra um novo terminal e execute:

```bash
node --version
npm --version
```

Você deve ver as versões instaladas (ex: v18.17.0 e 9.6.7).

## 🚀 Iniciar o Sistema

1. **Instalar dependências:**
```bash
npm install
```

2. **Configurar banco de dados:**
```bash
node setup-database.js
```

3. **Iniciar servidor de desenvolvimento:**
```bash
npm run dev
```

4. **Acessar o sistema:**
   - Abra o navegador em: http://localhost:3000
   - Login padrão: danielsjcampos@gmail.com / 123456

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev          # Inicia servidor de desenvolvimento

# Produção
npm run build        # Gera build de produção
npm start           # Inicia servidor de produção

# Qualidade
npm run lint        # Verifica código
```

## 🗄️ Configuração do Banco

O sistema usa **Supabase** como banco de dados. As configurações já estão no arquivo `.env`:

- **URL**: https://mgynujouzdsrjvejukeu.supabase.co
- **Chave**: Já configurada no projeto

O script `setup-database.js` criará automaticamente:
- ✅ Tabelas necessárias
- ✅ Views otimizadas  
- ✅ Triggers automáticos
- ✅ Dados de exemplo

## 🌐 Acessando o Sistema

Após iniciar com `npm run dev`, acesse:

**🏠 Dashboard Principal**
- URL: http://localhost:3000
- Visão geral com KPIs e gráficos

**📦 Gestão de Estoque**
- URL: http://localhost:3000/estoque
- Controle de produtos e movimentações

**📊 Relatórios**
- URL: http://localhost:3000/relatorios
- Análises e exportações

**⚙️ Configurações**
- URL: http://localhost:3000/configuracoes
- Personalização do sistema

## 🔍 Funcionalidades Principais

### ✅ Já Implementadas
- 🎯 **Dashboard Interativo** - KPIs e gráficos em tempo real
- 🔍 **Busca Global** - Busca unificada por produtos, clientes, faturas
- 📊 **Relatórios Avançados** - Curva ABC, giro de estoque, análises
- 📤 **Sistema de Exportação** - CSV e JSON com filtros
- ⚙️ **Configurações Completas** - Temas, webhooks, preferências
- 🚀 **Performance Otimizada** - Lazy loading, virtualização
- 🛡️ **Tratamento de Erros** - Validações e error boundaries

### 🔄 Em Desenvolvimento
- 📦 **CRUD de Produtos** - Cadastro completo de produtos
- 👥 **Gestão de Clientes** - Cadastro e visão 360°
- 🏢 **Gestão de Fornecedores** - Controle de fornecedores
- 🧾 **Faturamento (AR)** - Criação e gestão de faturas
- 💰 **Financeiro (AP)** - Gestão de contas a pagar

## 🆘 Problemas Comuns

### ❌ "npm não é reconhecido"
**Solução**: Node.js não instalado
- Instale o Node.js seguindo as instruções acima
- Reinicie o terminal

### ❌ "Erro de conexão com Supabase"
**Solução**: Verificar configurações
- Confirme se o arquivo `.env` existe
- Verifique se as URLs estão corretas

### ❌ "Porta 3000 em uso"
**Solução**: Usar outra porta
```bash
npm run dev -- -p 3001
```

### ❌ "Erro de build"
**Solução**: Limpar cache
```bash
rm -rf .next
npm install
npm run dev
```

## 📞 Suporte

**Desenvolvedor**: Daniel Campos  
**Email**: danielsjcampos@gmail.com  
**GitHub**: https://github.com/danielsjcampos

---

## 🎉 Próximos Passos

1. ✅ Instalar Node.js
2. ✅ Executar `npm install`
3. ✅ Executar `node setup-database.js`
4. ✅ Executar `npm run dev`
5. 🌐 Acessar http://localhost:3000
6. 🚀 Explorar o sistema!

**Boa sorte com o sistema! 🚀**