# Guia de Deploy - Sistema de Varejo Completo

Este guia fornece instruções detalhadas para fazer o deploy do sistema em produção.

## 🚀 Deploy na Vercel (Recomendado)

### Pré-requisitos
- Conta na [Vercel](https://vercel.com)
- Projeto configurado no Supabase
- Repositório Git (GitHub, GitLab, Bitbucket)

### Passo a Passo

1. **Prepare o repositório**
```bash
# Certifique-se de que o código está commitado
git add .
git commit -m "Prepare for deployment"
git push origin main
```

2. **Configure a Vercel**
- Acesse [vercel.com](https://vercel.com) e faça login
- Clique em "New Project"
- Importe seu repositório
- Configure as variáveis de ambiente:

```env
NEXT_PUBLIC_SUPABASE_URL=your_production_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_production_supabase_anon_key
```

3. **Deploy automático**
- A Vercel fará o build e deploy automaticamente
- Cada push na branch main disparará um novo deploy

### Configurações Avançadas da Vercel

**vercel.json** (opcional):
```json
{
  "framework": "nextjs",
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "regions": ["gru1"],
  "functions": {
    "app/api/**/*.ts": {
      "maxDuration": 30
    }
  }
}
```

## 🐳 Deploy com Docker

### Dockerfile
```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED 1

RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

### Docker Compose
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
      - NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    restart: unless-stopped
```

### Comandos Docker
```bash
# Build da imagem
docker build -t sistema-varejo .

# Executar container
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_SUPABASE_URL=your_url \
  -e NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key \
  sistema-varejo

# Com Docker Compose
docker-compose up -d
```

## ☁️ Deploy na AWS

### AWS Amplify

1. **Configure o Amplify**
```bash
npm install -g @aws-amplify/cli
amplify configure
amplify init
```

2. **Deploy**
```bash
amplify add hosting
amplify publish
```

### AWS EC2 + PM2

1. **Configurar servidor**
```bash
# Instalar Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Instalar PM2
npm install -g pm2

# Clone do projeto
git clone your-repo
cd sistema-varejo-completo
npm install
npm run build
```

2. **Configurar PM2**
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'sistema-varejo',
    script: 'npm',
    args: 'start',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
      NEXT_PUBLIC_SUPABASE_URL: 'your_url',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'your_key'
    }
  }]
}
```

```bash
# Iniciar aplicação
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## 🗄️ Configuração do Banco de Dados

### Supabase Produção

1. **Criar projeto de produção**
- Acesse [supabase.com](https://supabase.com)
- Crie um novo projeto para produção
- Configure as variáveis de ambiente

2. **Executar migrations**
```bash
# Instalar Supabase CLI
npm install -g supabase

# Login
supabase login

# Link ao projeto
supabase link --project-ref your-project-ref

# Executar migrations
supabase db push
```

3. **Configurar RLS**
```sql
-- Habilitar RLS em todas as tabelas
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_moves ENABLE ROW LEVEL SECURITY;

-- Políticas básicas (ajustar conforme necessário)
CREATE POLICY "Enable all for authenticated users" ON products
  FOR ALL USING (auth.role() = 'authenticated');
```

## 🔒 Configurações de Segurança

### Variáveis de Ambiente
```env
# Produção
NODE_ENV=production
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# Opcional - para funcionalidades avançadas
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
WEBHOOK_SECRET=your_webhook_secret
```

### Headers de Segurança
```javascript
// next.config.js
const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin'
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline';"
          }
        ]
      }
    ]
  }
}
```

## 📊 Monitoramento

### Logs
```bash
# PM2 logs
pm2 logs sistema-varejo

# Docker logs
docker logs container-name

# Vercel logs
vercel logs
```

### Métricas
- Configure alertas no Supabase Dashboard
- Use Vercel Analytics para métricas de performance
- Configure Sentry para error tracking

### Health Check
```javascript
// pages/api/health.js
export default function handler(req, res) {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version
  })
}
```

## 🔄 CI/CD

### GitHub Actions
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm test
    
    - name: Build
      run: npm run build
      env:
        NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
        NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.SUPABASE_ANON_KEY }}
    
    - name: Deploy to Vercel
      uses: amondnet/vercel-action@v20
      with:
        vercel-token: ${{ secrets.VERCEL_TOKEN }}
        vercel-org-id: ${{ secrets.ORG_ID }}
        vercel-project-id: ${{ secrets.PROJECT_ID }}
        vercel-args: '--prod'
```

## 🚨 Troubleshooting

### Problemas Comuns

1. **Build falha**
```bash
# Limpar cache
npm run clean
rm -rf .next
npm install
npm run build
```

2. **Erro de conexão com Supabase**
- Verifique as URLs e chaves
- Confirme se o projeto está ativo
- Verifique as políticas RLS

3. **Performance lenta**
- Ative compressão gzip
- Configure CDN
- Otimize imagens
- Use cache adequadamente

### Comandos Úteis
```bash
# Verificar build local
npm run build && npm start

# Analisar bundle
npm run analyze

# Verificar tipos TypeScript
npm run type-check

# Lint e format
npm run lint
npm run format
```

## 📋 Checklist de Deploy

- [ ] Variáveis de ambiente configuradas
- [ ] Banco de dados migrado
- [ ] RLS configurado
- [ ] Build testado localmente
- [ ] Testes passando
- [ ] SSL configurado
- [ ] Domínio configurado
- [ ] Monitoramento ativo
- [ ] Backup configurado
- [ ] Documentação atualizada

## 📞 Suporte

Para problemas de deploy:
- Verifique os logs primeiro
- Consulte a documentação da plataforma
- Abra uma issue no repositório
- Entre em contato: danielsjcampos@gmail.com

---

**Nota**: Este guia assume conhecimento básico de deploy e DevOps. Para ambientes corporativos, considere consultar um especialista em infraestrutura.