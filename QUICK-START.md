# 🚀 INÍCIO RÁPIDO - Sistema de Varejo

## ⚡ PROBLEMA: Página 404 ao acessar login

### 🔧 SOLUÇÃO RÁPIDA:

1. **Execute o diagnóstico:**
```bash
node diagnose-system.js
```

2. **Se aparecer problemas, execute:**
```bash
npm install
```

3. **Teste a conexão com Supabase:**
```bash
node test-supabase.js
```

4. **Configure o banco (se necessário):**
```bash
node setup-database.js
```

5. **Inicie o servidor:**
```bash
npm run dev
```

---

## 🎯 ACESSO AO SISTEMA

### **URLs Corretas:**
- **🏠 Página Inicial**: http://localhost:3000
- **🔐 Login**: http://localhost:3000/login  
- **📊 Dashboard**: http://localhost:3000/dashboard

### **🔑 Credenciais:**
- **Email**: `danielsjcampos@gmail.com`
- **Senha**: `123456`

---

## 🛣️ FLUXO DE ACESSO:

1. ✅ Acesse: http://localhost:3000
2. ✅ Clique no botão **"Entrar"**
3. ✅ Digite as credenciais acima
4. ✅ Será redirecionado para: http://localhost:3000/dashboard

---

## 🔍 VERIFICAÇÕES:

### ✅ **Se o servidor está rodando:**
```bash
# Deve mostrar algo como:
# ▲ Next.js 14.2.5
# - Local: http://localhost:3000
```

### ✅ **Se as rotas estão funcionando:**
- http://localhost:3000 → Página inicial (landing page)
- http://localhost:3000/login → Página de login
- http://localhost:3000/dashboard → Dashboard (após login)

### ✅ **Se o Supabase está conectado:**
```bash
node test-supabase.js
# Deve mostrar: ✅ Conexão com Supabase OK!
```

---

## 🆘 PROBLEMAS COMUNS:

### ❌ **"404 This page could not be found"**
**Causa**: Servidor não está rodando ou rota incorreta
**Solução**: 
```bash
npm run dev
# Aguarde aparecer: Local: http://localhost:3000
```

### ❌ **"npm não é reconhecido"**
**Causa**: Node.js não instalado
**Solução**: Instale o Node.js de https://nodejs.org/

### ❌ **Erro de conexão com Supabase**
**Causa**: Configuração incorreta
**Solução**: Verifique o arquivo `.env`

### ❌ **Página em branco após login**
**Causa**: Componentes não carregaram
**Solução**: 
```bash
npm install
npm run dev
```

---

## 🎉 FUNCIONALIDADES DISPONÍVEIS:

Após fazer login, você terá acesso a:

### 📊 **Dashboard**
- KPIs em tempo real
- Gráficos de vendas
- Alertas de estoque
- Atividades recentes

### 📦 **Estoque**
- Controle de produtos
- Movimentações
- Inventário
- Relatórios de giro

### 📈 **Relatórios**
- Curva ABC
- Giro de estoque
- Análises financeiras
- Exportação CSV/JSON

### ⚙️ **Configurações**
- Temas (claro/escuro)
- Configurações da empresa
- Webhooks
- Preferências

---

## 📞 **PRECISA DE AJUDA?**

1. **Execute primeiro**: `node diagnose-system.js`
2. **Verifique os logs** no terminal
3. **Contato**: danielsjcampos@gmail.com

---

## ✨ **DICA IMPORTANTE:**

O sistema usa **autenticação simples** para demonstração:
- Não é necessário cadastro
- Use sempre as credenciais fornecidas
- O login é válido por 24 horas

**Boa sorte! 🚀**