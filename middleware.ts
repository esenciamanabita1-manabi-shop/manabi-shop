import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const role = req.nextauth.token?.role
    const path = req.nextUrl.pathname

    // 1. Proteger el panel de Admin y Superadmin
    if (path.startsWith('/admin') || path.startsWith('/reportes') || path.startsWith('/bancos') || path.startsWith('/repartidores')) {
      if (role !== 'ADMIN' && role !== 'SUPERADMIN') {
        return NextResponse.redirect(new URL('/', req.url)) // Expulsar al inicio
      }
    }

    // 2. Proteger el panel de Repartidor
    if (path.startsWith('/repartidor')) {
      if (role !== 'DELIVERY' && role !== 'ADMIN' && role !== 'SUPERADMIN') {
        return NextResponse.redirect(new URL('/', req.url))
      }
    }

    // 3. Proteger la cuenta del cliente (opcional, pero buena práctica)
    if (path.startsWith('/cuenta')) {
      if (!role) {
        return NextResponse.redirect(new URL('/login', req.url))
      }
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      // Si no hay sesión, NextAuth lo manda automáticamente al login
      authorized: ({ token }) => !!token,
    },
  }
)

// Definimos en qué rutas se activará esta seguridad
export const config = {
  matcher: [
    '/admin/:path*', 
    '/reportes/:path*', 
    '/bancos/:path*', 
    '/repartidores/:path*', 
    '/repartidor/:path*',
    '/cuenta/:path*'
  ],
}