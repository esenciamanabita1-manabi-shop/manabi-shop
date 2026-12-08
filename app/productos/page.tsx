import { Suspense } from 'react'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

async function ProductList() {
  const products = await prisma.product.findMany({
    where: { active: true },
    include: { category: true },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {products.map((p) => (
        <Link 
          href={`/productos/${p.slug}`} 
          key={p.id} 
          className="group flex flex-col bg-white border border-stone-200 rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300"
        >
          {/* Contenedor de la imagen con proporción cuadrada */}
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
            <h3 className="font-serif text-lg text-stone-800 line-clamp-2 leading-tight flex-grow">
              {p.name} <span className="text-xs text-stone-500 font-sans">({p.unit})</span>
            </h3>
            <div className="flex items-center justify-between mt-4">
              <span className="text-xl font-bold text-stone-900">${Number(p.price).toFixed(2)}</span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}

export default function ProductsPage() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="mb-10">
        <h1 className="font-serif text-4xl text-stone-800 mb-2">Nuestra Tradición</h1>
        <p className="text-stone-500">Descubre los mejores sabores manabitas.</p>
      </div>
      
      <Suspense fallback={<div className="text-center text-stone-500 animate-pulse py-10">Cargando productos...</div>}>
        <ProductList />
      </Suspense>
    </div>
  )
}