import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: any) {
          request.cookies.set({
            name,
            value,
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value,
            ...options,
          })
        },
        remove(name: string, options: any) {
          request.cookies.set({
            name,
            value: '',
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value: '',
            ...options,
          })
        },
      },
    }
  )

  const { data: { session } } = await supabase.auth.getSession()
  const { pathname } = request.nextUrl
  
  // Verificar também sessão demo
  const demoSession = request.cookies.get("demo-session")?.value === "true"
  const isAuthenticated = session || demoSession

  // Rotas protegidas
  const protectedRoutes = [
    '/dashboard',
    '/produtos',
    '/clientes',
    '/fornecedores',
    '/estoque',
    '/faturamento',
    '/financeiro',
    '/relatorios',
    '/configuracoes',
    '/busca'
  ]

  const isProtectedRoute = protectedRoutes.some(route => 
    pathname.startsWith(route)
  )

  // Redirecionar para login se não autenticado
  if (isProtectedRoute && !isAuthenticated) {
    console.log('Redirecting to login - not authenticated');
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Redirecionar para dashboard se já logado e tentando acessar login
  if (pathname === '/login' && isAuthenticated) {
    console.log('Redirecting to dashboard - already authenticated');
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // Redirecionar root para dashboard se logado
  if (pathname === '/' && isAuthenticated) {
    console.log('Redirecting root to dashboard');
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return response
}

export const config = {
  matcher: [
    "/",
    "/dashboard/:path*",
    "/produtos/:path*",
    "/clientes/:path*",
    "/fornecedores/:path*",
    "/estoque/:path*",
    "/faturamento/:path*",
    "/financeiro/:path*",
    "/relatorios/:path*",
    "/configuracoes/:path*",
    "/busca/:path*",
    "/login",
  ],
};
