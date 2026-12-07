'use client'
import './globals.css'
import Link from 'next/link'
import { useCart } from '@/store/cart'
import { useState, useEffect } from 'react'
import { SessionProvider, useSession, signOut } from 'next-auth/react'

function Header() {
  const cartCount = useCart((state) => state.count())
  const { data: session, status } = useSession()
  
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])

  // Obtenemos el rol del usuario (si existe)
  const userRole = (session?.user as any)?.role

  return (
    <header className="bg-white border-b border-stone-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="font-serif text-2xl font-bold text-amber-800 hover:text-amber-900 transition-colors">
          Manabí Shop
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium text-stone-600">
          <Link href="/productos" className="hover:text-amber-700 transition-colors">
            Catálogo
          </Link>
          
          {/* EL CARRITO SOLO LO VEN LOS CLIENTES (o gente sin sesión) */}
          {(!session || userRole === 'CUSTOMER') && (
            <Link href="/carrito" className="flex items-center gap-2 hover:text-amber-700 transition-colors">
              Alforja
              {mounted && cartCount > 0 && (
                <span className="bg-amber-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>
          )}

          {/* ESPERAMOS A QUE CARGUE LA SESIÓN */}
          {status === 'loading' ? (
            <div className="w-20 h-8 bg-stone-100 animate-pulse rounded-full"></div>
          ) : session ? (
            <>
              {/* PANEL DE ADMINISTRADOR */}
              {(userRole === 'ADMIN' || userRole === 'SUPERADMIN') && (
                <Link href="/admin" className="text-amber-700 font-bold hover:text-amber-800 transition-colors bg-amber-50 px-3 py-1 rounded-full">
                  Panel Admin
                </Link>
              )}
              
              {/* PANEL DE REPARTIDOR */}
              {userRole === 'DELIVERY' && (
                <Link href="/repartidor" className="text-amber-700 font-bold hover:text-amber-800 transition-colors bg-amber-50 px-3 py-1 rounded-full">
                  Mis Entregas
                </Link>
              )}

              {/* CUENTA DEL CLIENTE */}
              {userRole === 'CUSTOMER' && (
                <Link href="/cuenta" className="hover:text-amber-700 transition-colors">
                  Mi Cuenta
                </Link>
              )}

              <button onClick={() => signOut({ callbackUrl: '/' })} className="text-red-600 hover:text-red-700 transition-colors">
                Salir
              </button>
            </>
          ) : (
            <Link href="/login" className="bg-stone-100 px-4 py-2 rounded-full hover:bg-stone-200 transition-colors">
              Iniciar Sesión
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className="antialiased bg-stone-50 text-stone-900 min-h-screen flex flex-col font-sans">
        <SessionProvider>
          <Header />
          <main className="flex-1">{children}</main>
          
          {/* BOTÓN FLOTANTE DE WHATSAPP */}
          <a 
            href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP || '593968675909'}?text=Hola,%20necesito%20ayuda%20con%20mi%20pedido`}
            target="_blank"
            rel="noopener noreferrer"
            className="fixed bottom-6 right-6 z-50 bg-green-600 text-white p-4 rounded-full shadow-lg hover:bg-green-700 hover:scale-110 transition-all flex items-center justify-center"
            aria-label="Contactar por WhatsApp"
          >
            <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
            </svg>
          </a>
        </SessionProvider>
      </body>
    </html>
  )
}