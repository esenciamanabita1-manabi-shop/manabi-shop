import { Suspense } from 'react'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic' // <-- AGREGA ESTO

async function FeaturedProducts() {
  const featured = await prisma.product.findMany({
    where: { active: true, origenManabi: true },
    take: 4,
    include: { category: true },
  })

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {featured.map((p) => (
        <Link 
          href={`/productos/${p.slug}`} 
          key={p.id} 
          className="group flex flex-col bg-white border border-stone-200 rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300"
        >
          {/* Contenedor de la imagen con proporción cuadrada y recorte automático */}
          <div className="relative w-full pt-[100%] bg-stone-100 overflow-hidden">
            {p.images && p.images.length > 0 ? (
              <img 
                src={p.images[0]} 
                alt={p.name} 
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-stone-400 text-sm">Sin imagen</div>
            )}
          </div>
          
          <div className="p-5 flex flex-col flex-grow">
            <p className="text-xs font-semibold text-amber-600 uppercase tracking-widest mb-1">{p.category.name}</p>
            <h3 className="font-serif text-lg text-stone-800 line-clamp-2 leading-tight flex-grow">{p.name}</h3>
            <div className="flex items-center justify-between mt-4">
              <span className="text-xl font-bold text-stone-900">${Number(p.price).toFixed(2)}</span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-stone-50">
      {/* HERO SECTION */}
      <section className="bg-gradient-to-br from-amber-50 via-stone-50 to-amber-100 py-24 px-6 border-b border-amber-100">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="font-serif text-5xl md:text-7xl text-stone-800 mb-6 leading-tight">
            Sabores con manos de Manabí
          </h1>
          <p className="text-lg md:text-xl text-stone-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Queso de exportación, maní quebrado, salprieta criolla y longaniza. Directo del artesano a tu mesa, con entrega programada. Lo mas frescoy orgánico para tu hogar.
          </p>
          <Link
            href="/productos"
            className="inline-block bg-amber-700 hover:bg-amber-800 text-white px-10 py-4 rounded-full font-medium text-lg transition-transform hover:scale-105 shadow-md"
          >
            Explorar productos
          </Link>
        </div>
      </section>

      {/* PRODUCTOS DESTACADOS */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex items-center gap-4 mb-10">
          <h2 className="font-serif text-3xl text-stone-800">Lo más querido</h2>
          <div className="h-px bg-stone-200 flex-grow"></div>
          <Link href="/productos" className="text-amber-700 hover:text-amber-800 text-sm font-medium">
            Ver todos →
          </Link>
        </div>
        
        <Suspense fallback={<div className="text-center text-stone-500 animate-pulse py-10">Cargando delicias manabitas...</div>}>
          <FeaturedProducts />
        </Suspense>
      </section>
    </main>
  )
}